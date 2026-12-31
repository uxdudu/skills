#!/usr/bin/env node
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const inventories = ['components', 'tokens'];
const own = (o, key) => Object.hasOwn(o, key);
const obj = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
const nonempty = (value) => typeof value === 'string' && value.trim().length > 0;
const ordered = (values) => [...values].sort();
const union = (a, b) => ordered(new Set([...a, ...b]));
const assert = (condition, message) => { if (!condition) throw new Error(message); };
function canonical(value) {
  if (Array.isArray(value)) return value.map(canonical);
  if (obj(value)) return Object.fromEntries(ordered(Object.keys(value)).map((key) => [key, canonical(value[key])]));
  return value;
}
const equal = (a, b) => JSON.stringify(canonical(a)) === JSON.stringify(canonical(b));
const enumValues = (values) => values.map((v) => JSON.stringify(canonical(v))).sort();

function normalize(snapshot, side) {
  assert(obj(snapshot) && obj(snapshot.source), `${side}: source metadata is required`);
  const { source } = snapshot;
  for (const key of ['name', 'revision', 'scope']) assert(nonempty(source[key]), `${side}: source.${key} is required`);
  if (source.capturedAt != null) assert(nonempty(source.capturedAt) && Number.isFinite(Date.parse(source.capturedAt)), `${side}: invalid source.capturedAt`);
  assert(obj(source.complete), `${side}: source.complete is required`);
  const indexed = {};
  for (const kind of inventories) {
    assert(typeof source.complete[kind] === 'boolean', `${side}: source.complete.${kind} must be boolean`);
    assert(Array.isArray(snapshot[kind]), `${side}: ${kind} must be an array`);
    const items = new Map();
    for (const item of snapshot[kind]) {
      assert(obj(item) && nonempty(item.id), `${side}: every ${kind} item needs an id`);
      assert(!items.has(item.id), `${side}: duplicate ${kind} id ${item.id}`);
      items.set(item.id, item);
    }
    indexed[kind] = items;
  }
  return { source, ...indexed };
}

function mappings(input, design) {
  assert(obj(input), 'mapping must be an object');
  return Object.fromEntries([...inventories, 'modes'].map((kind) => {
    const data = input[kind] ?? {};
    assert(obj(data), `mapping.${kind} must be an object`);
    const mapped = new Map(Object.entries(data));
    assert([...mapped].every(([from, to]) => nonempty(from) && nonempty(to)), `mapping.${kind} requires nonempty IDs`);
    assert(new Set(mapped.values()).size === mapped.size, `mapping.${kind} must be one-to-one`);
    // Detect collision with a design item that would otherwise implicitly match the mapped code identity.
    const designIds = kind === 'modes'
      ? [...design.tokens.values()].flatMap((token) => obj(token.modes) ? Object.keys(token.modes) : [])
      : [...design[kind].keys()];
    for (const [from, to] of mapped) {
      assert(from === to || !designIds.includes(to) || mapped.has(to), `mapping.${kind} collision: ${from} -> ${to}`);
    }
    return [kind, mapped];
  }));
}

function stale(source, now, maxAgeDays) {
  if (!source.capturedAt) return 'Capture time is missing.';
  const captured = Date.parse(source.capturedAt);
  if (captured > now) return 'Capture time is in the future.';
  if (now - captured > maxAgeDays * 86_400_000) return 'Snapshot exceeds the maximum age.';
  return null;
}

function comparison() {
  const differences = [], unknown = [];
  const missing = (field, reason) => unknown.push({ field, reason });
  const diff = (field, design, code) => differences.push({ field, design, code });
  const compare = (field, d, c, known = () => true, equivalent = equal) => {
    if (d === undefined || c === undefined || !known(d) || !known(c)) {
      missing(field, 'Evidence is missing or invalid.');
    } else if (!equivalent(d, c)) diff(field, d, c);
  };
  return { differences, unknown, missing, diff, compare };
}

function compareComponent(d, c, r) {
  r.compare('name', d.name, c.name, nonempty);
  if (!obj(d.properties) || !obj(c.properties)) {
    r.missing('properties', 'Property inventory is missing or invalid.');
    return;
  }
  for (const name of union(Object.keys(d.properties), Object.keys(c.properties))) {
    const field = `properties.${name}`;
    if (!own(d.properties, name) || !own(c.properties, name)) {
      r.diff(field, d.properties[name] ?? null, c.properties[name] ?? null);
      continue;
    }
    const dp = d.properties[name], cp = c.properties[name];
    if (!obj(dp) || !obj(cp)) { r.missing(field, 'Property contract is invalid.'); continue; }
    r.compare(field + '.type', dp.type, cp.type, nonempty);
    if (dp.type === 'enum' || cp.type === 'enum' || own(dp, 'values') || own(cp, 'values'))
      r.compare(field + '.values', dp.values, cp.values, Array.isArray, (a,b) => equal(enumValues(a), enumValues(b)));
    r.compare(field + '.default', dp.default, cp.default);
  }
}

function modeValue(value, mode, tokens, idMap) {
  if (!obj(value) || own(value, 'value') === own(value, 'alias')) return { valid: false };
  if (own(value, 'value')) return { valid: true, value };
  // Confirm that the alias has a complete, acyclic chain in its own mode.
  const firstAlias = value.alias, seen = new Set();
  let entry = value;
  while (own(entry, 'alias')) {
    const target = entry.alias;
    if (!nonempty(target) || seen.has(target) || !tokens.has(target)) return { valid: false };
    seen.add(target);
    entry = tokens.get(target).modes?.[mode];
    if (!obj(entry) || own(entry, 'value') === own(entry, 'alias')) return { valid: false };
  }
  return { valid: true, value: { alias: idMap?.get(firstAlias) ?? firstAlias } };
}

function compareToken(d, c, r, design, code, map) {
  r.compare('name', d.name, c.name, nonempty);
  r.compare('type', d.type, c.type, nonempty);
  if (!obj(d.modes) || !obj(c.modes)) {
    r.missing('modes', 'Mode inventory is missing or invalid.');
    return;
  }
  const matched = new Set();
  for (const dm of ordered(Object.keys(d.modes))) {
    const cm = map.modes.get(dm) ?? dm;
    const field = `modes.${dm}`;
    if (!own(c.modes, cm)) {
      r.diff(field, d.modes[dm], null);
      continue;
    }
    matched.add(cm);
    const dv = modeValue(d.modes[dm], dm, design.tokens, map.tokens);
    const cv = modeValue(c.modes[cm], cm, code.tokens);
    if (!dv.valid || !cv.valid) {
      r.missing(field, 'Mode must contain one value or a resolvable, acyclic alias in that mode.');
      continue;
    }
    if (!equal(dv.value, cv.value)) r.diff(field, d.modes[dm], c.modes[cm]);
  }
  for (const cm of ordered(Object.keys(c.modes))) if (!matched.has(cm)) r.diff(`modes.${cm}`, null, c.modes[cm]);
}

function action(status, authority, unknown, differences) {
  if (status === 'matched') return 'none';
  if (unknown.length || status === 'unknown') return 'resolve-evidence';
  if (status === 'unmatched') return 'review-identity-or-scope';
  if (authority === 'undecided') return 'decide-authority';
  if (differences.length) return authority === 'design' ? 'review-code-update' : 'review-design-update';
  return 'review';
}

export function compareSnapshots(designInput, codeInput, options = {}) {
  const design = normalize(designInput, 'design'), code = normalize(codeInput, 'code');
  const map = mappings(options.mapping ?? {}, design);
  const authority = { components: options.componentsSource ?? 'undecided', tokens: options.tokensSource ?? 'undecided' };
  for (const kind of inventories) assert(['design', 'code', 'undecided'].includes(authority[kind]), `Invalid ${kind} source of truth`);
  const asOf = options.asOf ?? new Date().toISOString();
  const now = Date.parse(asOf), maxAgeDays = options.maxAgeDays ?? 30;
  assert(Number.isFinite(now), 'Invalid comparison time');
  assert(Number.isFinite(maxAgeDays) && maxAgeDays >= 0, 'Maximum age must be a nonnegative number');
  const evidence = { design: stale(design.source, now, maxAgeDays), code: stale(code.source, now, maxAgeDays), scope: design.source.scope === code.source.scope ? null : 'Source scopes differ.' };
  const entries = {}, counts = {};
  for (const kind of inventories) {
    const items = [], matchedCode = new Set();
    const pair = (did, cid) => {
      const d = did == null ? undefined : design[kind].get(did);
      const c = cid == null ? undefined : code[kind].get(cid);
      const r = comparison();
      const sourceUnknown = Object.entries(evidence).filter(([, reason]) => reason);
      for (const [side, reason] of sourceUnknown) r.missing('source.' + side, reason);
      if (!sourceUnknown.length) {
        if (d && c) {
          if (kind === 'components') compareComponent(d, c, r);
          else compareToken(d, c, r, design, code, map);
        } else {
          const other = d ? code : design;
          if (!other.source.complete[kind]) r.missing('identity', 'Other inventory is incomplete; absence cannot be verified.');
        }
      }
      const status = r.differences.length ? 'drift' : r.unknown.length ? 'unknown' : d && c ? 'matched' : 'unmatched';
      items.push({ designId: d?.id ?? null, codeId: c?.id ?? null, mappedDesignId: did, mappedCodeId: cid, status, ...{ differences: r.differences, unknown: r.unknown }, proposedAction: action(status, authority[kind], r.unknown, r.differences) });
    };
    for (const did of ordered(new Set([...design[kind].keys(), ...map[kind].keys()]))) {
      const cid = map[kind].get(did) ?? did;
      if (code[kind].has(cid)) matchedCode.add(cid);
      if (design[kind].has(did) || code[kind].has(cid)) pair(did, cid);
      else {
        const reason = 'Explicit identity mapping references items absent from both inventories.';
        items.push({ designId: null, codeId: null, mappedDesignId: did, mappedCodeId: cid, status: 'unknown', differences: [], unknown: [{field:'identity', reason}], proposedAction:'resolve-evidence' });
      }
    }
    for (const cid of ordered(code[kind].keys())) if (!matchedCode.has(cid)) pair(null, cid);
    entries[kind] = items;
    counts[kind] = Object.fromEntries(['matched','drift','unmatched','unknown'].map((status) => [status, items.filter((i) => i.status === status).length]));
  }
  const gaps = inventories.flatMap((kind) => ['design','code'].filter((side) => !(side === 'design' ? design : code).source.complete[kind]).map((side) => ({ field: `${side}.${kind}`, reason: 'Inventory is incomplete.' })));
  for (const [side, reason] of Object.entries(evidence)) if (reason) gaps.push({ field: 'source.' + side, reason });
  const all = Object.values(entries).flat();
  const status = all.some((entry) => entry.status === 'drift') ? 'drift' : all.some((entry) => entry.status === 'unmatched') ? 'unmatched' : gaps.length || all.some((entry) => entry.unknown.length) ? 'unknown' : 'matched';
  return { status, comparison: { asOf: new Date(now).toISOString(), maxAgeDays, authority, sources: { design: design.source, code: code.source }, gaps }, counts, entries };
}

function main(args) {
  const flags = new Set(['--design','--code','--mapping','--components-source','--tokens-source','--as-of','--max-age-days']);
  const o = {};
  for (let i=0; i<args.length; i+=2) {
    assert(flags.has(args[i]), `Unknown argument: ${args[i]}`);
    assert(args[i+1] && !args[i+1].startsWith('--'), `Missing argument value: ${args[i]}`);
    assert(!own(o,args[i]), `Duplicate argument: ${args[i]}`);
    o[args[i]] = args[i+1];
  }
  assert(o['--design'] && o['--code'], 'Usage: node compare.mjs --design snapshot.json --code snapshot.json [--mapping mapping.json] [--components-source design|code|undecided] [--tokens-source design|code|undecided] [--as-of ISO-time] [--max-age-days number]');
  const read = (path) => JSON.parse(readFileSync(path, 'utf8'));
  const result = compareSnapshots(read(o['--design']), read(o['--code']), {
    mapping: o['--mapping'] ? read(o['--mapping']) : {},
    componentsSource: o['--components-source'], tokensSource: o['--tokens-source'], asOf: o['--as-of'],
    maxAgeDays: o['--max-age-days'] === undefined ? undefined : Number(o['--max-age-days'])
  });
  console.log(JSON.stringify(result, null, 2));
}
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  try { main(process.argv.slice(2)); } catch (error) { console.error(error.message); process.exitCode = 2; }
}

#!/usr/bin/env node
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const object = (x) => x !== null && typeof x === 'object' && !Array.isArray(x);
const string = (x) => typeof x === 'string' && x.trim().length > 0;
const own = (x, key) => Object.hasOwn(x, key);
const list = (x) => Array.isArray(x) && x.every(string);
const id = (x) => string(x) && /^[A-Za-z0-9][A-Za-z0-9._:-]*$/.test(x);
const allowed = (x, values) => values.includes(x);
const inputKinds = ['boolean','number','string','enum','slot','event','unknown'];
const claims = ['observed','proposed','unknown'];
const tokenTypes = ['color','dimension','typography','shadow','number','string','unknown'];
const fits = (value, prop) => prop.kind === 'enum' ? typeof value === 'string' && Array.isArray(prop.options) && prop.options.includes(value)
  : prop.kind === 'number' ? typeof value === 'number' && Number.isFinite(value)
  : ['boolean','string'].includes(prop.kind) && typeof value === prop.kind;

export function validateContract(doc) {
  const issues = [];
  const check = (ok, path, message) => { if (!ok) issues.push({ path, message }); return ok; };
  if (!check(object(doc), '$', 'Expected a JSON object.')) return issues;
  check(doc.format === 'portable-component/0.1', 'format', 'Expected portable-component/0.1.');
  const identity = object(doc.identity) ? doc.identity : {};
  check(id(identity.id), 'identity.id', 'Expected a stable component ID.');
  check(string(identity.name), 'identity.name', 'Provide a display name.');
  check(typeof identity.version === 'string' && /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/.test(identity.version), 'identity.version', 'Expected MAJOR.MINOR.PATCH.');
  check(allowed(doc.lifecycle, ['draft','reviewed','retired']), 'lifecycle', 'Expected draft, reviewed, or retired.');
  const intent = object(doc.intent) ? doc.intent : {};
  check(string(intent.purpose), 'intent.purpose', 'Explain why the component exists.');
  check(list(intent.useCases) && intent.useCases.length > 0, 'intent.useCases', 'Provide at least one use case.');
  check(list(intent.avoidCases), 'intent.avoidCases', 'Expected a string list.');

  function index(items, path) {
    const map = new Map();
    if (!check(Array.isArray(items), path, 'Expected an array.')) return map;
    for (const [i, row] of items.entries()) {
      if (!check(object(row) && id(row.id), `${path}[${i}].id`, 'Expected an object with a stable ID.')) continue;
      if (!check(!map.has(row.id), `${path}.${row.id}`, 'Duplicate identity.')) continue;
      map.set(row.id, row);
    }
    return map;
  }
  const gaps = index(doc.unknowns, 'unknowns');
  const fields = new Set();
  for (const [key, gap] of gaps) {
    const path = `unknowns.${key}`;
    check(string(gap.field), path + '.field', 'Name the unresolved field.');
    check(string(gap.reason), path + '.reason', 'Explain why it remains unresolved.');
    if (string(gap.field)) fields.add(gap.field);
  }
  const unknown = (path) => check(fields.has(path), path, 'Missing evidence: record the unresolved field in unknowns.');
  const iface = object(doc.interface) ? doc.interface : {};
  const inputs = index(iface.inputs, 'interface.inputs');
  const parts = index(iface.parts, 'interface.parts');
  for (const [key, prop] of inputs) {
    const path = `interface.inputs.${key}`;
    check(allowed(prop.kind,inputKinds), path + '.kind', 'Unsupported input kind.');
    check(typeof prop.required === 'boolean', path + '.required', 'Expected a boolean.');
    if (prop.kind === 'enum') {
      check(list(prop.options) && prop.options.length > 0 && new Set(prop.options).size === prop.options.length, path + '.options', 'Enum options must be nonempty, unique strings.');
    } else check(!own(prop,'options'), path + '.options', 'Only enum inputs may declare options.');
    if (prop.kind === 'unknown') unknown(path + '.kind');
    if (own(prop,'default')) check(fits(prop.default,prop), path + '.default', 'Default must match the input kind and accepted values.');
    else if (prop.required === false && !['slot','event','unknown'].includes(prop.kind)) unknown(path + '.default');
  }
  for (const [key, part] of parts) {
    const path = `interface.parts.${key}`;
    check(allowed(part.kind,['element','slot','unknown']), path + '.kind', 'Expected element, slot, or unknown.');
    check(string(part.description), path + '.description', 'Describe the part.');
    if (part.kind === 'unknown') unknown(path + '.kind');
  }
  const partRefs = (refs, path) => {
    if (!check(list(refs) && refs.length > 0, path, 'Provide at least one referenced part ID.')) return;
    check(new Set(refs).size === refs.length, path, 'Part references must be unique.');
    for (const ref of refs) check(parts.has(ref), path, `Unknown part ID: ${ref}.`);
  };
  const states = index(doc.stateCases, 'stateCases');
  for (const [key, state] of states) {
    const path = `stateCases.${key}`;
    check(string(state.behavior), path + '.behavior', 'Describe the observable behavior.');
    partRefs(state.affects, path + '.affects');
    if (!check(Array.isArray(state.conditions) && state.conditions.length > 0, path + '.conditions', 'Provide at least one condition.')) continue;
    const seen = new Set();
    for (const [i, condition] of state.conditions.entries()) {
      const cp = `${path}.conditions[${i}]`;
      if (!check(object(condition) && inputs.has(condition.input), cp + '.input', 'Condition must reference an existing input.')) continue;
      check(!seen.has(condition.input), cp + '.input', 'An input may appear only once in a state case.');
      seen.add(condition.input);
      check(own(condition,'equals') && fits(condition.equals,inputs.get(condition.input)), cp + '.equals', 'Condition value must match an input kind and accepted values.');
    }
  }
  const roles = index(doc.tokenRoles,'tokenRoles');
  for (const [key,role] of roles) {
    const path = `tokenRoles.${key}`;
    check(string(role.token), path + '.token', 'Provide a semantic token name.');
    check(allowed(role.type,tokenTypes), path + '.type', 'Unsupported token type.');
    if (role.type === 'unknown') unknown(path + '.type');
  }
  if (check(Array.isArray(doc.bindings), 'bindings', 'Expected an array.')) {
    const seen = new Set();
    for (const [i,binding] of doc.bindings.entries()) {
      const path = `bindings[${i}]`;
      if (!check(object(binding), path, 'Expected a binding object.')) continue;
      check(parts.has(binding.part), path + '.part', 'Binding must reference an existing part.');
      check(roles.has(binding.role), path + '.role', 'Binding must reference an existing token role.');
      check(string(binding.property), path + '.property', 'Name the property being bound.');
      if (own(binding,'case')) check(states.has(binding.case), path + '.case', 'Binding must reference an existing state case.');
      const key = JSON.stringify([binding.part,binding.property,binding.case ?? null]);
      check(!seen.has(key), path, 'Duplicate part/property/case binding.');
      seen.add(key);
    }
  }

  function evidence(value,path,required) {
    if (value === undefined && !required) return;
    if (!check(Array.isArray(value) && (!required || value.length>0),path,'Observed claims need at least one evidence record.')) return;
    for (const [i,row] of value.entries()) check(object(row) && string(row.ref) && string(row.revision),`${path}[${i}]`,'Evidence requires ref and revision.');
  }
  for (const [key, obligation] of index(doc.a11y, 'a11y')) {
    const path = `a11y.${key}`;
    check(string(obligation.statement), path + '.statement', 'Describe an accessibility obligation.');
    check(allowed(obligation.status,claims), path + '.status', 'Expected observed, proposed, or unknown.');
    partRefs(obligation.affects,path + '.affects');
    evidence(obligation.evidence,path + '.evidence',obligation.status==='observed');
    if (obligation.status==='unknown') unknown(path);
  }
  const composition = object(doc.composition)?doc.composition:{};
  check(list(composition.allowed),'composition.allowed','Expected a string list.');
  check(list(composition.prohibited),'composition.prohibited','Expected a string list.');
  const mappings = index(doc.surfaceLinks,'surfaceLinks');
  for (const surface of ['code','design']) check([...mappings.values()].some((mapping)=>mapping.surface===surface),'surfaceLinks',`Declare a ${surface} mapping explicitly, even if unknown.`);
  for (const [key, mapping] of mappings) {
    const path = `surfaceLinks.${key}`;
    check(allowed(mapping.surface,['code','design']),path+'.surface','Expected code or design.');
    check(allowed(mapping.status,claims),path+'.status','Expected observed, proposed, or unknown.');
    if (mapping.status!=='unknown' || own(mapping,'pointer')) {
      check(object(mapping.pointer) && Object.keys(mapping.pointer).length>0 && Object.values(mapping.pointer).every(string),path+'.pointer','Provide a nonempty pointer object with string values.');
    }
    if (mapping.status==='unknown') unknown(path);
    evidence(mapping.evidence,path+'.evidence',mapping.status==='observed');
  }
  return issues;
}

export function validateDocuments(documents) {
  const seen = new Set(), files = [];
  for (const {file, doc} of documents) {
    const issues = validateContract(doc);
    const componentId = doc?.identity?.id ?? null;
    if (id(componentId)) {
      if (seen.has(componentId)) issues.push({path:'identity.id',message:'Duplicate component identity across documents.'});
      seen.add(componentId);
    }
    files.push({file,componentId,valid:issues.length===0,unknownCount:Array.isArray(doc?.unknowns)?doc.unknowns.length:0,issues});
  }
  return {valid:files.every((f)=>f.valid),files};
}

function main(args) {
  if (!args.length) throw new Error('Usage: node validate.mjs <contract.json> [other-contract.json ...]');
  const documents=args.map((file)=>({file,doc:JSON.parse(readFileSync(file,'utf8'))}));
  const result=validateDocuments(documents);
  console.log(JSON.stringify(result,null,2));
  if (!result.valid) process.exitCode=2;
}
if (process.argv[1] && import.meta.url===pathToFileURL(resolve(process.argv[1])).href) {
  try { main(process.argv.slice(2)); } catch (error) { console.error(error.message); process.exitCode=2; }
}

#!/usr/bin/env node
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { validateDocuments } from './validate.mjs';

const order = (a, b) => a < b ? -1 : a > b ? 1 : 0;
const words = (text) => [...new Set(text.normalize('NFKC').toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [])].sort(order);
// Only intended public import/export and design identity pointers enter a discovery index.
// Additional pointer fields and evidence file contents stay in the source contract.
const fields = {
  code: ['package', 'export', 'adapter'],
  design: ['componentKey', 'nodeId', 'fileKey', 'library'],
};
function maturity(mapping) {
  if (!mapping.length || mapping.every((m) => m.status === 'unknown')) return 'unknown';
  if (mapping.every((m) => m.status === 'observed')) return 'observed';
  if (mapping.every((m) => m.status === 'proposed')) return 'proposed';
  return 'mixed';
}

function publicMapping(mapping) {
  const entry = { id: mapping.id, surface: mapping.surface, status: mapping.status };
  if (mapping.status === 'unknown') return entry;
  const pointer = Object.fromEntries(fields[mapping.surface]
    .filter((key) => Object.hasOwn(mapping.pointer, key))
    .map((key) => [key, mapping.pointer[key]]));
  if (Object.keys(pointer).length) entry.pointer = pointer;
  // Report that evidence was declared, not that the pointer was independently checked.
  entry.evidenceCount = mapping.evidence?.length ?? 0;
  return entry;
}

export function discoveryIndex(documents) {
  const validation = validateDocuments(documents);
  if (!validation.valid) return { valid: false, validation };
  const components = documents.map(({doc}) => {
    const surfaceLinks = [...doc.surfaceLinks].sort((a,b) => order(a.id,b.id)).map(publicMapping);
    return {
      ...doc.identity,
      lifecycle: doc.lifecycle,
      purpose: doc.intent.purpose,
      useCases: [...doc.intent.useCases],
      avoidCases: [...doc.intent.avoidCases],
      mappingStatus: Object.fromEntries(['code','design'].map((surface) => [surface,maturity(surfaceLinks.filter((m) => m.surface === surface))])),
      surfaceLinks,
      unknowns: [...doc.unknowns].sort((a,b) => order(a.id,b.id)).map(({id,field,reason}) => ({id,field,reason})),
    };
  }).sort((a,b)=>order(a.id,b.id));
  const inverted = new Map();
  for (const item of components) {
    // Avoid cases remain cautionary metadata, never positive search terms.
    const terms = words([item.name,item.purpose,...item.useCases].join(' '));
    for (const term of terms) {
      if (!inverted.has(term)) inverted.set(term,[]);
      inverted.get(term).push(item.id);
    }
  }
  const terms = Object.fromEntries([...inverted].sort(([a],[b])=>order(a,b)));
  return { valid: true, format: 'portable-component-discovery/0.1', components, terms };
}

export function searchIndex(index, query) {
  const q = words(query);
  const matches = new Map();
  const items = new Map(index.components.map((item) => [item.id,item]));
  for (const term of q) for (const id of Object.hasOwn(index.terms, term) ? index.terms[term] : []) {
    if (!matches.has(id)) matches.set(id,[]);
    matches.get(id).push(term);
  }
  return [...matches].map(([id,matchedTerms]) => ({ id, matchedTerms, component: items.get(id) }))
    .sort((a,b)=>b.matchedTerms.length-a.matchedTerms.length || order(a.id,b.id));
}

function main(args) {
  const files=[];
  let query;
  for(let i=0;i<args.length;i++){
    if(args[i]==='--query'){
      if(query!==undefined || !args[i+1] || args[i+1].startsWith('--')) throw new Error('Provide one query string.');
      query=args[++i];
    } else if(args[i].startsWith('--')) throw new Error('Unknown option: '+args[i]);
    else files.push(args[i]);
  }
  if(!files.length) throw new Error('Usage: node index.mjs <contract.json> [other-contract.json ...] [--query "words"]');
  const index=discoveryIndex(files.map((file)=>({file,doc:JSON.parse(readFileSync(file,'utf8'))})));
  const output=query!==undefined && index.valid ? {...index,query, matches:searchIndex(index,query)} : index;
  console.log(JSON.stringify(output,null,2));
  if(!index.valid) process.exitCode=2;
}
if(process.argv[1] && import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
  try{ main(process.argv.slice(2)); }catch(error){ console.error(error.message); process.exitCode=2; }
}

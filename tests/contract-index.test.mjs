import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { discoveryIndex, searchIndex } from '../skills/ds-contracts/scripts/index.mjs';

const example = new URL('../skills/ds-contracts/examples/action-button.json',import.meta.url);
const read = () => JSON.parse(readFileSync(example,'utf8'));
const make = (doc, file='synthetic') => ({file,doc});

test('index preserves stable IDs, version, purpose, use and avoid cases, and mapping uncertainty', () => {
  const doc=read(), index=discoveryIndex([make(doc)]);
  assert.equal(index.valid,true);
  const [c]=index.components;
  assert.equal(c.id,doc.identity.id);
  assert.equal(c.version,doc.identity.version);
  assert.equal(c.lifecycle,'draft');
  assert.equal(c.purpose,doc.intent.purpose);
  assert.deepEqual(c.useCases,doc.intent.useCases);
  assert.deepEqual(c.avoidCases,doc.intent.avoidCases);
  assert.deepEqual(c.mappingStatus,{code:'proposed',design:'unknown'});
  assert.deepEqual(c.unknowns,doc.unknowns);
  assert.deepEqual(searchIndex(index,'save draft').map((match)=>match.id),[c.id]);
  assert.deepEqual(searchIndex(index,'linking'),[]);
});

test('observed claims remain labeled as observed and are not independently verified; only public pointer fields are exposed', () => {
  const doc=read(), code=doc.surfaceLinks[0], design=doc.surfaceLinks[1];
  code.status='observed';
  code.pointer.internalSecret='must not appear';
  code.evidence=[{ref:'private/path.ts',revision:'synthetic'}];
  design.pointer={fileKey:'unverified-file-key'};
  const index=discoveryIndex([make(doc)]);
  assert.equal(index.valid,true);
  const links=index.components[0].surfaceLinks;
  const observed=links.find((m)=>m.surface==='code');
  assert.equal(observed.status,'observed');
  assert.equal(observed.evidenceCount,1);
  assert.deepEqual(observed.pointer,{package:'@example/ui',export:'ActionButton'});
  assert.equal(links.find((m)=>m.surface==='design').pointer,undefined);
  assert.doesNotMatch(JSON.stringify(index),/must not appear|private\/path|unverified-file-key|src\/action-button/);
});

test('mixed status is not upgraded to observed, and proposed values remain labeled',()=>{
  const doc=read();
  doc.surfaceLinks.push({id:'observed-extra',surface:'code',status:'observed',pointer:{adapter:'example'},evidence:[{ref:'synthetic',revision:'r1'}]});
  const index=discoveryIndex([make(doc)]);
  assert.equal(index.components[0].mappingStatus.code,'mixed');
});

test('lookup and component ordering are deterministic across input order',()=>{
  const a=read(),b=read();
  b.identity.id='example.second';
  b.intent.useCases=['Save','Draft'];
  const first=discoveryIndex([make(b,'b'),make(a,'a')]);
  const second=discoveryIndex([make(a,'a'),make(b,'b')]);
  assert.deepEqual(first,second);
  assert.deepEqual(searchIndex(first,'DRAFT SAVE save').map((r)=>r.id),[a.identity.id,b.identity.id]);
  assert.deepEqual(searchIndex(first,'constructor'),[]);
});

test('validation prevents indexing malformed or duplicate component contracts',()=>{
  const a=read(), b=read();
  const dup=discoveryIndex([make(a),make(b,'other')]);
  assert.equal(dup.valid,false);
  assert.equal(dup.components,undefined);
  b.identity.id='example.other';
  b.surfaceLinks[0].status='observed'; // missing evidence
  assert.equal(discoveryIndex([make(a),make(b)]).valid,false);
});

test('CLI returns query matches and exits with validation findings for duplicate IDs',()=>{
  const script=fileURLToPath(new URL('../skills/ds-contracts/scripts/index.mjs',import.meta.url));
  const path=fileURLToPath(example);
  const result=JSON.parse(execFileSync(process.execPath,[script,path,'--query','save draft'],{encoding:'utf8'}));
  assert.equal(result.matches[0].id,'example.action-button');
  assert.throws(()=>execFileSync(process.execPath,[script,path,path],{encoding:'utf8'}),e=>e.status===2 && JSON.parse(e.stdout).valid===false);
});

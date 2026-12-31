import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { validateContract, validateDocuments } from '../skills/ds-contracts/scripts/validate.mjs';

const exampleUrl = new URL('../skills/ds-contracts/examples/action-button.json', import.meta.url);
const read = () => JSON.parse(readFileSync(exampleUrl,'utf8'));
const findings = (doc) => validateContract(doc).map((i)=>i.path);

test('valid synthetic draft reports unknown claims separately',()=>{
  const doc=read();
  const result=validateDocuments([{file:'synthetic',doc}]);
  assert.equal(result.valid,true);
  assert.deepEqual(result.files,[{file:'synthetic',componentId:'example.action-button',valid:true,unknownCount:1,issues:[]}]);
});

test('duplicates in component collection and within props and parts are rejected',()=>{
  const doc=read();
  const results=validateDocuments([{file:'one',doc},{file:'two',doc:read()}]);
  assert.equal(results.valid,false);
  assert.match(results.files[1].issues[0].message,/Duplicate component identity/);
  doc.interface.inputs.push(doc.interface.inputs[0]);
  doc.interface.parts.push(doc.interface.parts[0]);
  assert.ok(findings(doc).includes('interface.inputs.tone'));
  assert.ok(findings(doc).includes('interface.parts.root'));
});

test('typed enum options, defaults and required declarations are validated',()=>{
  const doc=read();
  const [tone,disabled]=doc.interface.inputs;
  tone.options.push('primary');
  tone.default='invalid';
  disabled.default='false';
  disabled.required='false';
  const paths=findings(doc);
  for(const path of ['interface.inputs.tone.options','interface.inputs.tone.default','interface.inputs.disabled.default','interface.inputs.disabled.required']) assert.ok(paths.includes(path),path);
  disabled.required=false;
  disabled.default=false;
  tone.default='primary';
  tone.options.pop();
  assert.deepEqual(validateContract(doc),[]);
});

test('missing optional defaults and unknown input types need explicit unknowns',()=>{
  const doc=read();
  delete doc.interface.inputs[0].default;
  doc.interface.inputs.push({id:'unknownProp',kind:'unknown',required:false});
  assert.ok(findings(doc).includes('interface.inputs.tone.default'));
  assert.ok(findings(doc).includes('interface.inputs.unknownProp.kind'));
  doc.unknowns.push({id:'default',field:'interface.inputs.tone.default',reason:'Cannot access source.'},{id:'unknownType',field:'interface.inputs.unknownProp.kind',reason:'Not yet defined.'});
  assert.deepEqual(validateContract(doc),[]);
});

test('state, part, token-role and duplicate binding references are checked',()=>{
  const doc=read();
  doc.stateCases[0].conditions[0].equals='true';
  doc.stateCases[0].conditions.push({input:'missing',equals:true});
  doc.stateCases[0].affects.push('missing');
  doc.bindings[0].part='missing';
  doc.bindings[1].role='missing';
  doc.bindings[1].case='missing';
  doc.bindings.push(doc.bindings[0]);
  const paths=findings(doc);
  for(const path of ['stateCases.disabled.conditions[0].equals','stateCases.disabled.conditions[1].input','stateCases.disabled.affects','bindings[0].part','bindings[1].role','bindings[1].case','bindings[3]']) assert.ok(paths.includes(path),path);
});

test('observed code/design and accessibility claims require revisioned evidence',()=>{
  const doc=read();
  doc.surfaceLinks[0].status='observed';
  doc.a11y[0].status='observed';
  assert.ok(findings(doc).includes('surfaceLinks.example-web.evidence'));
  assert.ok(findings(doc).includes('a11y.name.evidence'));
  doc.surfaceLinks[0].evidence=[{ref:'src/synthetic.tsx',revision:'fictional-sha'}];
  doc.a11y[0].evidence=[{ref:'tests/synthetic.test.mjs',revision:'fictional-sha'}];
  assert.deepEqual(validateContract(doc),[]);
});

test('version and malformed structure checks report findings; CLI exits 2 for duplicate contract IDs',()=>{
  const doc=read();doc.identity.version='01.0';
  assert.ok(findings(doc).includes('identity.version'));
  assert.ok(validateContract(null).length);
  const skill=new URL('../skills/ds-contracts/',import.meta.url);
  const args=['scripts/validate.mjs',fileURLToPath(exampleUrl)];
  const result=JSON.parse(execFileSync(process.execPath,args,{cwd:fileURLToPath(skill),encoding:'utf8'}));
  assert.equal(result.valid,true);
  assert.throws(()=>execFileSync(process.execPath,[...args,fileURLToPath(exampleUrl)],{cwd:fileURLToPath(skill),encoding:'utf8'}),(e)=>e.status===2);
});

test('both design and implementation mappings must be represented, even if unknown',()=>{
  const doc=read();
  doc.surfaceLinks.pop();
  assert.ok(validateContract(doc).some((issue)=>issue.path==='surfaceLinks'&&issue.message.includes('design mapping')));
});

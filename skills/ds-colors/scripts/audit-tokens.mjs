// Focused check for self-contained DTCG color files and whole-token aliases.
import {readFileSync} from 'node:fs';
const issues=[],tokens=new Map(), resolved=new Map();
function visit(group, path, inherited, file){
  if (!group || typeof group!=='object' || Array.isArray(group)) throw Error(`Invalid group/token: ${file} ${path}`);
  if ('$extends' in group || '$ref' in group) throw Error(`Advanced reference in ${path||file}; use the project resolver.`);
  if ('$value' in group){
    if(tokens.has(path)) throw Error(`Duplicate token in inputs: ${path}. Supply one mode at a time.`);
    tokens.set(path,{file,type:group.$type??inherited,value:group.$value});return;
  }
  for(const [name,value] of Object.entries(group)){
    if(name==='$root') throw Error(`$root requires the full resolver: ${path||file}`);
    if(name.startsWith('$'))continue;
    if(/[.{}]/.test(name)) throw Error(`Name incompatible with alias path: ${name}`);
    visit(value,path?`${path}.${name}`:name,group.$type??inherited,file);
  }
}
function resolve(path,trail=[]){
  if(resolved.has(path))return resolved.get(path);
  if(trail.includes(path))throw Error(`Cycle: ${[...trail,path].join(' → ')}`);
  const token=tokens.get(path);if(!token)throw Error(`Alias without a target: ${[...trail,path].join(' → ')}`);
  if(token.type!==undefined && token.type!=='color')throw Error(`Incompatible type: ${path} (${token.type})`);
  const v=token.value;let value;
  if(typeof v==='string' && /^\{[^{}]+\}$/.test(v))value=resolve(v.slice(1,-1),[...trail,path]);
  else {
    if(!v || typeof v!=='object' || v.$ref || !['srgb','display-p3'].includes(v.colorSpace) || !Array.isArray(v.components) || v.components.length!==3 || v.components.some(x=>typeof x!=='number' || x<0 || x>1) || ('alpha' in v && (typeof v.alpha!=='number' || v.alpha<0 || v.alpha>1)))throw Error(`Value outside this helper’s profile: ${path}; check with the project resolver.`);
    value=JSON.stringify([v.colorSpace,...v.components,v.alpha??1]);
  }
  resolved.set(path,value);return value;
}
try{
  const files=process.argv.slice(2);if(!files.length)throw Error('Supply foundation JSON and one mode JSON.');
  for(const file of files)visit(JSON.parse(readFileSync(file,'utf8')),'',undefined,file);
  const groups=new Map();
  for(const [path,t] of tokens){
    if(t.type && t.type!=='color')continue;
    try{const value=resolve(path);if(!groups.has(value))groups.set(value,[]);groups.get(value).push(path);}
    catch(e){issues.push({file:t.file,path,message:e.message});}
  }
  console.log(JSON.stringify({resolvedColors:resolved.size,issues,sameValue:[...groups.values()].filter(g=>g.length>1)},null,2));process.exitCode=issues.length?1:0;
}catch(e){console.error(e.message);process.exitCode=2;}

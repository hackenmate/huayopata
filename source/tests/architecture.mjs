import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import ts from 'typescript';
async function load(path){
 const source=await readFile(path,'utf8');
 const output=ts.transpileModule(source,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ES2022}}).outputText;
 return import('data:text/javascript;base64,'+Buffer.from(output).toString('base64'));
}
const {parseContent,validPlace,https,validCoordinates}=await load('src/lib/content-validation.ts');
const {parseRoute}=await load('src/lib/routes.ts');
const seed=JSON.parse(await readFile('supabase/seed-content.json','utf8'));
const parsed=parseContent(seed.places,seed.chapters);
assert.equal(parsed.places.length,45);
assert.equal(parsed.chapters.length,5);
assert.equal(validPlace({...seed.places[0].data,category:'servicios" onclick="bad"'}),false);
assert.equal(validPlace({...seed.places[0].data,source:'javascript:alert(1)'}),false);
assert.equal(validPlace({...seed.places[0].data,lat:100}),false);
assert.equal(validCoordinates(null,12),false);
assert.equal(https('https://user:pass@example.com'),false);
assert.throws(()=>parseContent([...seed.places,seed.places[0]],seed.chapters));
assert.throws(()=>parseContent(seed.places,seed.chapters.slice(0,-1)));
const poisoned=structuredClone(seed.chapters);poisoned[0].data.scene.clip='javascript:alert(1)';
assert.throws(()=>parseContent(seed.places,poisoned));
const sanitized=structuredClone(seed.chapters);sanitized[0].data.scene.actions='untrusted';
assert.equal(parseContent(seed.places,sanitized).chapters[0].scene.actions,undefined);
for(const base of ['/','/huayopata-viva/']){
 assert.deepEqual(parseRoute(base,base),{kind:'home'});
 assert.deepEqual(parseRoute(base+'descubre/te/',base),{kind:'topic',slug:'te'});
 assert.deepEqual(parseRoute(base+'calendario/unu-raymi/',base),{kind:'calendar',slug:'unu-raymi'});
 assert.deepEqual(parseRoute(base+'descubre/%ZZ',base),{kind:'missing'});
 assert.deepEqual(parseRoute(base+'descubre/__proto__',base),{kind:'missing'});
}
console.log('PASS content validation, seed compatibility, malicious fields, atomic feed prerequisites, safe routing');

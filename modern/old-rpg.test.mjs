import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import worker from './production-worker.mjs';
const files=fs.readdirSync('dist',{recursive:true}).map(String);
test('no page, data file or picture of the old RPG design is published',()=>{
 for(const file of files.filter(f=>/\.(html|js|mjs|json|xml)$/.test(f))){
  const text=fs.readFileSync('dist/'+file,'utf8');
  assert.doesNotMatch(text,/href="\/(archive|codex|interfaces)\b|asteriamc\.com\/(archive|codex|interfaces)\b/,file);
  assert.doesNotMatch(text,/\bRPG\b|Magika|Dungeon Atlas/,file);
 }
 for(const name of JSON.parse(fs.readFileSync('modern/archived-assets.json'))){
  assert.ok(fs.existsSync('site/assets/'+name),'archive keeps '+name);assert.ok(!fs.existsSync('dist/assets/'+name),name);
 }
 assert.ok(!files.some(f=>/^assets\/(sprites|roomsets|web\/gui-)/.test(f)));
});
test('every old RPG address goes to the current Discover page, and nothing else does',async()=>{
 const env={ASSETS:{fetch:async()=>new Response('asset')}},get=p=>worker.fetch(new Request('https://asteriamc.com'+p),env);
 for(const p of ['/archive/','/codex','/codex/','/codex/magika/','/codex/mastery/archery-5/','/codex/dungeons/?q=1','/interfaces/','/systems','/armory/']){
  const r=await get(p);assert.equal(r.status,308,p);assert.equal(r.headers.get('Location'),'https://asteriamc.com/discover/',p);
 }
 for(const p of ['/codexes/','/discover/','/constructor/','/'])assert.equal((await get(p)).status,200,p);
});

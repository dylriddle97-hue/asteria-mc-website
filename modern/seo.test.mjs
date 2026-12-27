import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import worker from './production-worker.mjs';
import {LEGACY_REDIRECTS,archiveDetail,indexablePage} from './site-routes.mjs';
const origin='https://asteriamc.com';
test('all emitted pages agree with sitemap, explicit index policy, and public metadata',()=>{
 const output=execFileSync('python',['modern/check-public-index.py'],{encoding:'utf8'});
 assert.match(output,/PUBLIC_INDEX_PASS/);console.log(output.trim());
 assert.equal(archiveDetail('/codex/'),true);assert.equal(archiveDetail('/archive/'),false);
 assert.equal(indexablePage('/players/',true,true),false);
 assert.equal(indexablePage('/account-help/',true,true),true);
});
test('production canonical sitemap route GET/HEAD and aliases match real Worker routing',async()=>{
 let reads=0;
 const env={ASSETS:{async fetch(request){
  reads++;const u=new URL(request.url);const p='dist'+u.pathname+(u.pathname.endsWith('/')?'index.html':'');
  if(!fs.existsSync(p))return new Response(null,{status:404});
  return new Response(request.method==='HEAD'?null:fs.readFileSync(p),{headers:{'Content-Type':'text/html'}});
 }}};
 const inventory=JSON.parse(fs.readFileSync('dist/data/page-inventory.json','utf8'));
 for(const {url} of inventory){
  for(const method of ['GET','HEAD']){
   const r=await worker.fetch(new Request(origin+url,{method}),env);
   assert.equal(r.status,200,url);
   if(method==='HEAD')assert.equal(await r.text(),'');
  }
 }
 assert.equal(reads,inventory.length*2);
 for(const [alias,target] of Object.entries(LEGACY_REDIRECTS)){
  for(const suffix of ['','/']){
   for(const method of ['GET','HEAD']){
    const r=await worker.fetch(new Request(origin+alias+suffix+'?private=ignored',{method,headers:{Cookie:'fixture-cookie',Authorization:'Bearer fixture'}}),env);
    assert.equal(r.status,308);assert.equal(r.headers.get('Location'),new URL(target,origin).href);
   }
  }
 }
 assert.equal(reads,inventory.length*2);
 const preview=await worker.fetch(new Request('https://qa.workers.dev/account-help/'),env);
 assert.equal(preview.headers.get('X-Robots-Tag'),'noindex, nofollow');
});

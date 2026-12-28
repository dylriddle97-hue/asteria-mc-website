import test from 'node:test';
import assert from 'node:assert/strict';
import prod from './production-worker.mjs';
import preview from './preview-worker.mjs';
import {contentSecurityPolicy} from './response-policy.mjs';
const host='https://asteriamc.com',alt='https://qa.workers.dev';
const env={PAYNOW_STORE_ID:'411486491630370818',PAYNOW_CATALOG_KEY:'fixture-secret',PAYNOW_CHECKOUT_ENABLED:'true',
 ASSETS:{async fetch(req){if(new URL(req.url).pathname==='/missing')return new Response('not found',{status:404});return new Response('fixture asset',{headers:{'Content-Type':'text/plain','Cache-Control':'public, max-age=600','ETag':'"asset"'}});}}};
function common(r,p){
 assert.equal(r.headers.get('X-Content-Type-Options'),'nosniff');
 assert.equal(r.headers.get('X-Frame-Options'),'DENY');
 assert.equal(r.headers.get('Permissions-Policy'),'camera=(), microphone=(), geolocation=()');
 assert.equal(r.headers.get('Content-Security-Policy'),contentSecurityPolicy);
 assert.equal(r.headers.get('X-Robots-Tag'),p?'noindex, nofollow':null);
}
test('all generated and static responses receive policy; preview variants cannot be indexed',async()=>{
 for(const [worker,origin,settings,p] of [[prod,host,env,false],[prod,alt,env,true],[prod,host,{...env,ASTERIA_ENV:'preview'},true],[preview,host,env,true],[preview,alt,env,true]]){
  for(const [path,status] of [['/',200],['/missing',404],['/api/v1/health',200],['/api/v1/unknown',404],['/api/store/checkout',404]]){
   for(const method of ['GET','HEAD']){
    const r=await worker.fetch(new Request(origin+path,{method}),settings);
    common(r,p);assert.equal(r.status,status);
    assert.ok(r.headers.get('Referrer-Policy'));
    if(method==='HEAD')assert.equal(await r.text(),'');
    else if(path==='/')assert.equal(await r.text(),'fixture asset');
    if(path==='/'){assert.equal(r.headers.get('Cache-Control'),'public, max-age=600');assert.equal(r.headers.get('ETag'),'"asset"');}
   }
  }
  if(p){
   for(const method of ['GET','HEAD']){
    const r=await worker.fetch(new Request(origin+'/robots.txt',{method}),settings);
    common(r,true);assert.equal(r.headers.get('Cache-Control'),'no-store');
    assert.equal(await r.text(),method==='HEAD'?'':'User-agent: *\nDisallow: /\n');
   }
  }
 }
});
test('private legacy redirects strip query and suppress referrer; asset caching untouched',async()=>{
 for(const [path,destination] of [['/account/','https://atlas.asteriamc.com/?view=account'],['/world/','https://atlas.asteriamc.com/?view=map'],['/armory/','https://asteriamc.com/codex/weapons-and-armor/']]){
  const r=await prod.fetch(new Request(host+path+'?private=fixture'),env);
  common(r,false);assert.equal(r.status,308);assert.equal(r.headers.get('Referrer-Policy'),'no-referrer');assert.equal(r.headers.get('Location'),destination);
 }
});
test('both preview entry points reject checkout and isolate inherited provider configuration',async()=>{
 const prior=globalThis.fetch;let upstream=0;
 globalThis.fetch=async()=>{upstream++;throw Error('Unexpected provider call');};
 try{
  for(const [worker,origin,settings] of [[prod,alt,env],[prod,host,{...env,ASTERIA_ENV:'preview'}],[preview,host,env],[preview,alt,env]]){
   const catalog=await worker.fetch(new Request(origin+'/api/store/catalog',{headers:{'CF-Connecting-IP':'203.0.113.1','CF-IPCountry':'US'}}),settings);
   common(catalog,true);assert.equal(catalog.headers.get('Cache-Control'),'no-store');assert.deepEqual(await catalog.json(),{state:'setup',products:[]});
   const checkout=await worker.fetch(new Request(origin+'/api/store/checkout',{method:'POST',headers:{Origin:origin,'Content-Type':'application/json'},body:'{}'}),settings);
   common(checkout,true);assert.equal(checkout.status,503);
  }
  assert.equal(upstream,0);
 }finally{globalThis.fetch=prior;}
});

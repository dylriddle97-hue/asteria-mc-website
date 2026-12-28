import test from 'node:test';
import assert from 'node:assert/strict';
import worker from './production-worker.mjs';
const env={ASSETS:{async fetch(request){return new Response(request.method==='HEAD'?null:'asset');}}};
test('production pages are indexable and preview hosts are not', async()=>{
  assert.equal((await worker.fetch(new Request('https://asteriamc.com/'),env)).headers.has('X-Robots-Tag'),false);
  assert.equal((await worker.fetch(new Request('https://qa.workers.dev/'),env)).headers.get('X-Robots-Tag'),'noindex, nofollow');
  assert.match(await (await worker.fetch(new Request('https://qa.workers.dev/robots.txt'),env)).text(), /Disallow: \//);
});
test('legacy paths redirect on their own host; writes and unavailable feeds stay closed',async()=>{
  assert.equal((await worker.fetch(new Request('https://asteriamc.com/armory'),env)).headers.get('Location'),'https://asteriamc.com/codex/weapons-and-armor/');
  assert.equal((await worker.fetch(new Request('https://asteriamc.com/marketplace/',{method:'POST'}),env)).status,405);
  assert.equal((await worker.fetch(new Request('https://asteriamc.com/api/v1/players'),env)).status,503);
});

test('legacy Atlas and private account routes consolidate without forwarding query or credentials',async()=>{
  for(const [path,destination] of [['/world/','https://atlas.asteriamc.com/?view=map'],['/account','https://atlas.asteriamc.com/?view=account'],['/players/','https://atlas.asteriamc.com/?view=account'],['/players/profile','https://atlas.asteriamc.com/?view=account']]){const r=await worker.fetch(new Request('https://asteriamc.com'+path+'?unexpected=private'),env);assert.equal(r.status,308);assert.equal(r.headers.get('Location'),destination);}
});

test('public merchant artwork reads an exact Atlas skin without credentials; wrong data fails closed',async()=>{
 const req=new Request('https://asteriamc.com/assets/merchant-model/farmer.png?private=ignored',{headers:{Cookie:'secret',Authorization:'Bearer private'}});
 let calls=0;
 const mock={ATLAS_STATS:{fetch:async r=>{calls++;assert.equal(r.url,'https://atlas.asteriamc.com/merchant-model/farmer-r11.png');assert.equal(r.headers.get('cookie'),null);assert.equal(r.headers.get('authorization'),null);return new Response(new Uint8Array([0,1,2]),{headers:{'Content-Type':'image/png'}});}}};
 assert.equal((await worker.fetch(req,mock)).status,503);assert.equal(calls,1);
 assert.equal((await worker.fetch(new Request('https://asteriamc.com/assets/merchant-model/unknown.png'),{...env,ATLAS_STATS:mock.ATLAS_STATS})).status,200);assert.equal(calls,1);
 assert.equal((await worker.fetch(new Request(req.url,{method:'POST'}),mock)).status,405);assert.equal(calls,1);
});

test('production Worker routes diagnostics without forwarding secrets to public response or opening checkout',async()=>{
 const original=globalThis.fetch,secret='fake-worker-secret-for-test',calls=[];
 const storeEnv={...env,PAYNOW_STORE_ID:'411486491630370818',PAYNOW_CATALOG_KEY:secret,PAYNOW_CHECKOUT_ENABLED:'false',PAYNOW_FULFILLED_PRODUCT_IDS:''};
 try{
  globalThis.fetch=async(url,options)=>{calls.push([url,options]);assert.equal(url,'https://api.paynow.gg/v1/store/products');assert.equal(options.headers.Authorization,'APIKey '+secret);return new Response('<html>'+secret+'</html>',{headers:{'Content-Type':'text/html'}});};
  const response=await worker.fetch(new Request('https://asteriamc.com/api/store/catalog',{headers:{'CF-Connecting-IP':'203.0.113.10','CF-IPCountry':'US','Cookie':'private-test-cookie'}}),storeEnv);
  assert.equal(response.status,503);assert.equal(response.headers.get('Cache-Control'),'no-store');const body=await response.text();assert.deepEqual(JSON.parse(body),{state:'unavailable',products:[],diagnostic:'provider_non_json'});assert.ok(!body.includes(secret));assert.ok(!body.includes('private-test-cookie'));
  const blocked=await worker.fetch(new Request('https://asteriamc.com/api/store/checkout',{method:'POST',headers:{Origin:'https://asteriamc.com','Content-Type':'application/json'},body:'{}'}),storeEnv);
  assert.equal(blocked.status,503);assert.equal(calls.length,1);
 }finally{globalThis.fetch=original;}
});

test('public merchant artwork rejects oversize streaming responses before buffering all bytes',async()=>{
 const req=new Request('https://asteriamc.com/assets/merchant-model/farmer.png');
 let cancelled=false,reads=0;
 const mock={ATLAS_STATS:{fetch:async()=>new Response(new ReadableStream({pull(c){reads++;c.enqueue(new Uint8Array(4096));},cancel(){cancelled=true;}}),{headers:{'Content-Type':'image/png'}})}};
 const response=await worker.fetch(req,mock);
 assert.equal(response.status,503);assert.equal(response.headers.get('Cache-Control'),'no-store');
 assert.equal(cancelled,true);assert.ok(reads<=4);
 let declaredCancelled=false;
 const declared={ATLAS_STATS:{fetch:async()=>new Response(new ReadableStream({pull(c){c.enqueue(new Uint8Array([1]));},cancel(){declaredCancelled=true;}}),{headers:{'Content-Type':'image/png','Content-Length':'10000'}})}};
 assert.equal((await worker.fetch(req,declared)).status,503);assert.equal(declaredCancelled,true);
});

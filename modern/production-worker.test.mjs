import test from 'node:test';
import assert from 'node:assert/strict';
import worker from './production-worker.mjs';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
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
  for(const [path,destination] of [['/world/','https://atlas.asteriamc.com/'],['/account','https://atlas.asteriamc.com/?view=account'],['/players/','https://atlas.asteriamc.com/?view=account'],['/players/profile','https://atlas.asteriamc.com/?view=account']]){const r=await worker.fetch(new Request('https://asteriamc.com'+path+'?unexpected=private'),env);assert.equal(r.status,308);assert.equal(r.headers.get('Location'),destination);}
});

test('public merchant artwork reads an exact Atlas skin without credentials; wrong data fails closed',async()=>{
 const req=new Request('https://asteriamc.com/assets/merchant-model/florist.png?private=ignored',{headers:{Cookie:'secret',Authorization:'Bearer private'}});
 let calls=0;
 const mock={ATLAS_STATS:{fetch:async r=>{calls++;assert.equal(r.url,'https://atlas.asteriamc.com/merchant-model/florist.png');assert.equal(r.headers.get('cookie'),null);assert.equal(r.headers.get('authorization'),null);return new Response(new Uint8Array([0,1,2]),{headers:{'Content-Type':'image/png'}});}}};
 assert.equal((await worker.fetch(req,mock)).status,503);assert.equal(calls,1);
 assert.equal((await worker.fetch(new Request('https://asteriamc.com/assets/merchant-model/unknown.png'),{...env,ATLAS_STATS:mock.ATLAS_STATS})).status,200);assert.equal(calls,1);
 assert.equal((await worker.fetch(new Request(req.url,{method:'POST'}),mock)).status,405);assert.equal(calls,1);
});

const updatedSkins={"farmer":"4e8db2eed49ece5e5c0694bc453f59285602b9c4caacbcb63a559700f9899dc2","miner":"9b57163d214e10e8a9037dbb3e4fb3ab37f3dfa1607da529714a7acf6cfa8054","fisher":"6bce06bc3eaf9f4275e6dd1e1d38440de4253854df90b131ad2547ee5c4c4096","banker":"c7f6256c4ca6c5dddd9eb5b200e6b42d138b11234ee59e98d7392daddd47ff11"};
test('R11 public skin PNGs are exact, served without redirect or credentials', async()=>{
 for(const [role,sha] of Object.entries(updatedSkins)){
  const asset=fs.readFileSync(new URL('../site/assets/merchant-model/'+role+'.png',import.meta.url));
  assert.equal(createHash('sha256').update(asset).digest('hex'),sha);
  assert.equal(asset.readUInt32BE(16),64);assert.equal(asset.readUInt32BE(20),64);
  let localCalls=0,atlasCalls=0;const bindings={ASSETS:{fetch:async req=>{localCalls++;assert.equal(req.url,'https://asteriamc.com/assets/merchant-model/'+role+'.png');assert.equal(req.headers.get('cookie'),null);assert.equal(req.headers.get('authorization'),null);return new Response(asset,{headers:{'Content-Type':'image/png'}});}},ATLAS_STATS:{fetch:async()=>{atlasCalls++;throw Error('unexpected');}}};
  const url='https://asteriamc.com/assets/merchant-model/'+role+'.png?private=ignored';
  const response=await worker.fetch(new Request(url,{headers:{Cookie:'private',Authorization:'Bearer private'}}),bindings);
  assert.equal(response.status,200);assert.equal(response.headers.get('content-type'),'image/png');assert.equal(response.headers.get('x-content-type-options'),'nosniff');
  assert.equal(createHash('sha256').update(Buffer.from(await response.arrayBuffer())).digest('hex'),sha);
  const head=await worker.fetch(new Request(url,{method:'HEAD'}),bindings);assert.equal(head.status,200);assert.equal((await head.arrayBuffer()).byteLength,0);
  assert.equal(localCalls,2);assert.equal(atlasCalls,0);
  assert.equal((await worker.fetch(new Request(url),{ASSETS:{fetch:async()=>new Response('bad',{headers:{'Content-Type':'image/png'}})}})).status,503);
 }
});

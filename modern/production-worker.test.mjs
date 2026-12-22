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
  for(const [path,destination] of [['/world/','https://atlas.asteriamc.com/'],['/account','https://atlas.asteriamc.com/?view=account'],['/players/','https://atlas.asteriamc.com/?view=account'],['/players/profile','https://atlas.asteriamc.com/?view=account']]){const r=await worker.fetch(new Request('https://asteriamc.com'+path+'?unexpected=private'),env);assert.equal(r.status,308);assert.equal(r.headers.get('Location'),destination);}
});

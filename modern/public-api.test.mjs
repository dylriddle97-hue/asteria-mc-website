import test from 'node:test';
import assert from 'node:assert/strict';
import {dispatch} from './public-api.mjs';
const req=(path,method='GET')=>new Request('https://example.test'+path,{method});
test('status only returns allowed public fields',async()=>{
 const r=await dispatch(req('/api/v1/status'),{},async u=>{
  assert.equal(u,'https://api.mcstatus.io/v2/status/java/play.asteriamc.com');
  return Response.json({online:true,players:{online:4,list:['private']},version:{name_clean:'Paper',private:'restricted'},private:'x',admin:'x'});
 });
 const data=await r.json();assert.equal(r.status,200);assert.equal(data.players,4);assert.equal(data.online,true);assert.equal(data.version,'Paper');
 assert.deepEqual(Object.keys(data).sort(),['address','observedAt','online','players','status','version']);
});
test('provider response distinguishes no data from offline',async()=>{
 for(const mock of [()=>Promise.reject(new Error('timeout')),()=>Promise.resolve(Response.json({})),()=>Promise.resolve(new Response('',{status:429}))]){
  const r=await dispatch(req('/api/v1/status'),{},mock);assert.equal(r.status,503);assert.equal((await r.json()).status,'unavailable');
 }
 const r=await dispatch(req('/api/v1/status'),{},async()=>Response.json({online:false,players:{online:42}}));
 const data=await r.json();assert.equal(data.online,false);assert.equal(data.players,null);
});
test('disconnected feeds and invalid input fail closed',async()=>{
 for(const p of ['players','events','leaderboards','leagues','players/Valid_Name']){
  const r=await dispatch(req('/api/v1/'+p));assert.equal(r.status,503);assert.equal(r.headers.get('cache-control'),'no-store');
 }
 assert.equal((await dispatch(req('/api/v1/players/%20'))).status,400);
 assert.equal((await dispatch(req('/api/v1/status?query='+('a'.repeat(600))))).status,414);
 assert.equal((await dispatch(req('/api/bridge/sync','POST'))).status,405);
 assert.equal((await dispatch(req('/api/v1/marketplace','POST'))).status,405);
 assert.equal((await dispatch(req('/api/Sensitive'))).status,404);
});
test('read-only Codex data routes map to known static files',async()=>{
 const allowed=['skills','items','dungeons'];
 for(const item of allowed){
  const r=await dispatch(req('/api/v1/'+item),{ASSETS:{fetch(q){assert.equal(new URL(q.url).pathname,'/data/'+item+'.json');return Response.json({status:'reference'});}}});
  assert.equal(r.status,200);
 }
 const head=await dispatch(req('/api/v1/health','HEAD'));assert.equal(head.status,200);assert.equal(await head.text(),'');
});

test('stats proxy is read-only, validates query and strips private upstream fields',async()=>{
 const num={play_ticks:1200,player_kills:2,deaths:0,mob_kills:9,blocks_mined:120,blocks_placed:11};
 const fixture={status:'available',totals:{...num,players:1,updated:2000000000,bank:100},rows:[{...num,rank:1,username:'TestPlayer',uuid:'private',bank:999}],history:[{...num,day:23000,players:1,inventory:'private'}],hasMore:false,secret:'private'};
 const r=await dispatch(req('/api/v1/stats?metric=deaths&q=Test&page=0'),{},async u=>{assert.equal(u,'https://atlas.asteriamc.com/api/public/stats?metric=deaths&q=Test&page=0');return Response.json(fixture)});
 assert.equal(r.status,200);const data=await r.json();assert.equal(data.rows[0].username,'TestPlayer');for(const key of ['bank','uuid','inventory','secret'])assert.equal(JSON.stringify(data).includes(key),false);
 assert.equal((await dispatch(req('/api/v1/stats?metric=bank'),{},()=>{throw Error('should not fetch')})).status,400);
 assert.equal((await dispatch(req('/api/v1/stats','POST'))).status,405);
 assert.equal((await dispatch(req('/api/v1/stats'),{},async()=>Response.json({status:'available'}))).status,503);
 assert.equal((await dispatch(req('/api/v1/stats'),{},async()=>new Response('',{status:404}))).status,503);
});

test('service binding only reads exact public route and does not forward authentication',async()=>{
 const req=new Request('https://asteriamc.com/api/v1/stats?metric=player_kills&q=Example&page=1',{headers:{Cookie:'secret',Authorization:'Bearer private'}});
 let called=0;
 const totals={players:0,updated:null,play_ticks:0,player_kills:0,deaths:0,mob_kills:0,blocks_mined:0,blocks_placed:0};
 const r=await dispatch(req,{ATLAS_STATS:{fetch:async r=>{called++;assert.equal(r.url,'https://atlas.asteriamc.com/api/public/stats?metric=player_kills&q=Example&page=1');assert.equal(r.method,'GET');assert.equal(r.headers.get('cookie'),null);assert.equal(r.headers.get('authorization'),null);return Response.json({status:'available',totals,rows:[],history:[],hasMore:false})}}},()=>{throw Error('Unexpected public fetch')});
 assert.equal(r.status,200);assert.equal(called,1);assert.equal((await r.json()).totals.players,0);
});

test('stats authority fails closed on intentional unavailability and transport failure; never alternate Worker',async()=>{
 const num={play_ticks:1200,player_kills:2,deaths:0,mob_kills:9,blocks_mined:120,blocks_placed:11};
 const stale={status:'available',totals:{...num,players:1,updated:2000000000},rows:[{...num,rank:1,username:'OldPlayer'}],history:[],hasMore:false};
 let fallback=0;
 for(const binding of [async()=>new Response('',{status:503}),async()=>new Response('',{status:500}),async()=>{throw Error('transport')}]) {
  const r=await dispatch(req('/api/v1/stats'),{ATLAS_STATS:{fetch:binding}},async()=>{fallback++;return Response.json(stale)});
  assert.equal(r.status,503);assert.equal(r.headers.get('cache-control'),'no-store');assert.ok(!JSON.stringify(await r.json()).includes('OldPlayer'));
 }
 assert.equal(fallback,0);
 const r=await dispatch(req('/api/v1/stats'),{},async url=>{assert.equal(url,'https://atlas.asteriamc.com/api/public/stats?metric=play_ticks&q=&page=0');return Response.json(stale)});
 assert.equal(r.status,200);
});

test('public stats proxy rejects contradictory visibility counts and ranks',async()=>{
 const n={play_ticks:1200,player_kills:2,deaths:0,mob_kills:9,blocks_mined:120,blocks_placed:11};
 const row={...n,rank:1,username:'FixtureAlpha'},point={...n,day:20812,players:1};
 const valid={status:'available',totals:{...n,players:1,updated:2000000000},rows:[row],history:[point],hasMore:false};
 const read=d=>dispatch(req('/api/v1/stats'),{ATLAS_STATS:{fetch:async()=>Response.json(d)}},()=>{throw Error('unexpected fallback')});
 assert.equal((await read(valid)).status,200);
 for(const wrong of [
  {...valid,totals:{...n,players:0,updated:null}},
  {...valid,totals:{...n,players:1,updated:null}},
  {...valid,history:[{...point,players:2}]},
  {...valid,history:[{...point,players:0}]},
  {...valid,rows:[{...row,rank:2}]},
  {...valid,totals:{...n,players:2},rows:[row,row]},
  {...valid,totals:{...n,players:2},rows:[{...row,rank:2},row]},
  {...valid,hasMore:true},
  {...valid,totals:{...n,players:0,updated:null},rows:[],history:[]}
 ]){const r=await read(wrong);assert.equal(r.status,503);assert.equal(r.headers.get('Cache-Control'),'no-store');assert.ok(!JSON.stringify(await r.json()).includes('FixtureAlpha'));}
});

test('creative totals pass through as two whole numbers, or not at all',async()=>{
 const num={play_ticks:1200,player_kills:0,deaths:0,mob_kills:0,blocks_mined:4,blocks_placed:2};
 const read=async extra=>(await dispatch(req('/api/v1/stats'),{ATLAS_STATS:{fetch:async()=>Response.json({status:'available',totals:{...num,players:1,updated:2000000000,...extra},rows:[{...num,rank:1,username:'Builder',...extra}],history:[],hasMore:false})}})).json();
 let data=await read({});assert.equal(data.rows[0].creative_mined,null);assert.equal(data.totals.creative_placed,null); // the Atlas before this change
 data=await read({creative_mined:0,creative_placed:31276});assert.deepEqual([data.rows[0].creative_mined,data.rows[0].creative_placed,data.totals.creative_placed,data.rows[0].blocks_placed],[0,31276,31276,2]);
 for(const extra of [{creative_mined:1},{creative_mined:-1,creative_placed:1},{creative_mined:1,creative_placed:'2'}])assert.equal((await read(extra)).status,'unavailable');
});

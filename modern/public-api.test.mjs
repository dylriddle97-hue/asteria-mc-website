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
 for(const p of ['marketplace','players','events','leaderboards','leagues','players/Valid_Name']){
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

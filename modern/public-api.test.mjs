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

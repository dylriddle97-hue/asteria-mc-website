import test from 'node:test';
import assert from 'node:assert/strict';
import {deadline,readBytes,readJson} from './upstream-transport.mjs';
import {dispatch} from './public-api.mjs';
import {storeDispatch} from './paynow-store.mjs';
import worker from './production-worker.mjs';
const req=(p,method='GET')=>new Request('https://asteriamc.com'+p,{method,headers:{Cookie:'private-cookie',Authorization:'private-auth'}});
const get=()=>new Request('https://asteriamc.com/api/store/catalog',{headers:{'CF-Connecting-IP':'203.0.113.1'}});
const env={PAYNOW_STORE_ID:'411486491630370818',PAYNOW_CATALOG_KEY:'fixture-secret',PAYNOW_CHECKOUT_ENABLED:'false'};
const metrics={play_ticks:0,player_kills:0,deaths:0,mob_kills:0,blocks_mined:0,blocks_placed:0};
const stats={status:'available',totals:{...metrics,players:0,updated:null},rows:[],history:[],hasMore:false};
const never=()=>new Promise(()=>{});
function stream(type,chunks=[],{hang=false,headers={},cancelNever=false}={}){
 let cancelled=0;
 const response=new Response(new ReadableStream({start(c){for(const chunk of chunks)c.enqueue(chunk);if(!hang)c.close();},cancel(){cancelled++;if(cancelNever)return never();}}),{headers:{'content-type':type,...headers}});
 return {response,cancelled:()=>cancelled};
}
const enc=s=>new TextEncoder().encode(s);
async function unavailable(p,method='GET'){const r=await p;assert.equal(r.status,503);assert.equal(r.headers.get('cache-control'),'no-store');const body=await r.text();if(method==='HEAD')assert.equal(body,'');assert.doesNotMatch(body,/fixture-secret|private-cookie|private-auth|PRIVATE_FIXTURE/);return r;}
test('byte limit, strict MIME, UTF-8 and late cleanup are enforced independently of upstream abort support',async()=>{
 const b=deadline(1000);
 try{
  const s=stream('application/json',[enc('{"name":"'),new Uint8Array([0xc3]),new Uint8Array([0xa9]),enc('"}')]);assert.deepEqual(await readJson(s.response,b,20),{name:'é'});
  const exact=stream('image/png',[new Uint8Array(8)]);assert.equal((await readBytes(exact.response,b,8,t=>t==='image/png')).length,8);
  const over=stream('application/json',[new Uint8Array(21)],{hang:true,cancelNever:true});await assert.rejects(readJson(over.response,b,20),{code:'too_large'});assert.equal(over.cancelled(),1);
  const declared=stream('application/json',[],{hang:true,headers:{'content-length':'21'},cancelNever:true});await assert.rejects(readJson(declared.response,b,20),{code:'too_large'});assert.equal(declared.cancelled(),1);
  const fragmented=stream('application/json',Array.from({length:8193},()=>new Uint8Array(0)),{hang:true,cancelNever:true});await assert.rejects(readJson(fragmented.response,b,20),{code:'too_large'});assert.equal(fragmented.cancelled(),1);
  const invalid=stream('application/json',[enc('"'),new Uint8Array([0xff]),enc('"')]);await assert.rejects(readJson(invalid.response,b,20),{code:'invalid_json'});
  const type=stream('text/html',[],{hang:true,cancelNever:true});await assert.rejects(readJson(type.response,b,20),{code:'non_type'});assert.equal(type.cancelled(),1);
 }finally{b.close();}
 let release;const late=stream('application/json',[],{hang:true,cancelNever:true});
 const t=deadline(30);
 try{await assert.rejects(t.fetch(()=>new Promise(r=>release=r)),{code:'timeout'});assert.equal(t.signal.aborted,true);release(late.response);await new Promise(r=>setImmediate(r));assert.equal(late.cancelled(),1);}finally{t.close();}
});
test('public route rejects oversized, wrong MIME, malformed UTF-8 and error streams; no fallback or private content',async()=>{
 let fallback=0;
 for(const [type,bytes,headers] of [
  ['application/json',enc(JSON.stringify({...stats,ignored:'PRIVATE_FIXTURE'.repeat(25000)})),{}],
  ['application/json',enc(JSON.stringify(stats)),{'content-length':'262145'}],
  ['text/html',enc(JSON.stringify(stats)),{}],
  ['application/json',new Uint8Array([34,255,34]),{}],
 ]){
  const s=stream(type,[bytes],{headers});
  await unavailable(dispatch(req('/api/v1/stats'),{ATLAS_STATS:{fetch:()=>s.response}},()=>{fallback++;throw Error('fallback');}));
 }
 const redirect=stream('application/json',[],{hang:true,cancelNever:true,headers:{location:'https://evil.test/PRIVATE_FIXTURE'}});
 await unavailable(dispatch(req('/api/v1/stats'),{ATLAS_STATS:{fetch:r=>{assert.equal(r.redirect,'manual');return new Response(redirect.response.body,{status:302,headers:redirect.response.headers});}}},()=>{fallback++;return Response.json(stats);}));
 assert.equal(redirect.cancelled(),1);
 assert.equal(fallback,0);
 const valid=await dispatch(req('/api/v1/stats'),{ATLAS_STATS:{fetch:r=>{assert.equal(r.headers.get('cookie'),null);assert.equal(r.headers.get('authorization'),null);assert.equal(r.redirect,'manual');return Response.json(stats);}}});
 assert.equal(valid.status,200);
 for(const [type,body] of [['text/html','{"online":true}'],['application/json',JSON.stringify({online:true,ignored:'x'.repeat(300000)})]]){await unavailable(dispatch(req('/api/v1/status'),{},()=>new Response(body,{headers:{'content-type':type}})));}
 let statusCalls=0;await unavailable(dispatch(req('/api/v1/status'),{},(_u,o)=>{statusCalls++;assert.equal(o.redirect,'manual');return new Response(null,{status:302,headers:{location:'https://evil.test/PRIVATE_FIXTURE'}});}));assert.equal(statusCalls,1);
 const error=stream('application/json',[],{hang:true,cancelNever:true});await unavailable(dispatch(req('/api/v1/status','HEAD'),{},()=>new Response(error.response.body,{status:429,headers:{'content-type':'application/json'}})),'HEAD');assert.equal(error.cancelled(),1);
});
test('merchant stream limit and response type cancel even non-cooperative upstreams',async()=>{
 for(const method of ['GET','HEAD']){
  for(const s of [stream('image/png',[new Uint8Array(8193)],{hang:true,cancelNever:true}),stream('image/png',[],{headers:{'content-length':'8193'},hang:true,cancelNever:true}),stream('image/png-bogus',[],{hang:true,cancelNever:true})]){
   await unavailable(worker.fetch(req('/assets/merchant-model/banker.png',method),{ATLAS_STATS:{fetch:r=>{assert.equal(r.headers.get('cookie'),null);assert.equal(r.redirect,'manual');return s.response;}}}),method);
   assert.equal(s.cancelled(),1);
  }
 }
});
test('catalog byte limit, errors and redirects are sanitized without waiting for cancellation or exposing credentials',async()=>{
 for(const [status,type,headers,bytes,code] of [
 [302,'application/json',{},[],'provider_redirect'],[403,'application/json',{},[],'paynow_http_403'],
 [200,'text/html',{},[],'provider_non_json'],[200,'application/json',{'content-length':'2097153'},[],'provider_response_too_large'],
 [200,'application/json',{},[new Uint8Array(2097153)],'provider_response_too_large']
 ]){
  const s=stream(type,bytes,{headers,hang:true,cancelNever:true});
  const r=await storeDispatch(get(),env,()=>new Response(s.response.body,{status,headers:s.response.headers}));
  assert.equal(r.status,503);assert.deepEqual(await r.json(),{state:'unavailable',products:[],diagnostic:code});assert.equal(s.cancelled(),1);
 }
 let calls=0;
 const r=await storeDispatch(new Request('https://asteriamc.com/api/store/checkout',{method:'POST'}),env,()=>{calls++;return never();});assert.equal(r.status,503);assert.equal(calls,0);
});
test('actual route deadlines bound stalled headers and bodies, including non-cooperative ATLAS binding and PayNow',async()=>{
 const a=stream('application/json',[],{hang:true,cancelNever:true}),b=stream('application/json',[],{hang:true,cancelNever:true}),c=stream('image/png',[],{hang:true,cancelNever:true}),d=stream('application/json',[],{hang:true,cancelNever:true});
 let fallback=0;
 const routes=[
  [4500,dispatch(req('/api/v1/status'),{},()=>a.response),a],
  [5000,dispatch(req('/api/v1/stats'),{ATLAS_STATS:{fetch:()=>b.response}},()=>{fallback++;return Response.json(stats);}),b],
  [5000,dispatch(req('/api/v1/stats','HEAD'),{ATLAS_STATS:{fetch:never}},()=>{fallback++;return Response.json(stats);}),null,'HEAD'],
  [5000,worker.fetch(req('/assets/merchant-model/banker.png'),{ATLAS_STATS:{fetch:()=>c.response}}),c],
  [12000,storeDispatch(get(),env,()=>d.response),d],
  [12000,storeDispatch(get(),env,never),null]
 ];
 const start=performance.now();
 await Promise.all(routes.map(async ([ms,p,s,method],i)=>{
  const r=await p,elapsed=performance.now()-start;
  assert.ok(elapsed>=ms-100&&elapsed<ms+3000,`route ${i} elapsed ${elapsed} ms`);
  assert.equal(r.status,503);assert.equal(r.headers.get('cache-control'),'no-store');if(s)assert.equal(s.cancelled(),1);
  if(i>=4)assert.deepEqual(await r.json(),{state:'unavailable',products:[],diagnostic:'provider_timeout'});
  else if(method==='HEAD')assert.equal(await r.text(),'');
  else assert.doesNotMatch(await r.text(),/PRIVATE_FIXTURE|fixture-secret/);
 }));
 assert.equal(fallback,0);
});

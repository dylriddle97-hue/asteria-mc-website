import test from 'node:test';
import assert from 'node:assert/strict';
import {historyView,HISTORY_KEYS,utcDate} from './stats-history.mjs';
import {statsPage} from './stats-page.mjs';
import {dispatch} from './public-api.mjs';
const today=20812;
const point=(d,v,players=2)=>({day:today+d,players,play_ticks:v,player_kills:v,deaths:v,mob_kills:v,blocks_mined:v,blocks_placed:v});
const fixture=[point(0,8),point(-1,10),point(-2,10),point(-6,0),point(-8,1),point(-13,2),point(-22,3),point(-29,4),point(-30,5),point(1,10)];
test('7,14,30 UTC calendar days are inclusive, only actual observations, no future or outside window',()=>{
 for(const [days,expected] of [[7,4],[14,6],[30,8]]){
  const m=historyView(fixture,'blocks_mined',days,today);
  assert.equal(m.days,days);assert.equal(m.start,today-days+1);assert.equal(m.end,today);
  assert.equal(m.coverage,expected);assert.equal(m.missing,days-expected);assert.equal(m.last.day,today);
  assert.ok(m.rows.every(r=>r.day>=m.start&&r.day<=today));
 }
});
test('gaps are independent segments; never invent zero or interpolate an absent day',()=>{
 const m=historyView(fixture,'play_ticks',7,today);
 assert.deepEqual(m.segments.map(s=>s.map(r=>r.day)),[[today-6],[today-2,today-1,today]]);
 assert.deepEqual(m.rows.map(r=>r.value),[0,10,10,8]);assert.equal(m.difference,8);
 assert.equal(m.min,0);assert.equal(m.max,10);
 const g=historyView([point(-6,27),point(0,2)],'deaths',7,today);
 assert.equal(g.segments.length,2);assert.equal(g.difference,-25);assert.equal(g.coverage,2);
});
test('empty and one observation never manufacture a trend',()=>{
 for(const source of [[],[point(-7,0)],[point(1,12)]]){
  const m=historyView(source,'blocks_placed',7,today);assert.deepEqual(m.rows,[]);assert.equal(m.difference,null);assert.equal(m.last,null);
 }
 const m=historyView([point(-1,0)],'player_kills',7,today);assert.equal(m.coverage,1);assert.equal(m.difference,null);assert.equal(m.last.value,0);
});
test('every supported public metric accepted; duplicates, malformed, unknown metrics and over-limit reject',()=>{
 for(const k of HISTORY_KEYS)assert.equal(historyView([point(0,4)],k,30,today).coverage,1);
 for(const bad of [[point(0,4),point(0,5)], [{...point(0,4),day:1.5}], [point(0,-1)], [{...point(0,4),players:-1}], [{...point(0,5),day:100001}], Array.from({length:31},(_,i)=>point(-i,1))])assert.throws(()=>historyView(bad,'play_ticks',30,today));
 assert.throws(()=>historyView([], 'bank',30,today));assert.throws(()=>historyView([], 'players',8,today));
 assert.equal(utcDate(0),'1970-01-01');
});
test('accessible chart controls, honest source/coverage language and exact values table',()=>{
 assert.match(statsPage,/role="group" aria-label="History date range"/);
 assert.equal((statsPage.match(/data-stats-days=/g)||[]).length,3);
 assert.equal((statsPage.match(/data-stats-days="30" aria-pressed="true"/g)||[]).length,1);
 assert.match(statsPage,/Gaps indicate missing records, never zero activity/);
 assert.match(statsPage,/changing reporting group/);assert.match(statsPage,/<th scope="col">Players reporting<\/th>/);
});
test('public proxy rejects duplicate or impossible dates, sorts valid rows, strips private fields and does not cache',async()=>{
 const totals={...point(0,4),updated:today*86400};
 const make=history=>({status:'available',totals,rows:[],history,hasMore:false});
 const request=new Request('https://asteriamc.com/api/v1/stats');
 for(const history of [[point(0,1),point(0,2)],[{...point(0,1),day:100001}],[{...point(0,1),day:-1}]]){
  const r=await dispatch(request,{},async()=>Response.json(make(history)));assert.equal(r.status,503);
 }
 const r=await dispatch(request,{},async()=>Response.json(make([{...point(0,8),uuid:'private',bank:3},point(-3,4)])));
 assert.equal(r.status,200);assert.equal(r.headers.get('Cache-Control'),'no-store');
 const d=await r.json();assert.deepEqual(d.history.map(x=>x.day),[today-3,today]);assert.equal(d.history[1].uuid,undefined);assert.equal(d.history[1].bank,undefined);
});

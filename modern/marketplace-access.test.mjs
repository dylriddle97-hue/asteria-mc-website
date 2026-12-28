import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {MARKET_URL,MERCHANTS_URL,marketplaceAccessHero,marketplaceTradingSection} from './marketplace-access-page.mjs';
import {dispatch} from './public-api.mjs';
const expected={
 bread:'eba8a9967e4dd84247f01f630b9817efcf25f7b203a6b81a1b4bf42164a06f7a',
 diamond_pickaxe:'dfec8e1467b335133521a42c8fde0f124ba7b5c45c0a84fba789736df4f92325',
 iron_ingot:'ca67b14f685bfe1972addf6b44692dab601fe8d27464a30aa8e65f16f716cab2',
 spruce_log:'a87a55ec454cb682934666bdf864dbd7fab4a561415f76834f3c53bb75bf0ba9'
};
test('main market links to the canonical private Atlas pages without forwarding account data',()=>{
 assert.equal(MARKET_URL,'https://atlas.asteriamc.com/market');
 assert.equal(MERCHANTS_URL,'https://atlas.asteriamc.com/merchants');
 const h=marketplaceAccessHero+marketplaceTradingSection;
 for(const u of [MARKET_URL,MERCHANTS_URL,'https://atlas.asteriamc.com/?view=account']){
  const matching=[...h.matchAll(/<a [^>]*href="([^"]+)"[^>]*>/g)].filter(m=>m[1]===u);
  assert.ok(matching.length);for(const m of matching)assert.match(m[0],/rel="noreferrer"/);
 }
 assert.doesNotMatch(h,/<iframe|<form|\/api\/admin|Authorization|sessionStorage|localStorage|[?&](token|code)=/i);
 assert.match(h,/Website trading disabled/);
 assert.match(h,/not listings, prices, or stock/i);
 assert.match(h,/No public|public page does not load listings/i);
 assert.doesNotMatch(h,/\/atlas link/);assert.match(h,/\/atlas admin/);assert.match(h,/\/atlas marketon/);assert.match(h,/\/atlas marketoff/);
});
test('four exact existing native category sprites, not representative listings',()=>{
 for(const [id,digest] of Object.entries(expected)){
  const f=fs.readFileSync('site/assets/market-preview/'+id+'.png');
  assert.equal(createHash('sha256').update(f).digest('hex'),digest);
  assert.equal(f.readUInt32BE(16),16);assert.equal(f.readUInt32BE(20),16);
  assert.match(marketplaceAccessHero,new RegExp('/assets/market-preview/'+id+'\\.png'));
 }
});
test('public API cannot proxy private market snapshot, even with session headers',async()=>{
 let calls=0;const forbid=()=>{calls++;throw Error('No private market calls allowed')};
 const env={ATLAS_STATS:{fetch:forbid}};
 for(const method of ['GET','HEAD','POST']){
  const req=new Request('https://asteriamc.com/api/v1/marketplace',{method,headers:{Cookie:'private=secret',Authorization:'Bearer secret'}});
  const r=await dispatch(req,env,forbid);
  assert.equal(r.status,method==='POST'?405:503);assert.equal(r.headers.get('cache-control'),'no-store');
  assert.doesNotMatch(await r.text(),/secret|balance|listings":[[]/i);
 }
 assert.equal(calls,0);
 const denied=await dispatch(new Request('https://asteriamc.com/api/admin/market'),env,forbid);assert.equal(denied.status,404);assert.equal(calls,0);
});
test('generated marketplace preserves 13 merchant model containers and section links, embeds no private views',()=>{
 const html=fs.readFileSync('dist/marketplace/index.html','utf8');
 assert.match(html,/Trade with the realm\./);
 assert.match(html,/href="https:\/\/atlas\.asteriamc\.com\/market" rel="noreferrer"/);
 assert.match(html,/href="https:\/\/atlas\.asteriamc\.com\/merchants" rel="noreferrer"/);
 assert.equal((html.match(/data-merchant-model="/g)||[]).length,13);
 for(const id of ['access-market','crowns','merchants','bounties','player-trades']){assert.match(html,new RegExp('href="#'+id+'"'));assert.match(html,new RegExp('id="'+id+'"'));}
 assert.doesNotMatch(html,/<iframe|<form|\/api\/admin\/market|data-market-listing|data-player-balance/);
 const home=fs.readFileSync('dist/index.html','utf8');assert.match(home,/Linked beta preview/);assert.match(home,/Eligible linked accounts can browse the live server snapshot/);
});

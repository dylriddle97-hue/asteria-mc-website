import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {cosmeticOffers,cosmeticMapping,nonOverlappingCosmetics,earnedChanceProductIds} from './cosmetic-policy.mjs';
import {validateCosmeticProposal,cosmeticCollection,renderParticlePattern} from './cosmetic-offers-page.mjs';
import {storeDispatch} from './paynow-store.mjs';
import {storePage} from './store-page.mjs';
const src=JSON.parse(fs.readFileSync('modern/cosmetic-offers.json','utf8'));
const star='411486491630370816',celestial='411486491630370819',aurora='411486491630370820',bundle='411486491630370821',game='411486491630370817',store='411486491630370818',origin='https://asteriamc.com';
const versionFor=id=>'511'+id.slice(3);
const config={PAYNOW_STORE_ID:store,PAYNOW_CATALOG_KEY:'fake',PAYNOW_CHECKOUT_ENABLED:'true',PAYNOW_COSMETIC_GAMESERVER_ID:game,PAYNOW_COSMETIC_PRODUCTS:star+':STARLIGHT,'+celestial+':CELESTIAL,'+aurora+':AURORA,'+bundle+':CONSTELLATION',PAYNOW_FULFILLED_PRODUCT_IDS:[star,celestial,aurora,bundle].join(','),PAYNOW_COSMETIC_PRODUCT_VERSIONS:[star,celestial,aurora,bundle].map(id=>id+':'+versionFor(id)).join(',')};
const req=(method,lines=[])=>new Request(origin+'/api/store/'+(method==='GET'?'catalog':'checkout'),{method,headers:{Origin:origin,'Content-Type':'application/json','CF-Connecting-IP':'203.0.113.1'},...(method==='GET'?{}:{body:JSON.stringify({username:'ExamplePlayer',lines:lines.map(l=>({...l,price_minor:({[star]:299,[celestial]:399,[aurora]:499,[bundle]:899})[l.id]??1,currency:'usd'}))})})});
const p=(id,name,price=299)=>({id,version_id:versionFor(id),remove_after_enabled:false,trial:{enabled:false},is_gifting_disabled:true,single_game_server_only:true,deliverable_actions:{grant_giftcard:false},store_id:store,name,description:'<b>Provider description</b>',hidden:false,allow_one_time_purchase:true,allow_subscription:false,custom_variables:[],pricing:{price_final:price},currency:'usd',images:[],gameservers:[{id:game,enabled:true}]});
const rows=[p(star,'Starlight Steps'),p(celestial,'Celestial Orbit',399),p(aurora,'Aurora Wisp',499),p(bundle,'Constellation Collection',899)];
const f=(calls=[],products=rows)=>async(url,options)=>{calls.push([url,options]);if(url.endsWith('/products'))return Response.json(products);if(url.endsWith('/auth'))return Response.json({customer_token:'fake-test'});if(url.endsWith('/checkouts'))return Response.json({url:'https://checkout.paynow.gg/probe'});throw Error('unexpected URL')};
const l=(id,quantity=1)=>({id,quantity});
test('exact source proposal remains staged, no checkout product identifiers, price or label mutation rejected',()=>{
 assert.equal(validateCosmeticProposal(src),src);
 for(const m of [c=>c.checkout_enabled=true,c=>c.real_paynow_product_ids.push(star),c=>c.offers[0].price_minor_proposed=1,c=>c.offers[3].includes.pop(),c=>c.offers[2].title='Unknown',c=>c.no_gameplay_power=false,c=>c.no_random_rewards=false]){
  const c=structuredClone(src);m(c);assert.throws(()=>validateCosmeticProposal(c));
 }
});
test('four static accessible concept cards have no transactional controls, claims match proposal; bundle separately illustrated',()=>{
 assert.ok(storePage.includes(cosmeticCollection));
 assert.equal((cosmeticCollection.match(/class="cosmetic-offer"/g)||[]).length,4);
 for(const o of src.offers){assert.ok(cosmeticCollection.includes(o.title));assert.ok(cosmeticCollection.includes(o.description));assert.ok(cosmeticCollection.includes('$'+(o.price_minor_proposed/100).toFixed(2)));}
 assert.equal((cosmeticCollection.match(/Development preview · Not for sale/g)||[]).length,4);
 assert.equal((cosmeticCollection.match(/<svg /g)||[]).length,4);
 assert.equal((cosmeticCollection.match(/<circle /g)||[]).length,34);
 assert.doesNotMatch(cosmeticCollection,/<(?:button|form|input|iframe|script)\b|https?:\/\//);
 assert.ok(cosmeticCollection.includes('These commands are staged, not currently live.'));
 assert.match(renderParticlePattern('STARLIGHT'),/#eac67a/);assert.equal((renderParticlePattern('STARLIGHT').match(/<circle/g)||[]).length,5);
 assert.equal((renderParticlePattern('CELESTIAL').match(/<circle/g)||[]).length,6);
 assert.match(renderParticlePattern('AURORA'),/#8ee2bd/);assert.match(renderParticlePattern('AURORA'),/#c1a5ef/);
});
test('strict mapping denies empty/malformed/duplicate/prototype/legacy chance IDs as a whole',()=>{
 assert.equal(cosmeticMapping(config).size,4);
 for(const raw of ['',star+':INVALID',star+':STARLIGHT,'+star+':AURORA',star+':STARLIGHT,'+aurora+':STARLIGHT',star+':__proto__',star+':STARLIGHT:',star+':STARLIGHT,','blah:STARLIGHT',...Array.from(earnedChanceProductIds,x=>x+':STARLIGHT')]){
  assert.equal(cosmeticMapping({...config,PAYNOW_COSMETIC_PRODUCTS:raw}).size,0,raw);
 }
});
test('unconfigured or ambiguous mapping fails closed even with fulfilled product IDs and global gate true',async()=>{
 for(const settings of [{...config,PAYNOW_COSMETIC_PRODUCTS:''},{...config,PAYNOW_COSMETIC_PRODUCTS:star+':STARLIGHT,'+star+':AURORA'},{...config,PAYNOW_COSMETIC_PRODUCTS:star+':STARLIGHT',PAYNOW_FULFILLED_PRODUCT_IDS:''}]){
  const calls=[];const r=await storeDispatch(req('GET'),settings,f(calls));assert.equal((await r.json()).products.some(x=>x.available),false);
  const c=[];assert.equal((await storeDispatch(req('POST',[l(star)]),settings,f(c))).status,409);assert.ok(c.length<=1);
 }
});
test('mapped products require exact provider title, positive USD price and exact approved game',async()=>{
 const bad=[{...rows[0],name:'Random loot box'},{...rows[0],currency:'eur'},{...rows[0],pricing:{price_final:0}},{...rows[0],gameservers:[{id:'411486491630370822',enabled:true}]}];
 for(const row of bad){
  const c=[];const r=await storeDispatch(req('GET'),config,f(c,[row]));const d=await r.json();assert.equal(d.products[0].available,false);assert.equal(d.products[0].maxQuantity,0);
  const calls=[];assert.equal((await storeDispatch(req('POST',[l(star)]),config,f(calls,[row]))).status,409);assert.equal(calls.length,1);
 }
 const actual=await (await storeDispatch(req('GET'),config,f([],rows))).json();
 assert.equal(actual.products.length,4);assert.deepEqual(actual.products.map(x=>x.maxQuantity),[1,1,1,1]);assert.deepEqual(actual.products[3].cosmetic_effects,['STARLIGHT','CELESTIAL','AURORA']);
 assert.equal(actual.products[0].description,cosmeticOffers.STARLIGHT.description);assert.equal(actual.products[0].price_minor,299);
 assert.equal(actual.products[0].game,undefined);
 const unknown=await (await storeDispatch(req('GET'),config,f([],[p('411486491630370999','Unapproved Random Box')]))).json();
 assert.deepEqual(unknown.products,[]);
 assert.equal(unknown.state,'review');
});
test('one unit only and no bundle overlaps, rejected before provider auth, disjoint offers pass mock checkout',async()=>{
 const m=cosmeticMapping(config);
 assert.ok(nonOverlappingCosmetics([l(star),l(celestial),l(aurora)],m));
 assert.ok(nonOverlappingCosmetics([l(bundle)],m));
 for(const pick of [[l(star,2)],[l(bundle,2)],[l(bundle),l(celestial)],[l(aurora),l(bundle)],[l('411486491630370999')]]){
  assert.equal(nonOverlappingCosmetics(pick,m),false);const calls=[];const r=await storeDispatch(req('POST',pick),config,f(calls));assert.equal(r.status,409);assert.equal(calls.length,0);
 }
 for(const pick of [[l(bundle)],[l(star),l(celestial),l(aurora)]]){
  const calls=[];const r=await storeDispatch(req('POST',pick),config,f(calls));assert.equal(r.status,200);assert.equal(calls.length,4);assert.deepEqual(JSON.parse(calls[3][1].body).lines,pick.map(x=>({product_id:x.id,quantity:1,subscription:false,trial:false,selected_gameserver_id:game})));
 }
});
test('real purchase remains disabled without separately authorized global gate, staging host and preview never buy',async()=>{
 const request=req('POST',[l(star)]);
 for(const settings of [{...config,PAYNOW_CHECKOUT_ENABLED:'false'},{...config,ASTERIA_ENV:'preview'}]){
  const calls=[];assert.equal((await storeDispatch(request.clone(),settings,f(calls))).status,503);assert.equal(calls.length,0);
 }
});

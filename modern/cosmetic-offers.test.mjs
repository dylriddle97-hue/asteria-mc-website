import test from 'node:test';
import assert from 'node:assert/strict';
import {cosmeticOffers,cosmeticMapping,nonOverlappingCosmetics} from './cosmetic-policy.mjs';
import {keyProducts} from './key-policy.mjs';
import {catalog} from './earned-crates-page.mjs';
import {storeDispatch} from './paynow-store.mjs';
import {storePage,crateKeys,cardPacks} from './store-page.mjs';
const star='411486491630370816',celestial='411486491630370819',aurora='411486491630370820',bundle='411486491630370821',game='411486491630370817',store='411486491630370818',origin='https://asteriamc.com';
const versionFor=id=>'511'+id.slice(3);
const config={PAYNOW_STORE_ID:store,PAYNOW_CATALOG_KEY:'fake',PAYNOW_CHECKOUT_ENABLED:'true',PAYNOW_COSMETIC_GAMESERVER_ID:game,PAYNOW_COSMETIC_PRODUCTS:star+':STARLIGHT,'+celestial+':CELESTIAL,'+aurora+':AURORA,'+bundle+':CONSTELLATION',PAYNOW_FULFILLED_PRODUCT_IDS:[star,celestial,aurora,bundle].join(','),PAYNOW_COSMETIC_PRODUCT_VERSIONS:[star,celestial,aurora,bundle].map(id=>id+':'+versionFor(id)).join(',')};
const req=(method,lines=[])=>new Request(origin+'/api/store/'+(method==='GET'?'catalog':'checkout'),{method,headers:{Origin:origin,'Content-Type':'application/json','CF-Connecting-IP':'203.0.113.1'},...(method==='GET'?{}:{body:JSON.stringify({username:'ExamplePlayer',lines:lines.map(l=>({...l,price_minor:({[star]:299,[celestial]:399,[aurora]:499,[bundle]:899})[l.id]??1,currency:'usd'}))})})});
const p=(id,name,price=299)=>({id,version_id:versionFor(id),remove_after_enabled:false,trial:{enabled:false},is_gifting_disabled:true,single_game_server_only:true,deliverable_actions:{grant_giftcard:false},store_id:store,name,description:'<b>Provider description</b>',hidden:false,allow_one_time_purchase:true,allow_subscription:false,custom_variables:[],pricing:{price_final:price},currency:'usd',images:[],gameservers:[{id:game,enabled:true}]});
const rows=[p(star,'Starlight Steps'),p(celestial,'Celestial Orbit',399),p(aurora,'Aurora Wisp',499),p(bundle,'Constellation Collection',899)];
const f=(calls=[],products=rows)=>async(url,options)=>{calls.push([url,options]);if(url.endsWith('/products'))return Response.json(products);if(url.endsWith('/auth'))return Response.json({customer_token:'fake-test'});if(url.endsWith('/checkouts'))return Response.json({url:'https://checkout.paynow.gg/probe'});throw Error('unexpected URL')};
const l=(id,quantity=1)=>({id,quantity});
test('store page opens with the five crate keys, their dollar prices and closed buy buttons',()=>{
 assert.equal((crateKeys.match(/class="key-card /g)||[]).length,5);
 assert.equal((storePage.match(/class="key-card /g)||[]).length,6);
 assert.match(cardPacks,/\$4\.99[^]*data-tier="cards" data-count="3"[^]*data-tier="cards" data-count="5"/);
 assert.equal((cardPacks.match(/<button\b/g)||[]).length,3);assert.equal((cardPacks.match(/<button\b[^>]* disabled>/g)||[]).length,3);
 assert.ok(storePage.indexOf('id="keys-title"')<storePage.indexOf('id="cards-title"'));
 for(const t of catalog.tiers){
  assert.ok(storePage.includes('/assets/asteria-'+t.id+'-crate-key.png'));
  for(const r of t.rewards)assert.ok(storePage.includes('aria-label="'+r.title.replaceAll("'",'&#39;')+', '+r.weight/2+'% chance"'));
  for(const count of [1,5,10])assert.ok(storePage.includes('data-tier="'+t.id+'" data-count="'+count+'"'));
 }
 assert.ok(storePage.indexOf('id="keys-title"')<storePage.indexOf('id="store-offers"'));
 assert.match(storePage,/<h1>Asteria Store<\/h1><p class="store-thanks">/);
 assert.match(storePage,/Not open yet/);
 assert.match(storePage,/<div id="store-offers" hidden>/);
 assert.equal((crateKeys.match(/<button\b/g)||[]).length,20);
 assert.equal((crateKeys.match(/<button\b[^>]* disabled>/g)||[]).length,20);
 assert.doesNotMatch(storePage,/asteriacosmetics|Starlight Steps|Celestial Orbit|Aurora Wisp|Constellation/);
});
test('strict mapping denies empty/malformed/duplicate/prototype/crate key IDs as a whole',()=>{
 assert.equal(cosmeticMapping(config).size,4);
 for(const raw of ['',star+':INVALID',star+':STARLIGHT,'+star+':AURORA',star+':STARLIGHT,'+aurora+':STARLIGHT',star+':__proto__',star+':STARLIGHT:',star+':STARLIGHT,','blah:STARLIGHT',...Array.from(keyProducts.keys(),x=>x+':STARLIGHT')]){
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

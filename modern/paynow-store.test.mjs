import test from 'node:test';
import assert from 'node:assert/strict';
import {storeDispatch} from './paynow-store.mjs';
import {cardPackOffers,keyOffers,keyProducts} from './key-policy.mjs';
import {catalog} from './earned-crates-page.mjs';
const host='https://asteriamc.com';
const product='411486491630370816',game='411486491630370817',version='411486491630370830';
const env={PAYNOW_STORE_ID:'411486491630370818',PAYNOW_CATALOG_KEY:'catalog-test-secret',PAYNOW_CHECKOUT_ENABLED:'true',PAYNOW_FULFILLED_PRODUCT_IDS:product,PAYNOW_COSMETIC_PRODUCTS:product+':STARLIGHT',PAYNOW_COSMETIC_PRODUCT_VERSIONS:product+':'+version,PAYNOW_COSMETIC_GAMESERVER_ID:game};
const mockProduct={id:product,version_id:version,remove_after_enabled:false,trial:{enabled:false},is_gifting_disabled:true,single_game_server_only:true,deliverable_actions:{grant_giftcard:false},store_id:env.PAYNOW_STORE_ID,name:'Starlight Steps',description:'<b>Example</b>',hidden:false,allow_one_time_purchase:true,allow_subscription:false,custom_variables:[],pricing:{price_final:199},currency:'usd',images:[{type:'image',url:'https://cdn.paynow.gg/example.png'}],gameservers:[{enabled:true,id:game}]};
const get=(origin=host)=>new Request(origin+'/api/store/catalog',{headers:{'CF-Connecting-IP':'203.0.113.1','CF-IPCountry':'US'}});
const post=(data,origin=host,headerOrigin=origin)=>new Request(origin+'/api/store/checkout',{method:'POST',headers:{Origin:headerOrigin,'Content-Type':'application/json','CF-Connecting-IP':'203.0.113.1','CF-IPCountry':'US'},body:JSON.stringify(data)});
const order={username:'ExamplePlayer',lines:[{id:product,quantity:1,price_minor:199,currency:'usd'}]};
const json=data=>Response.json(data);
const sample=(p=mockProduct,calls=[])=>async(url,options)=>{calls.push([url,options]);if(url.endsWith('/products'))return json([p]);if(url.endsWith('/auth'))return json({customer_token:'test-customer-secret'});if(url.endsWith('/checkouts'))return json({id:'123',token:'checkout-token',url:'https://checkout.paynow.gg/example'});throw new Error('Unexpected endpoint');};
test('unconfigured catalog and writes fail closed',async()=>{
 const f=()=>{throw Error('unexpected network')};
 assert.deepEqual(await (await storeDispatch(get(),{},f)).json(),{state:'setup',products:[]});
 assert.equal((await storeDispatch(post(order),{},f)).status,503);
});
test('catalog prices come from provider; credentials and game IDs not exposed',async()=>{
 const calls=[];const response=await storeDispatch(get(),env,sample(mockProduct,calls));const d=await response.json();
 assert.equal(d.state,'available');assert.equal(d.products[0].price_minor,199);assert.equal(d.products[0].available,true);assert.equal(d.products[0].game,undefined);assert.equal(d.products[0].maxQuantity,1);assert.deepEqual(d.products[0].cosmetic_effects,['STARLIGHT']);
 assert.ok(!JSON.stringify(d).includes('secret'));assert.equal(calls[0][1].headers.Authorization,'APIKey catalog-test-secret');assert.equal(response.headers.get('cache-control'),'no-store');
});
test('canonical review remains read-only even with credentials',async()=>{
 for(const [request,settings] of [[get(),{...env,PAYNOW_CHECKOUT_ENABLED:'false'}],[get(),{...env,PAYNOW_FULFILLED_PRODUCT_IDS:''}]]){
  const response=await storeDispatch(request,settings,sample());
  assert.equal((await response.json()).products[0].available,false);
 }
 assert.equal((await storeDispatch(post(order,'https://qa.workers.dev'),env,sample())).status,503);
});
test('preview catalog never uses a provider credential or forwards visitor context',async()=>{
 const calls=[];const f=sample(mockProduct,calls);
 for(const [request,settings] of [[get('https://qa.workers.dev'),env],[get('http://asteriamc.com'),env],[get('https://asteriamc.com:8443'),env],[get(),{...env,ASTERIA_ENV:'preview'}]]){
  const response=await storeDispatch(request,settings,f);
  assert.deepEqual(await response.json(),{state:'setup',products:[]});
  assert.equal(response.headers.get('Cache-Control'),'no-store');
 }
 assert.equal(calls.length,0);
});
test('hidden, recurring, custom-variable and malformed products excluded; unapproved and wrong-game unavailable',async()=>{
 for(const p of [{...mockProduct,hidden:true},{...mockProduct,allow_subscription:true},{...mockProduct,custom_variables:[{id:'var'}]},{...mockProduct,pricing:{price_final:-1}},{...mockProduct,id:123}]){
  assert.equal((await (await storeDispatch(get(),env,sample(p))).json()).products.length,0);
 }
 assert.deepEqual((await (await storeDispatch(get(),env,sample({...mockProduct,id:'411486491630370819'}))).json()).products,[]);
 for(const p of [{...mockProduct,gameservers:[]},{...mockProduct,gameservers:[{enabled:true,id:game},{enabled:true,id:'411486491630370820'}]}]){
  assert.equal((await (await storeDispatch(get(),env,sample(p))).json()).products[0].available,false);
 }
});
test('checkout validates origin, username, identifiers, duplicates and count before provider calls',async()=>{
 const calls=[];const f=sample(mockProduct,calls);
 assert.equal((await storeDispatch(post(order,host,'https://evil.example'),env,f)).status,403);
 for(const bad of [{...order,username:'bad name'}, {...order,lines:[{id:'bad',quantity:1}]},{...order,lines:[{id:product,quantity:0}]},{...order,lines:[{id:product,quantity:21}]},{...order,lines:[...order.lines,...order.lines]},{...order,lines:[]},null]){
  assert.equal((await storeDispatch(post(bad),env,f)).status,400);
 }
 assert.equal(calls.length,0);
});
test('checkout refuses goods that are not individually verified',async()=>{
 const calls=[];const r=await storeDispatch(post(order),{...env,PAYNOW_FULFILLED_PRODUCT_IDS:''},sample(mockProduct,calls));
 assert.equal(r.status,409);assert.equal(calls.length,1);
});
test('checkout uses provider current catalog, transient token, actual product id and fixed return URLs',async()=>{
 const calls=[];const response=await storeDispatch(post({...order,price:1,return_url:'https://evil.example'}),env,sample(mockProduct,calls));const d=await response.json();
 assert.deepEqual(d,{url:'https://checkout.paynow.gg/example'});
 assert.equal(calls.length,4);assert.equal(calls[1][1].headers.Authorization,undefined);assert.deepEqual(JSON.parse(calls[1][1].body),{platform:'minecraft',id:'ExamplePlayer'});
 assert.equal(calls[2][0],'https://api.paynow.gg/v1/store/products');assert.equal(calls[2][1].headers.Authorization,'Customer test-customer-secret');
 assert.equal(calls[3][1].headers.Authorization,'Customer test-customer-secret');assert.equal(calls[3][1].headers['x-paynow-customer-ip'],'203.0.113.1');
 assert.deepEqual(JSON.parse(calls[3][1].body),{lines:[{product_id:product,quantity:1,subscription:false,trial:false,selected_gameserver_id:game}],return_url:host+'/store/?checkout=returned',cancel_url:host+'/store/?checkout=cancelled',auto_redirect:true});
});
test('third party checkout URLs and upstream failures are sanitized',async()=>{
 const f=sample();const fake=async(url,options)=>url.endsWith('/checkouts')?json({url:'https://evil.example/pay',token:'sensitive'}):f(url,options);
 assert.equal((await storeDispatch(post(order),env,fake)).status,502);
 const failed=await storeDispatch(get(),env,async()=>new Response('sensitive',{status:500}));
 assert.equal(failed.status,503);assert.ok(!(await failed.text()).includes('sensitive'));
});

test('provider diagnostic exposes only safe HTTP category, never provider body',async()=>{
 const denied=await storeDispatch(get(),env,async()=>new Response('private response material',{status:403}));
 assert.deepEqual(await denied.json(),{state:'unavailable',products:[],diagnostic:'paynow_http_403'});
 const unreachable=await storeDispatch(get(),env,async()=>{throw Error('private network error');});
 assert.deepEqual(await unreachable.json(),{state:'unavailable',products:[],diagnostic:'provider_fetch_failed'});
});

test('provider failure phases remain sanitized and fail closed',async()=>{
 const privateValue='do-not-leak-catalog-secret';
 const cases=[
  [async()=>{throw new DOMException(privateValue,'TimeoutError')},'provider_timeout'],
  [async()=>new Response(null,{status:302,headers:{Location:'https://evil.example/'+privateValue}}),'provider_redirect'],
  [async()=>new Response('<html>'+privateValue+'</html>',{headers:{'Content-Type':'text/html'}}),'provider_non_json'],
  [async()=>new Response(privateValue,{headers:{'Content-Type':'application/json'}}),'provider_invalid_json'],
  [async()=>json({products:[mockProduct],privateValue}),'provider_invalid_catalog'],
  [async()=>json([mockProduct,mockProduct]),'provider_duplicate_product'],
  [async()=>new Response('[]',{headers:{'Content-Type':'application/json','Content-Length':'2097153'}}),'provider_response_too_large'],
  [async()=>new Response(new Uint8Array(2097153),{headers:{'Content-Type':'application/json'}}),'provider_response_too_large'],
  [async()=>new Response(new ReadableStream({start(c){c.error(Error(privateValue));}}),{headers:{'Content-Type':'application/json'}}),'provider_body_read_failed']
 ];
 for(const [f,diagnostic] of cases){
  const r=await storeDispatch(get(),env,f);
  assert.equal(r.status,503);
  const d=await r.json();assert.deepEqual(d,{state:'unavailable',products:[],diagnostic});assert.ok(!JSON.stringify(d).includes(privateValue));
 }
 const calls=[];const f=sample(mockProduct,calls);
 const r=await storeDispatch(new Request(host+'/api/store/catalog'),env,f);
 assert.deepEqual(await r.json(),{state:'unavailable',products:[],diagnostic:'provider_customer_context_missing'});assert.equal(calls.length,0);
});
test('backend request uses actual Cloudflare client context, refuses redirect and never forwards unrelated headers',async()=>{
 const calls=[];const req=new Request(host+'/api/store/catalog',{headers:{'CF-Connecting-IP':'2001:db8::1','CF-IPCountry':'XX','X-Forwarded-For':'10.0.0.1','Cookie':'private-session'}});
 await storeDispatch(req,env,sample(mockProduct,calls));
 assert.equal(calls[0][1].redirect,'manual');assert.equal(calls[0][1].headers['x-paynow-customer-ip'],'2001:db8::1');assert.equal(calls[0][1].headers['x-paynow-customer-countrycode'],undefined);assert.equal(calls[0][1].headers.Cookie,undefined);assert.equal(calls[0][1].headers['X-Forwarded-For'],undefined);
});
test('catalog excludes another store and requires stock and active time windows when supplied',async()=>{
 const wrong={...mockProduct,store_id:'411486491630370819'};
 assert.deepEqual((await (await storeDispatch(get(),env,sample(wrong))).json()).products,[]);
 for(const p of [{...mockProduct,stock:{available_to_purchase:false,customer_available:0}},{...mockProduct,stock:{available_to_purchase:true,customer_available:0}},{...mockProduct,stock:{available_to_purchase:true,customer_available:'bad'}},{...mockProduct,enabled_at:'2099-01-01T00:00:00Z'},{...mockProduct,enabled_until:'2020-01-01T00:00:00Z'},{...mockProduct,enabled_until:'bad'}]){
  const d=await(await storeDispatch(get(),env,sample(p))).json();assert.equal(d.products[0].available,false);
  assert.equal((await storeDispatch(post(order),env,sample(p))).status,409);
 }
 const available={...mockProduct,stock:{available_to_purchase:true,customer_available:5},images:{malformed:true},gameservers:[null,{enabled:true,id:game}]};
 const d=await(await storeDispatch(get(),env,sample(available))).json();assert.equal(d.products[0].available,true);assert.equal(d.products[0].image,null);
});

test('known stock limit rejects quantities before customer authentication or checkout',async()=>{
 const calls=[];const limited={...mockProduct,stock:{available_to_purchase:true,customer_available:1}};
 const r=await storeDispatch(post({...order,lines:[{id:product,quantity:2}]}),env,sample(limited,calls));assert.equal(r.status,409);assert.equal(calls.length,0);
});

// Crate keys: sold as fixed packs, each with its own PayNow product.
const [keyId,keyPack]=[...keyProducts].find(([,o])=>o.count===5);
const keyProduct={...mockProduct,id:keyId,name:keyPack.name,pricing:{price_final:949},is_gifting_disabled:false,single_game_server_only:false};
const keyOrder={username:'ExamplePlayer',lines:[{id:keyId,quantity:1,price_minor:949,currency:'usd'}]};
test('card packs have 3 and 5 cards, and cannot be sold before they have a PayNow product',()=>{
 assert.deepEqual(cardPackOffers.map(o=>[o.name,o.count,o.price_minor]),[['Origins Card Pack (3 cards)',3,499],['Origins Card Pack (5 cards)',5,899]]);
 for(const o of cardPackOffers)assert.equal(o.product_id?keyProducts.get(o.product_id):null,o.product_id?o:null);
 assert.ok([...keyProducts.keys()].every(id=>/^\d{10,25}$/.test(id)));
});
test('every key tier has packs of 1, 5 and 10, prices rise with the tier and bigger packs cost less per key',()=>{
 const price=(tier,count)=>keyOffers.find(o=>o.tier===tier&&o.count===count).price_minor,tiers=[...new Set(keyOffers.map(o=>o.tier))];
 assert.deepEqual(tiers,catalog.tiers.map(t=>t.id));assert.equal(keyOffers.length,15);
 const ids=keyOffers.map(o=>o.product_id).filter(Boolean);assert.equal(new Set(ids).size,ids.length);
 for(const count of [1,5,10])for(let i=1;i<tiers.length;i++)assert.ok(price(tiers[i],count)>price(tiers[i-1],count));
 for(const t of tiers)assert.ok(price(t,5)/5<price(t,1)&&price(t,10)/10<price(t,5)/5);
});
test('a key pack is sold at the PayNow price, without the cosmetic settings',async()=>{
 const keyEnv={PAYNOW_STORE_ID:env.PAYNOW_STORE_ID,PAYNOW_CATALOG_KEY:env.PAYNOW_CATALOG_KEY,PAYNOW_CHECKOUT_ENABLED:'true'};
 const d=await (await storeDispatch(get(),keyEnv,sample(keyProduct))).json();
 assert.equal(d.state,'available');assert.deepEqual(d.products[0].key,{tier:'common',count:5});assert.equal(d.products[0].price_minor,949);
 assert.equal(d.products[0].game,undefined);assert.equal(d.products[0].singleServer,undefined);
 for(const [single,want] of [[false,{product_id:keyId,quantity:1,subscription:false,trial:false}],[true,{product_id:keyId,quantity:1,subscription:false,trial:false,selected_gameserver_id:game}]]){
  const calls=[];const r=await storeDispatch(post(keyOrder),keyEnv,sample({...keyProduct,single_game_server_only:single},calls));
  assert.equal(r.status,200);assert.deepEqual(JSON.parse(calls[3][1].body).lines,[want]);
 }
});
test('keys stay closed without the checkout switch, and when the PayNow product does not match its pack',async()=>{
 const closed=await (await storeDispatch(get(),{...env,PAYNOW_CHECKOUT_ENABLED:undefined},sample(keyProduct))).json();
 assert.equal(closed.state,'review');assert.equal(closed.products[0].available,false);
 for(const change of [{name:'Common Crate Key ×10'},{currency:'eur'},{pricing:{price_final:0}},{remove_after_enabled:true},{trial:{enabled:true}},{deliverable_actions:{grant_giftcard:true}},{gameservers:[]},{enabled_until:'2026-01-01T00:00:00Z'},{stock:{available_to_purchase:false,customer_available:0}}]){
  const p={...keyProduct,...change};
  assert.equal((await (await storeDispatch(get(),env,sample(p))).json()).products[0].available,false,JSON.stringify(change));
  const calls=[];assert.equal((await storeDispatch(post(keyOrder),env,sample(p,calls))).status,409);assert.ok(!calls.some(([u])=>u.endsWith('/checkouts')));
 }
 for(const lines of [[{...keyOrder.lines[0],quantity:2}],[{...keyOrder.lines[0],price_minor:1}]]){
  const calls=[];assert.equal((await storeDispatch(post({...keyOrder,lines}),env,sample(keyProduct,calls))).status,409);assert.ok(!calls.some(([u])=>u.endsWith('/checkouts')));
 }
});
test('one address gets a limited number of checkout requests',async()=>{
 const keys=[],limited=success=>({...env,STORE_CHECKOUT_LIMIT:{limit:async({key})=>{keys.push(key);return {success};}}});
 let calls=[];const blocked=await storeDispatch(post(keyOrder),limited(false),sample(keyProduct,calls));
 assert.equal(blocked.status,429);assert.equal(calls.length,0);
 calls=[];assert.equal((await storeDispatch(post(keyOrder),limited(true),sample(keyProduct,calls))).status,200);
 assert.equal(keys.length,2);assert.ok(keys.every(k=>typeof k==='string'&&k.length>0));
 assert.equal((await storeDispatch(get(),limited(false),sample(keyProduct))).status,200);
});
test('a pack without a stock limit can be bought: PayNow answers -1 for a signed-in customer',async()=>{
 const unlimited={...keyProduct,stock:{available_to_purchase:true,customer_available:-1}};
 assert.equal((await storeDispatch(post(keyOrder),env,sample(unlimited))).status,200);
 for(const stock of [{available_to_purchase:false,customer_available:-1},{available_to_purchase:true,customer_available:-2}])assert.equal((await storeDispatch(post(keyOrder),env,sample({...keyProduct,stock}))).status,409);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import {storeDispatch} from './paynow-store.mjs';
const host='https://asteriamc.com';
const product='411486491630370816',game='411486491630370817';
const env={PAYNOW_STORE_ID:'411486491630370818',PAYNOW_CATALOG_KEY:'catalog-test-secret',PAYNOW_CHECKOUT_ENABLED:'true',PAYNOW_FULFILLED_PRODUCT_IDS:product};
const mockProduct={id:product,name:'Example cosmetic',description:'<b>Example</b>',hidden:false,allow_one_time_purchase:true,allow_subscription:false,custom_variables:[],pricing:{price_final:199},currency:'usd',images:[{type:'image',url:'https://cdn.paynow.gg/example.png'}],gameservers:[{enabled:true,id:game}]};
const get=(origin=host)=>new Request(origin+'/api/store/catalog');
const post=(data,origin=host,headerOrigin=origin)=>new Request(origin+'/api/store/checkout',{method:'POST',headers:{Origin:headerOrigin,'Content-Type':'application/json','CF-Connecting-IP':'203.0.113.1','CF-IPCountry':'US'},body:JSON.stringify(data)});
const order={username:'ExamplePlayer',lines:[{id:product,quantity:2}]};
const json=data=>Response.json(data);
const sample=(p=mockProduct,calls=[])=>async(url,options)=>{calls.push([url,options]);if(url.endsWith('/products'))return json([p]);if(url.endsWith('/auth'))return json({customer_token:'test-customer-secret'});if(url.endsWith('/checkouts'))return json({id:'123',token:'checkout-token',url:'https://checkout.paynow.gg/example'});throw new Error('Unexpected endpoint');};
test('unconfigured catalog and writes fail closed',async()=>{
 const f=()=>{throw Error('unexpected network')};
 assert.deepEqual(await (await storeDispatch(get(),{},f)).json(),{state:'setup',products:[]});
 assert.equal((await storeDispatch(post(order),{},f)).status,503);
});
test('catalog prices come from provider; credentials and game IDs not exposed',async()=>{
 const calls=[];const response=await storeDispatch(get(),env,sample(mockProduct,calls));const d=await response.json();
 assert.equal(d.state,'available');assert.equal(d.products[0].price_minor,199);assert.equal(d.products[0].available,true);assert.equal(d.products[0].game,undefined);
 assert.ok(!JSON.stringify(d).includes('secret'));assert.equal(calls[0][1].headers.Authorization,'APIKey catalog-test-secret');assert.equal(response.headers.get('cache-control'),'no-store');
});
test('review and preview remain read-only even with credentials',async()=>{
 for(const [request,settings] of [[get(),{...env,PAYNOW_CHECKOUT_ENABLED:'false'}],[get('https://qa.workers.dev'),env],[get(),{...env,ASTERIA_ENV:'preview'}],[get(),{...env,PAYNOW_FULFILLED_PRODUCT_IDS:''}]]){
  const response=await storeDispatch(request,settings,sample());
  assert.equal((await response.json()).products[0].available,false);
 }
 assert.equal((await storeDispatch(post(order,'https://qa.workers.dev'),env,sample())).status,503);
});
test('hidden, recurring, custom-variable and malformed products excluded; unapproved and wrong-game unavailable',async()=>{
 for(const p of [{...mockProduct,hidden:true},{...mockProduct,allow_subscription:true},{...mockProduct,custom_variables:[{id:'var'}]},{...mockProduct,pricing:{price_final:-1}},{...mockProduct,id:123}]){
  assert.equal((await (await storeDispatch(get(),env,sample(p))).json()).products.length,0);
 }
 for(const p of [{...mockProduct,id:'411486491630370819'},{...mockProduct,gameservers:[]},{...mockProduct,gameservers:[{enabled:true,id:game},{enabled:true,id:'411486491630370820'}]}]){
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
 assert.equal(calls.length,3);assert.equal(calls[1][1].headers.Authorization,undefined);assert.deepEqual(JSON.parse(calls[1][1].body),{platform:'minecraft',id:'ExamplePlayer'});
 assert.equal(calls[2][1].headers.Authorization,'Customer test-customer-secret');
 assert.equal(calls[2][1].headers['x-paynow-customer-ip'],'203.0.113.1');
 assert.deepEqual(JSON.parse(calls[2][1].body),{lines:[{product_id:product,quantity:2,subscription:false,selected_gameserver_id:game}],return_url:host+'/store/?checkout=returned',cancel_url:host+'/store/?checkout=cancelled',auto_redirect:true});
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
 assert.deepEqual(await unreachable.json(),{state:'unavailable',products:[],diagnostic:'provider_connection_or_response'});
});

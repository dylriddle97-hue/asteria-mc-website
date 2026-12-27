import {test} from 'node:test';import assert from 'node:assert/strict';
import {storeDispatch} from './paynow-store.mjs';import {cosmeticVersions,cosmeticMapping} from './cosmetic-policy.mjs';
const store='411486491630370818',product='411486491630370816',game='411486491630370817',version='411486491630370830',future='411486491630370831',other='411486491630370819';
const origin='https://asteriamc.com',env={PAYNOW_STORE_ID:store,PAYNOW_CATALOG_KEY:'synthetic-catalog-secret',PAYNOW_CHECKOUT_ENABLED:'true',PAYNOW_FULFILLED_PRODUCT_IDS:product,PAYNOW_COSMETIC_PRODUCTS:product+':STARLIGHT',PAYNOW_COSMETIC_GAMESERVER_ID:game,PAYNOW_COSMETIC_PRODUCT_VERSIONS:product+':'+version};
const base={id:product,version_id:version,store_id:store,name:'Starlight Steps',hidden:false,allow_one_time_purchase:true,allow_subscription:false,custom_variables:[],pricing:{price_final:299},currency:'usd',gameservers:[{enabled:true,id:game}],remove_after_enabled:false,trial:{enabled:false},is_gifting_disabled:true,single_game_server_only:true,deliverable_actions:{grant_giftcard:false}};
const headers={'CF-Connecting-IP':'203.0.113.1','CF-IPCountry':'US','Cookie':'synthetic-private-cookie'},get=()=>new Request(origin+'/api/store/catalog',{headers});
const validOrder={username:'FixtureUser',lines:[{id:product,quantity:1,price_minor:299,currency:'usd'}]};
const post=(data=validOrder)=>new Request(origin+'/api/store/checkout',{method:'POST',headers:{...headers,Origin:origin,'Content-Type':'application/json'},body:JSON.stringify(data)});
const fixture=({anonymous=[base],customer=[base],token='synthetic-customer-token',calls=[]}={})=>async(url,options)=>{
 calls.push([url,options]);if(url.endsWith('/products'))return Response.json(options.headers.Authorization.startsWith('Customer ')?customer:anonymous);
 if(url.endsWith('/auth'))return Response.json({customer_token:token});
 if(url.endsWith('/checkouts'))return Response.json({url:'https://checkout.paynow.gg/synthetic'});
 throw Error('unexpected provider endpoint');
};
const Ncalls=(calls,path)=>calls.filter(([u])=>u.endsWith(path)).length;
test('exact approved provider product configuration version; all permanent guaranteed offer capabilities fail closed',async()=>{
 let n=0;const check=(ok,msg)=>{assert.ok(ok,msg);n++};
 check(cosmeticVersions(env).get(product)===version,'valid version mapping');
 for(const bad of [undefined,'',product+':bad',product+':'+version+',' ,product+':'+version+','+product+':'+future,other+':'+version,product+':'+version+','+other+':'+future,product+':'+version+':extra']){
  const settings={...env,PAYNOW_COSMETIC_PRODUCT_VERSIONS:bad};
  check(cosmeticVersions(settings).size===0,'strict version map');
  const result=await(await storeDispatch(get(),settings,fixture())).json();check(!result.products[0].available,'unapproved version mapping cannot enable');
 }
 const incomplete={...env,PAYNOW_COSMETIC_PRODUCTS:product+':STARLIGHT,'+other+':CELESTIAL'};
 check(cosmeticMapping(incomplete).size===2&&cosmeticVersions(incomplete).size===0,'cannot partially approve mapping versions');
 const invalid=[
  ['new product version',{...base,version_id:future}],['missing product version',{...base,version_id:undefined}],
  ['number version',{...base,version_id:411486491630370830}],['automatic removal',{...base,remove_after_enabled:true}],['unknown duration',{...base,remove_after_enabled:undefined}],
  ['trial',{...base,trial:{enabled:true}}],['malformed trial',{...base,trial:null}],
  ['gift card',{...base,deliverable_actions:{grant_giftcard:true}}],['malformed delivery flags',{...base,deliverable_actions:{}}],['unknown delivery capability',{...base,deliverable_actions:{grant_giftcard:false,unknown_grant:true}}],
  ['gifting',{...base,is_gifting_disabled:false}],['unknown gifting',{...base,is_gifting_disabled:undefined}],
  ['multi-server capability',{...base,single_game_server_only:false}],
  ['tier association',{...base,tier_group_id:other}],['active tier',{...base,active_tier_group:{active_product_id:other}}]
 ];
 for(const [name,p] of invalid){
  const data=await(await storeDispatch(get(),env,fixture({anonymous:[p]}))).json();check(data.state==='review'&&!data.products[0].available&&!data.products[0].ready&&data.products[0].maxQuantity===0,name+' not purchasable');
  const calls=[],r=await storeDispatch(post(),env,fixture({anonymous:[p],calls}));
  check(r.status===409&&Ncalls(calls,'/auth')===0&&Ncalls(calls,'/checkouts')===0,name+' blocked before customer mutation');
 }
 const optional={...base,deliverable_actions:undefined,tier_group_id:null,active_tier_group:null};
 const ok=await(await storeDispatch(get(),env,fixture({anonymous:[optional]}))).json();
 check(ok.products[0].available===true&&ok.products[0].version_id===undefined&&ok.products[0].game===undefined,'valid optional absence, private fields not returned');
 console.log(n+' provider capability/version assertions');
});
test('browser price acknowledgement and actual customer storefront recheck precede any synthetic checkout creation',async()=>{
 let n=0;const check=(ok,msg)=>{assert.ok(ok,msg);n++};
 for(const data of [{...validOrder,lines:[{id:product,quantity:1}]},{...validOrder,lines:[{...validOrder.lines[0],currency:'eur'}]},{...validOrder,lines:[{...validOrder.lines[0],price_minor:'299'}]},{...validOrder,lines:[{...validOrder.lines[0],price_minor:0}]}]){
  const calls=[],r=await storeDispatch(post(data),env,fixture({calls}));check(r.status===409&&calls.length===0,'missing/invalid quote rejected before provider');
 }
 const calls=[],changed=await storeDispatch(post(),env,fixture({anonymous:[{...base,pricing:{price_final:399}}],calls}));
 check(changed.status===409&&(await changed.json()).code==='catalog_changed'&&Ncalls(calls,'/auth')===0,'changed anonymous quote denied before customer token');
 for(const [label,customer] of [
  ['customer no stock',[{...base,stock:{available_to_purchase:false,customer_available:0}}]],['customer limit zero',[{...base,stock:{available_to_purchase:true,customer_available:0}}]],
  ['customer price differs',[{...base,pricing:{price_final:249}}]],['customer currency differs',[{...base,currency:'eur'}]],
  ['customer product removed',[]],['customer changed version',[{...base,version_id:future}]],['customer gift card enabled',[{...base,deliverable_actions:{grant_giftcard:true}}]]
 ]){
  const calls=[],r=await storeDispatch(post(),env,fixture({customer,calls}));
  check(r.status===409&&(await r.json()).code==='catalog_changed',label+' requires fresh review');
  check(Ncalls(calls,'/products')===2&&Ncalls(calls,'/auth')===1&&Ncalls(calls,'/checkouts')===0,label+' blocked before checkout');
  check(calls[0][1].headers.Authorization==='APIKey '+env.PAYNOW_CATALOG_KEY&&calls[2][1].headers.Authorization==='Customer synthetic-customer-token','exact distinct credentials only');
 }
 const history=[],r=await storeDispatch(post(),env,fixture({calls:history}));
 check(r.status===200&&history.length===4,'all exact matching gates permit synthetic session response');
 check(history.map(([u])=>u.split('/').at(-1)).join(',')==='products,auth,products,checkouts','order exact');
 const payload=JSON.parse(history[3][1].body);check(payload.lines[0].quantity===1&&payload.lines[0].trial===false&&payload.lines[0].subscription===false&&payload.lines[0].selected_gameserver_id===game&&!Object.hasOwn(payload.lines[0],'price_minor'),'provider price remains authoritative; no trial or subscription');
 check(history.every(([u,o])=>u.startsWith('https://api.paynow.gg/')&&o.redirect==='manual'&&!o.headers.Cookie&&!o.headers['X-Forwarded-For']),'no unrelated credentials or redirects');
 check(!(await r.text()).includes('synthetic-customer-token'),'no customer token returned');
 for(const token of ['', 'invalid\r\nheader','x'.repeat(4097)]){const history=[],r=await storeDispatch(post(),env,fixture({token,calls:history}));check(r.status===422&&Ncalls(history,'/checkouts')===0&&Ncalls(history,'/products')===1,'malformed auth token fails closed');}
 const closedCalls=[];check((await storeDispatch(post(),{...env,PAYNOW_CHECKOUT_ENABLED:'false'},fixture({calls:closedCalls}))).status===503&&closedCalls.length===0,'closed production checkout untouched');
 console.log(n+' quote/customer eligibility assertions');
});
test('checkout body strict bounded read before any provider call',async()=>{
 let calls=0,cancelled=0;const fetcher=()=>{calls++;throw Error('must never contact provider')};
 const make=(body,type='application/json',extra={})=>new Request(origin+'/api/store/checkout',{method:'POST',headers:{...headers,Origin:origin,'Content-Type':type,...extra},body,duplex:'half'});
 for(const [req,want] of [[make(JSON.stringify(validOrder),'application/json-other'),403],[make('x'.repeat(4097)),413],[make('{}','application/json',{'Content-Length':'4097'}),413],[make(new Uint8Array([34,255,34])),400],[make('{'),400]]){
  assert.equal((await storeDispatch(req,env,fetcher)).status,want);
 }
 const oversized=new ReadableStream({start(c){c.enqueue(new Uint8Array(4097));},cancel(){cancelled++;return new Promise(()=>{});}});
 assert.equal((await storeDispatch(make(oversized),env,fetcher)).status,413);assert.equal(cancelled,1);
 const stalled=new ReadableStream({start(c){c.enqueue(new TextEncoder().encode('{"username":'));},cancel(){cancelled++;return new Promise(()=>{});}});
 const began=performance.now(),r=await storeDispatch(make(stalled),env,fetcher);
 assert.equal(r.status,408);const ms=Math.round(performance.now()-began);assert.ok(ms>=4500&&ms<6500,ms);assert.equal(cancelled,2);assert.equal(calls,0);
 console.log('Checkout input validation: 5 invalid, oversized cancellation, stalled body '+ms+'ms, zero provider calls');
});

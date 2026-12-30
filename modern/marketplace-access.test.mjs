import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {liveMarketSection,marketplaceAccessHero,marketplaceTradingSection} from './marketplace-access-page.mjs';
import {dispatch} from './public-api.mjs';
import {crowns,isFresh,merchantCapText,priceOf,timeLeft,visibleListings} from './marketplace-browser.mjs';
import {icons,itemName} from './market-items.mjs';
const fixed={material:'iron_ingot',quantity:32,custom:false,expires:2000000500,price:40};
const timed={material:'diamond_pickaxe',quantity:1,custom:true,expires:2000000100,mode:'timed',start:50,highBid:0,nextMinimum:50};
const feed={status:'available',sampled:2000000000,market:{listings:[fixed,timed],truncated:false},
 merchants:{changesAt:2000003000,cap:30,trades:[{trade:'farmer',offers:[{material:'wheat',quantity:32,payout:2,maxLots:3}]}]}};
const ask=(body,init)=>dispatch(new Request('https://asteriamc.com/api/v1/marketplace',init),{ATLAS_STATS:{fetch:async()=>body instanceof Response?body:Response.json(body)}},()=>{throw Error('no other source')});

test('no page links to or mentions the removed private marketplace and merchant orders',()=>{
 const h=marketplaceAccessHero+marketplaceTradingSection('')+liveMarketSection;
 assert.doesNotMatch(h,/<iframe|<form|atlas\.asteriamc\.com|\/atlas |sessionStorage|localStorage|[?&](token|code)=/i);
 assert.match(h,/Trade in the game/);assert.match(h,/No sign-in is needed, and seller names are not shown/);
 let pages=0;
 for(const f of fs.readdirSync('dist',{recursive:true})){
  if(!f.endsWith('.html'))continue;pages++;
  assert.doesNotMatch(fs.readFileSync('dist/'+f,'utf8'),/atlas\.asteriamc\.com\/(market|merchants)|\/atlas (market|admin|link)|linked (marketplace|merchant|market)|private market|market reserve|marketplace preview|Linked beta preview/i,f);
 }
 assert.ok(pages>=25);
});
test('marketplace API reads only the public Atlas feed, without credentials, and shares one answer',async()=>{
 let calls=0;const env={ATLAS_STATS:{fetch:async r=>{calls++;
  assert.equal(r.url,'https://atlas.asteriamc.com/api/public/trade');assert.equal(r.method,'GET');
  assert.equal(r.headers.get('cookie'),null);assert.equal(r.headers.get('authorization'),null);
  return Response.json(feed);}}};
 for(let i=0;i<3;i++){
  const r=await dispatch(new Request('https://asteriamc.com/api/v1/marketplace?x=1',{headers:{Cookie:'private=secret',Authorization:'Bearer secret'}}),env,()=>{throw Error('no other source')});
  assert.equal(r.status,200);assert.equal(r.headers.get('cache-control'),'no-store');assert.deepEqual(await r.json(),feed);
 }
 assert.equal(calls,1);
 assert.equal((await dispatch(new Request('https://asteriamc.com/api/v1/marketplace',{method:'POST'}),env)).status,405);
 const head=await dispatch(new Request('https://asteriamc.com/api/v1/marketplace',{method:'HEAD'}),env);assert.equal(head.status,200);assert.equal(await head.text(),'');
 assert.equal((await dispatch(new Request('https://asteriamc.com/api/admin/market'),env)).status,404);
 assert.equal(calls,1);
});
test('marketplace API drops every field that is not named, such as sellers and item names',async()=>{
 const leak={seller:'SecretPlayer',id:'SecretId',name:'SecretName',x:123456};
 const r=await ask({...feed,...leak,market:{...feed.market,...leak,listings:[{...fixed,...leak},{...timed,...leak}]},
  merchants:{...feed.merchants,...leak,trades:[{...feed.merchants.trades[0],...leak,offers:[{...feed.merchants.trades[0].offers[0],...leak}]}]}});
 assert.equal(r.status,200);assert.deepEqual(await r.json(),feed);
});
test('marketplace API fails closed on wrong or missing data; switched-off parts stay null',async()=>{
 const m=feed.merchants,offer=m.trades[0].offers[0];
 for(const wrong of [new Response('',{status:503}),new Response('<html>'),{status:'unavailable'},{status:'available',sampled:1},
  {...feed,market:{listings:[{...fixed,price:0}],truncated:false}},{...feed,market:{listings:[{...fixed,material:'<img>'}],truncated:false}},
  {...feed,market:{listings:Array(101).fill(fixed),truncated:true}},{...feed,market:{listings:[{...timed,mode:'other'}],truncated:false}},
  {...feed,merchants:{...m,trades:[{trade:'stranger',offers:[]}]}},{...feed,merchants:{...m,trades:[m.trades[0],m.trades[0]]}},
  {...feed,merchants:{...m,trades:[{trade:'farmer',offers:[offer,offer,offer,offer]}]}},{...feed,merchants:{...m,trades:[null]}}
 ]){const r=await ask(wrong);assert.equal(r.status,503,JSON.stringify(wrong));assert.equal((await r.json()).status,'unavailable');}
 const off=await ask({...feed,market:null,merchants:null});assert.equal(off.status,200);assert.deepEqual(await off.json(),{...feed,market:null,merchants:null});
});
test('unlimited merchant cap flows through the public API and renders accurate live copy',async()=>{
 const unlimited=structuredClone(feed);unlimited.merchants.cap=null;
 const offer=unlimited.merchants.trades[0].offers[0];offer.payout=10000;offer.maxLots=20;
 const r=await ask(unlimited);assert.equal(r.status,200);assert.deepEqual(await r.json(),unlimited);
 const extra=structuredClone(unlimited);extra.merchants.privateBalance=123;extra.merchants.trades[0].offers[0].seller='SecretPlayer';
 const sanitized=await ask(extra);assert.equal(sanitized.status,200);assert.deepEqual(await sanitized.json(),unlimited);
 const edits=[
  b=>{delete b.merchants.cap},b=>{b.merchants.cap=0},b=>{b.merchants.cap=-1},
  b=>{b.merchants.cap=10001},b=>{b.merchants.cap=0.5},b=>{b.merchants.cap='null'},b=>{b.merchants.cap={}},
  b=>{b.merchants.trades[0].offers[0].payout=10001},b=>{b.merchants.trades[0].offers[0].payout=0},
  b=>{b.merchants.trades[0].offers[0].maxLots=21},b=>{b.merchants.trades[0].offers[0].quantity=2305},
  b=>{b.market.listings[0].price=0},b=>{b.merchants.cap=30}
 ];
 for(const edit of edits){const wrong=structuredClone(unlimited);edit(wrong);assert.equal((await ask(wrong)).status,503,String(edit));}
 assert.equal(merchantCapText(null),'There is no shared daily Crown cap; each item still has a daily lot limit.');
 assert.equal(merchantCapText(30),'Shared daily Crown cap: 30 Crowns per player from all merchants together.');
 assert.doesNotMatch(merchantCapText(null),/0 Crowns/);
 const html=fs.readFileSync('dist/marketplace/index.html','utf8');
 assert.match(html,/The live offers below show whether a shared daily Crown cap applies/);
 assert.doesNotMatch(html,/There is no limit on how many Crowns you can earn from merchants in a day/);
 const guide=fs.readFileSync('dist/guide/index.html','utf8');
 assert.match(guide,/The Marketplace page shows whether a shared daily Crown cap currently applies/);
 assert.doesNotMatch(guide,/There is no limit on how many Crowns you can earn from merchants in a day/);
});
test('built live marketplace actually rerenders the cap notice and retained offers/auction on feed change',async()=>{
 // Same synthetic DOM mounting technique used by the real stats browser module tests.
 class El{
  constructor(tag='div'){this.tag=tag;this.children=[];this.dataset={};this.listeners={};this._text='';this.value='';this.hidden=false;}
  set textContent(v){this.children=[];this._text=String(v);}
  get textContent(){return this._text+this.children.map(v=>typeof v==='string'?v:v.textContent).join('');}
  append(...nodes){this.children.push(...nodes);}
  replaceChildren(...nodes){this.children=nodes;this._text='';}
  setAttribute(){}
  addEventListener(k,fn){this.listeners[k]=fn;}
  querySelectorAll(s){return this.children.flatMap(v=>typeof v==='string'?[]:[...(s==='[data-expires]'&&v.dataset.expires!==undefined||s==='.merchant-time-left'&&v.className==='merchant-time-left'?[v]:[]),...v.querySelectorAll(s)]);}
  closest(){return null;}
  hasAttribute(){return false;}
 }
 const nodes=new Map(),get=id=>{if(!nodes.has(id))nodes.set(id,new El());return nodes.get(id)};
 get('market-type').value='all';get('market-sort').value='ending';
 const box=new El();box.dataset.merchantOffers='farmer';
 const events={},doc={hidden:true,getElementById:get,createElement:t=>new El(t),querySelectorAll:s=>s==='[data-merchant-offers]'?[box]:box.querySelectorAll(s),addEventListener:(k,fn)=>{events[k]=fn}};
 let current,calls=0;
 const present=cap=>{const sampled=Math.floor(Date.now()/1000);current=structuredClone(feed);current.sampled=sampled;current.market.listings.forEach(r=>r.expires=sampled+900);current.merchants.changesAt=sampled+600;current.merchants.cap=cap;current.merchants.trades[0].offers[0].payout=cap===null?10000:2;};
 const originalFetch=globalThis.fetch,originalDocument=globalThis.document,originalInterval=globalThis.setInterval;
 globalThis.document=doc;globalThis.setInterval=()=>0;globalThis.fetch=async url=>{assert.equal(url,'/api/v1/marketplace');calls++;return ask(current);};
 const settle=async expect=>{for(let i=0;i<100&&!(get('merchant-change').textContent.includes(expect));i++)await new Promise(r=>setTimeout(r,2));assert.match(get('merchant-change').textContent,new RegExp(expect));};
 const refresh=()=>{doc.hidden=false;events.visibilitychange();doc.hidden=true;};
 try{
  present(30);await import('../dist/marketplace-browser.mjs?cap-fixture');await settle('Shared daily Crown cap: 30 Crowns');
  assert.equal(get('market-state').textContent,'Live from the server');assert.match(box.textContent,/2 Crowns · up to 3 lots a day/);assert.ok(get('market-listings').children.length===2);
  present(null);refresh();await settle('no shared daily Crown cap');
  assert.match(box.textContent,/10,000 Crowns · up to 3 lots a day/);assert.ok(get('market-listings').children.length===2);
  assert.doesNotMatch(get('merchant-change').textContent,/0 Crowns/);
  present(30);refresh();await settle('Shared daily Crown cap: 30 Crowns');
  assert.match(box.textContent,/2 Crowns · up to 3 lots a day/);assert.equal(calls,3);
 }finally{globalThis.fetch=originalFetch;globalThis.setInterval=originalInterval;if(originalDocument===undefined)delete globalThis.document;else globalThis.document=originalDocument;}
});
test('listings filter, sort and drop ended ones',()=>{
 const now=2000000000,list=[fixed,timed,{...fixed,material:'bread',price:4,quantity:1,expires:now}];
 assert.deepEqual(visibleListings(list,{},now),[timed,fixed]);
 assert.deepEqual(visibleListings(list,{type:'timed'},now),[timed]);
 assert.deepEqual(visibleListings(list,{type:'fixed'},now),[fixed]);
 assert.deepEqual(visibleListings(list,{query:' INGOT iron '},now),[fixed]);
 assert.deepEqual(visibleListings(list,{query:'bread'},now),[]);
 assert.deepEqual(visibleListings(list,{sort:'low'},now),[fixed,timed]);
 assert.deepEqual(visibleListings(list,{sort:'high'},now),[timed,fixed]);
 assert.deepEqual(visibleListings(list,{sort:'each'},now),[fixed,timed]);
 assert.equal(priceOf({...timed,highBid:75}),75);
 assert.equal(isFresh(feed,now+179),true);assert.equal(isFresh(feed,now+180),false);assert.equal(isFresh(null,now),false);
 assert.equal(crowns(1),'1 Crown');assert.equal(crowns(1200),'1,200 Crowns');
 assert.deepEqual([0,30,3600,5400,90000].map(timeLeft),['less than a minute','1 min','1 h','1 h 30 min','1 d 1 h']);
});
test('every item picture exists and is a small game texture; names are the ones in the game',()=>{
 const files=fs.readdirSync('site/assets/market-items').map(f=>f.replace(/\.png$/,''));
 assert.deepEqual(files.sort(),[...icons].sort());
 for(const id of icons){const f=fs.readFileSync('dist/assets/market-items/'+id+'.png');assert.equal(f.readUInt32BE(16),16);assert.equal(f.readUInt32BE(20),16);}
 assert.equal(itemName('beef'),'Raw Beef');assert.equal(itemName('sweet_berries'),'Sweet Berries');assert.equal(itemName('oak_log'),'Oak Log');
});
test('generated marketplace has offers for 8 merchants, 13 models and working section links',()=>{
 const html=fs.readFileSync('dist/marketplace/index.html','utf8');
 assert.match(html,/Trade with the realm\./);assert.match(html,/src="\/marketplace-browser\.mjs"/);
 assert.equal((html.match(/data-merchant-model="/g)||[]).length,13);
 assert.deepEqual([...html.matchAll(/data-merchant-offers="([a-z]+)"( data-planned)?/g)].map(m=>m[1]+(m[2]?'*':'')),
  ['farmer','fisher','miner','florist','dyer','baker','blacksmith','alchemist']);
 for(const id of ['live-market','crowns','merchants','bounties','player-trades','town-services']){assert.match(html,new RegExp('href="#'+id+'"'));assert.match(html,new RegExp('id="'+id+'"'));}
 for(const id of ['market-state','market-updated','market-controls','market-search','market-type','market-sort','market-note','market-listings','merchant-change','merchants-active-grid'])assert.equal(html.split('id="'+id+'"').length,2,id);
 assert.equal((html.match(/class="merchant-status">Live</g)||[]).length,13);assert.doesNotMatch(html,/Planned|Upcoming/);
 const town=html.slice(html.indexOf('id="town-services"'));
 assert.equal((town.match(/class="merchant-status">Live</g)||[]).length,4);
 const skins=JSON.parse(fs.readFileSync('dist/assets/merchant-model/skins.json','utf8'));for(const id of ['auctioneer','broker','courier','guide'])assert.equal(skins[id].status,'live',id);
 assert.doesNotMatch(html,/<iframe|<form|\/api\/admin\/market|data-player-balance|three daily/);
 const home=fs.readFileSync('dist/index.html','utf8');assert.match(home,/href="\/marketplace\/"/);assert.match(html,/No sign-in is needed/);
 assert.doesNotMatch(home,/Eligible linked accounts can browse/);
});
test('the three Crown types show their in-game icon and value range',()=>{
 const html=fs.readFileSync('dist/marketplace/index.html','utf8'),section=html.slice(html.indexOf('id="crowns"'),html.indexOf('id="merchants"'));
 for(const [id,name,value] of [['coin','Celestial Coin','1 to 99 Crowns'],['stack','Minted Stack','100 to 999 Crowns'],['imperial','Imperial Crown','1,000 to 10,000 Crowns']]){
  assert.ok(section.includes('/assets/crowns/'+id+'.png'),id);assert.ok(fs.existsSync('dist/assets/crowns/'+id+'.png'),id);
  assert.ok(section.includes('<h3>'+name+'</h3><p class="crown-type-value">'+value+'</p>'),name);
 }
 assert.match(section,/may lose carried Crowns if you die/);
 assert.equal(html.split('data-merchant-model="banker"').length,2);
 assert.match(section,/id="banker"[\s\S]*data-merchant-model="banker"[\s\S]*src="\/assets\/bank\/royal-bank\.png"/);
 assert.ok(fs.existsSync('dist/assets/bank/royal-bank.png'));
});
test('the economy page explains Crowns first, then earning, trading, bounties and town services',()=>{
 const html=fs.readFileSync('dist/marketplace/index.html','utf8');
 const order=['crowns','merchants','player-trades','live-market','bounties','town-services'];
 assert.deepEqual([...html.matchAll(/<section class="[^"]*" id="([a-z-]+)"/g)].map(m=>m[1]),order);
 const nav=html.slice(html.indexOf('class="market-page-nav"'));
 assert.deepEqual([...nav.slice(0,nav.indexOf('</nav>')).matchAll(/href="#([a-z-]+)"/g)].map(m=>m[1]),order);
});
test('home, join and marketplace pages agree with the player guide',()=>{
 const page=p=>fs.readFileSync('dist/'+p+'index.html','utf8');
 for(const p of ['','play/','marketplace/'])assert.doesNotMatch(page(p),/OP beta|operator testing|ask in #help|Daily limits/i,p||'home');
 for(const p of ['','play/'])assert.match(page(p),/#beta-application/,p||'home');
 assert.doesNotMatch(fs.readFileSync('dist/marketplace-browser.mjs','utf8'),/can earn up to|OP beta/);
});

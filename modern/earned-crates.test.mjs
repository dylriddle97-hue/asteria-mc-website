import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {catalog,chance,validateCatalog,verifyKeyAssets,earnedCratesPage,exactKeyDigests} from './earned-crates-page.mjs';
import {keyOffers} from './key-policy.mjs';
import {parseBalance,estimate,initPlanner,renderEstimate} from './earned-crates-browser.mjs';
const clone=()=>structuredClone(catalog);
test('five exact real keys, staged only, thirteen rewards each that add up to 100%',()=>{
 verifyKeyAssets();assert.deepEqual(catalog.tiers.map(t=>t.refined_astralite_price),[250,600,1250,2500,4000]);
 assert.deepEqual(catalog.tiers.map(t=>t.weekly_total_key_cap),[null,null,4,2,1]);
 for(const t of catalog.tiers){
  assert.deepEqual(t.rewards.map(r=>r.weight),[20,20,20,20,18,15,15,15,15,14,10,10,8]);
  assert.equal(t.rewards.reduce((a,r)=>a+chance(r),0),100);
  assert.match(exactKeyDigests[t.id],/^[a-f0-9]{64}$/);
  assert.ok(earnedCratesPage.includes('/assets/asteria-'+t.id+'-crate-key.png'));
  for(const r of t.rewards)assert.ok(earnedCratesPage.includes(r.title.replaceAll("'",'&#39;')));
 }
});
test('catalog rejects undocumented live state, wrong price and cap, duplicates and invalid rewards',()=>{
 for(const mutate of [c=>c.status='LIVE',c=>c.opens_per_key=2,c=>c.tiers.pop(),c=>c.tiers[0].refined_astralite_price=1,c=>c.tiers[2].weekly_total_key_cap=100,c=>c.tiers[0].key_model='bad',c=>c.tiers[0].rewards[1].id=c.tiers[0].rewards[0].id,c=>c.tiers[0].rewards[0].weight=99,c=>c.tiers[0].rewards[0].weight=18,c=>c.bundle_offers[2].shared_tier_cap=7]){let c=clone();mutate(c);assert.throws(()=>validateCatalog(c));}
});
test('calculator input strict integer, no rounding or negative values',()=>{
 for(const [x,y] of [['0',0],['250',250],['2147483647',2147483647],['000001',1],['',null],['-1',null],['1.5',null],['1e3',null],[' 10',null],['2147483648',null],['12345678901',null],['NaN',null],['Infinity',null]])assert.equal(parseBalance(x),y);
 for(const n of [-1,1.5,2147483648,NaN])assert.throws(()=>estimate(n,catalog));
});
const get=(balance,id)=>estimate(balance,catalog).find(r=>r.id===id);
test('exact single/bundle boundaries and weekly cap math',()=>{
 assert.deepEqual(get(249,'common'),{id:'common',keys:0,cost:0,bundles:0,singles:0});
 assert.deepEqual(get(250,'common'),{id:'common',keys:1,cost:250,bundles:0,singles:1});
 assert.deepEqual(get(674,'common'),{id:'common',keys:2,cost:500,bundles:0,singles:2});
 assert.deepEqual(get(675,'common'),{id:'common',keys:3,cost:675,bundles:1,singles:0});
 assert.deepEqual(get(1350,'common'),{id:'common',keys:6,cost:1350,bundles:2,singles:0});
 assert.deepEqual(get(1600,'common'),{id:'common',keys:7,cost:1600,bundles:2,singles:1});
 assert.deepEqual(get(1600,'starlight'),{id:'starlight',keys:3,cost:1600,bundles:1,singles:0});
 assert.deepEqual(get(3300,'celestial'),{id:'celestial',keys:3,cost:3300,bundles:1,singles:0});
 assert.deepEqual(get(4550,'celestial'),{id:'celestial',keys:4,cost:4550,bundles:1,singles:1});
 assert.equal(get(40000,'celestial').keys,4);assert.equal(get(40000,'astral').keys,2);assert.equal(get(40000,'seasonal').keys,1);
 assert.equal(get(2147483647,'celestial').keys,4);assert.equal(get(2147483647,'common').bundles,2);
});
test('planner matches independent bounded brute force for 1,001 balances x five tiers',()=>{
 for(let balance=0;balance<=50000;balance+=50){
  for(const t of catalog.tiers){
   const b=catalog.bundle_offers.find(b=>b.id===t.id+'-bundle-3x');let bestKeys=-1,bestCost=Infinity;
   for(let bundles=0;bundles<=(b?.weekly_purchase_cap??0);bundles++){
    for(let singles=0;singles<=Math.min(Math.floor(balance/t.refined_astralite_price),t.weekly_total_key_cap??Infinity);singles++){
     let keys=singles+bundles*(b?.quantity??0),cost=singles*t.refined_astralite_price+bundles*(b?.cost??0);
     if(cost>balance||keys>(t.weekly_total_key_cap??Infinity))continue;
     if(keys>bestKeys||keys===bestKeys&&cost<bestCost){bestKeys=keys;bestCost=cost;}
    }
   }
   const result=get(balance,t.id);assert.equal(result.keys,bestKeys);assert.equal(result.cost,bestCost);
  }
 }
});
class El{constructor(tag='div'){this.tag=tag;this.children=[];this.textContent='';this.value='250';this.hidden=true;this.events={};}append(...x){this.children.push(...x);}replaceChildren(){this.children=[];}addEventListener(n,cb){this.events[n]=cb;}}
function dom(){const nodes={};return {nodes,getElementById:id=>nodes[id]??(nodes[id]=new El()),createElement:tag=>new El(tag)}}
test('progressive planner reads only one static GET; tracks changes, validates input and hides on unavailable data',async()=>{
 const doc=dom(),calls=[];
 await initPlanner(doc,async (url,options)=>{calls.push([url,options]);return {ok:true,json:async()=>catalog}});
 assert.deepEqual(calls,[['/earned-crates.json',{credentials:'omit',method:'GET'}]]);
 assert.equal(doc.nodes['earned-planner'].hidden,false);
 assert.equal(doc.nodes['earned-results'].children[0].children[0].children[0].textContent,'Common · 1 key');
 doc.nodes['earned-balance'].value='4550';doc.nodes['earned-balance'].events.input();
 assert.equal(doc.nodes['earned-results'].children[0].children[2].children[0].textContent,'Celestial · 4 keys');
 doc.nodes['earned-balance'].value='-2';doc.nodes['earned-balance'].events.input();assert.match(doc.nodes['earned-results'].children[0].textContent,/whole number/);
 assert.equal(calls.length,1);
 const unavailable=dom();await initPlanner(unavailable,async()=>({ok:false}));assert.equal(unavailable.nodes['earned-planner'].hidden,true);
 const changed=dom();await initPlanner(changed,async()=>({ok:true,json:async()=>({...catalog,status:'LIVE'})}));assert.equal(changed.nodes['earned-planner'].hidden,true);
});
test('generated production route is internally linked, noindex, without checkout and omitted from sitemap',()=>{
 const html=fs.readFileSync('dist/crates/index.html','utf8');
 assert.match(html,/<meta name="robots" content="noindex, follow">/);
 assert.match(html,/The crates are open for players with a key/);assert.match(html,/Trading it for keys is not open yet/);
 assert.match(html,/\/earned-crates-browser\.mjs/);
 assert.equal((html.match(/class="earned-tier earned-/g)||[]).length,5);
 assert.equal((html.match(/class="earned-reward"/g)||[]).length,65);
 // PayNow’s shared legal-only footer is required sitewide; the crate guide shows the store's prices for one key but has no checkout.
 const main=html.match(/<main\b[\s\S]*?<\/main>/)[0];
 assert.doesNotMatch(main,/<form|checkout-status|api\/store|paynow/i);
 assert.doesNotMatch(html,/<form|checkout-status|api\/store/i);
 assert.deepEqual(main.match(/\$\d+\.\d\d/g),keyOffers.filter(o=>o.count===1).map(o=>'$'+(o.price_minor/100).toFixed(2)));
 assert.doesNotMatch(fs.readFileSync('dist/sitemap.xml','utf8'),/https:\/\/asteriamc\.com\/crates\//);
 assert.match(fs.readFileSync('dist/discover/index.html','utf8'),/href="\/crates\/">Explore the crates/);
 for(const t of catalog.tiers){assert.ok(html.includes('id="crate-'+t.id+'"'));assert.ok(fs.readFileSync('dist/store/index.html','utf8').includes('id="key-'+t.id+'"'));}
 assert.equal(JSON.stringify(JSON.parse(fs.readFileSync('dist/earned-crates.json','utf8'))),JSON.stringify(catalog));
});

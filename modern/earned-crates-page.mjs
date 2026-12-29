import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {keyOffers} from './key-policy.mjs';
import {describe,rewardDetails,rewardPicture} from './crate-items.mjs';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const num=n=>new Intl.NumberFormat('en-US').format(n);
export const exactKeyDigests=Object.freeze({
 common:'47db45a207a965316a0a0c352d7d7bfa7c77ab205a93caeee1fdf84bd82d3924',
 starlight:'b4a5f1ba3b0491ce27757a885b811624e23d3b01c8dc28d4f316771e3919fd42',
 celestial:'8cae08cc56e1e6ea31d81fc407e7a99d672bdf4b60a810cca96c95efa01d9a1e',
 astral:'602a0badfa7e952aa879198afb544fa8ba760a7199326d1eacb95c5840dde3bc',
 seasonal:'957b9002534cee05e22e832955888d96581e8d59e87369f86f2d2eab01a476e3'
});
const tierNames=Object.keys(exactKeyDigests);
const exactPrices=[250,600,1250,2500,4000],caps=[null,null,4,2,1];
const exactBundles=[['common-bundle-3x',3,675,2],['starlight-bundle-3x',3,1600,1],['celestial-bundle-3x',3,3300,1]];
// The server's reward table gives every reward a weight out of 200.
const rewardWeights=[20,18,15,14,10,8];
export const chance=r=>r.weight/2;
const title=s=>s.replace(/_/g,' ').replace(/\b\w/g,c=>c.toUpperCase());
export function validateCatalog(c){
 if(c?.status!=='STAGED_NOT_LIVE'||c.opens_per_key!==1||
  !Array.isArray(c.tiers)||c.tiers.length!==5||!Array.isArray(c.bundle_offers)||c.bundle_offers.length!==3)throw new Error('Crates must be staged, not live');
 for(let i=0;i<tierNames.length;i++){
  const t=c.tiers[i],id=tierNames[i];
  if(t.id!==id||t.crate_id!=='asteria_'+id||t.key_model!=='asteria_astralite:key_'+id||t.refined_astralite_price!==exactPrices[i]||t.weekly_total_key_cap!==caps[i]||t.title!=='Asteria '+title(id)+' Crate'||!Array.isArray(t.rewards)||t.rewards.length!==13)throw new Error('Unverified tier '+id);
  const seen=new Set;
  for(const r of t.rewards){
   if(!r||typeof r.id!=='string'||!/^[a-z0-9_]+$/.test(r.id)||seen.has(r.id)||typeof r.title!=='string'||r.title.length>80||!r.title.trim()||typeof r.material!=='string'||!/^[a-z0-9_]+$/.test(r.material)||!Number.isSafeInteger(r.quantity)||r.quantity<1||r.quantity>64||!rewardWeights.includes(r.weight))throw new Error('Unverified item '+id);
   seen.add(r.id);
  }
  if(t.rewards.reduce((n,r)=>n+r.weight,0)!==200)throw new Error('Reward chances of '+id+' do not add up to 100%');
 }
 for(let i=0;i<3;i++){
  const b=c.bundle_offers[i],v=exactBundles[i];
  if(b.id!==v[0]||b.quantity!==v[1]||b.cost!==v[2]||b.weekly_purchase_cap!==v[3]||(i===2?b.shared_tier_cap!==4:b.shared_tier_cap!==undefined))throw new Error('Unverified bundle');
 }
 return c;
}
export function verifyKeyAssets(root='site/assets'){
 for(const tier of tierNames){
  const bytes=fs.readFileSync(root+'/asteria-'+tier+'-crate-key.png');
  if(createHash('sha256').update(bytes).digest('hex')!==exactKeyDigests[tier]||bytes.readUInt32BE(16)!==32||bytes.readUInt32BE(20)!==32)throw new Error('Wrong existing key art '+tier);
 }
}
export const catalog=validateCatalog(JSON.parse(fs.readFileSync(new URL('./earned-crates.json',import.meta.url),'utf8')));
const bundleFor=t=>catalog.bundle_offers.find(b=>b.id===t.id+'-bundle-3x');
const usd=t=>'$'+(keyOffers.find(o=>o.tier===t.id&&o.count===1).price_minor/100).toFixed(2);
const plural=(n,word)=>n+' '+word+(n===1?'':'s');
function labelCap(t){return t.weekly_total_key_cap===null?'no weekly limit':'up to '+plural(t.weekly_total_key_cap,'key')+' a week'}
function card(t){
 const bundle=bundleFor(t);
 const note=r=>{const more=rewardDetails(r);return '<p>'+esc(describe(r).does)+'</p>'+(more?'<details class="reward-more"><summary>How it works and benefits</summary>'+more+'</details>':'');};
 const rows=t.rewards.map(r=>'<li class="earned-reward"><span class="earned-icon">'+rewardPicture(r)+'</span><div><strong>'+esc(r.title)+'</strong>'+note(r)+'</div><span class="earned-odds"><span>'+chance(r)+'%</span><span class="earned-bar earned-weight-'+r.weight+'" aria-hidden="true"></span></span></li>').join('');
 return '<article class="earned-tier earned-'+t.id+'" id="crate-'+t.id+'"><div class="earned-tier-header"><img src="/assets/asteria-'+t.id+'-crate-key.png" width="32" height="32" alt="'+esc(title(t.id))+' key in-game icon" decoding="async"><div><p class="eyebrow">CRATE KEY</p><h3>'+esc(title(t.id))+' crate</h3></div></div><div class="earned-cost"><strong>'+usd(t)+'</strong> <span>per key in the store</span></div><p class="earned-cap">Later also '+num(t.refined_astralite_price)+' Refined Astralite per key, '+labelCap(t)+'</p><p class="earned-odds-heading">One reward per opening</p><ul class="earned-rewards" aria-label="'+esc(title(t.id))+' rewards and chances">'+rows+'</ul>'+(bundle?'<div class="earned-bundle"><strong>Later: 3 keys for '+num(bundle.cost)+' Astralite</strong><small>'+plural(bundle.weekly_purchase_cap,'bundle')+' a week'+(bundle.shared_tier_cap?', which counts toward the '+bundle.shared_tier_cap+' keys':'')+'. Weeks start on Monday at 00:00 UTC.</small></div>':'')+'</article>';
}
export const earnedCrateTeaser='<section class="earned-teaser" aria-label="Crate guide"><div><p class="eyebrow">CRATES · CLOSED BETA</p><h2>See what is in the crates.</h2><p>Five crates with 65 rewards. See the chance of every reward, what each item does and how to get keys.</p></div><a class="button secondary" href="/crates/">Explore the crates</a></section>';
const step=(n,name,text)=>'<article><span>0'+n+'</span><h3>'+name+'</h3><p>'+text+'</p></article>';
export const earnedCratesPage='<div class="wrap earned-shell">'+
 '<header class="earned-hero"><div><p class="eyebrow">ASTERIA CRATES</p><h1>Five crates, 65 rewards.</h1><p class="lede">Each key opens its crate once and gives you one random reward. Below you see every reward, its chance and what it does.</p><div class="actions"><a class="button primary" href="/store/">Get keys in the store</a><a class="button secondary" href="#earned-tiers">See the rewards</a><a class="button secondary" href="#earned-how">How it works</a></div></div><div class="earned-hero-seal" aria-hidden="true"><img src="/assets/asteria-astral-crate-key.png" width="32" height="32" alt=""><span>ASTERIA CRATES</span></div></header>'+
 '<div class="notice earned-notice" role="status"><span class="status">Closed beta</span><p><strong>The crates are open for players with a key.</strong> You can also collect Astralite while you play. Trading it for keys is not open yet, so save it up for now.</p></div>'+
 '<section class="section" id="earned-tiers" aria-labelledby="earned-tiers-title"><div class="earned-section-head"><div><p class="eyebrow">THE FIVE CRATES</p><h2 id="earned-tiers-title">Find your reward</h2><p class="muted">Each crate opens only with its own key. The percentage is the chance of a reward each time you open the crate.</p></div></div><nav class="earned-tier-nav" aria-label="Jump to a crate">'+catalog.tiers.map(t=>'<a href="#crate-'+t.id+'">'+esc(title(t.id))+'</a>').join('')+'</nav><div class="earned-grid">'+catalog.tiers.map(card).join('')+'</div></section>'+
 '<section class="section" id="earned-how"><p class="eyebrow">HOW IT WORKS</p><h2>From key to reward</h2><div class="category-grid earned-steps">'+
  step(1,'Get a key','Buy keys in the <a href="/store/">store</a>. They arrive while you are on the server. Later you can also trade Refined Astralite for keys at the Astralite Merchant.')+
  step(2,'Open the crate','Keep one inventory slot free, hold the key and right-click the crate of the same name. One key gives one reward.')+
  step(3,'Collect Astralite','Play actively in the survival world and you get 5 Refined Astralite for every 30 minutes. There is no limit. Standing still does not count.')+
  step(4,'Find Raw Astralite','In newly discovered land in the survival world, diamond ore, emerald ore and ancient debris sometimes drop it. Mine with an iron pickaxe or better, without Silk Touch. Rare glowing Astral creatures drop it too. The Refiner turns 1 Raw into 1 Refined.')+
 '</div><p class="muted">Refined Astralite is saved to your account. It is not the same as Crowns, the money you use to trade. A key works the same whether you bought it or got it with Astralite.</p><div class="actions"><a class="button secondary" href="/play/">How to join</a><a class="button secondary" href="/marketplace/">Learn about Crowns</a></div></section>'+
 '<section class="section earned-planner" aria-labelledby="earned-planner-title"><div><p class="eyebrow">ASTRALITE CALCULATOR</p><h2 id="earned-planner-title">How many keys is your Astralite worth?</h2><p class="muted">Enter an amount to see how many keys it will buy once trading opens. This only does the math on this page. It does not read or change your account.</p></div><div id="earned-planner" hidden><label for="earned-balance">Your Refined Astralite</label><input id="earned-balance" type="number" min="0" max="2147483647" step="1" inputmode="numeric" value="250" aria-describedby="earned-balance-note"><p id="earned-balance-note" class="muted">Enter a whole number, 0 or more.</p><div id="earned-results" aria-live="polite"></div></div><noscript><p>The calculator needs JavaScript. All prices and limits are in the cards above.</p></noscript></section></div>';

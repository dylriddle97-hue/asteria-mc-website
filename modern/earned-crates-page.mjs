import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {crateItems,rewardPicture} from './crate-items.mjs';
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
function labelCap(t){return t.weekly_total_key_cap===null?'No weekly limit on individual keys':t.weekly_total_key_cap+' total keys per UTC week'}
function card(t){
 const bundle=bundleFor(t);
 const note=r=>{const item=crateItems[r.id];return item?[item.enchantments.join(' · '),...item.customEnchantments.map(e=>e.name+': '+e.description),...item.effects].filter(Boolean).map(x=>'<small>'+esc(x)+'</small>').join(''):'';};
 const rows=t.rewards.map(r=>'<li class="earned-reward"><span class="earned-icon">'+rewardPicture(r)+'</span><div><strong>'+esc(r.title)+'</strong>'+note(r)+'</div><span class="earned-odds"><span>'+chance(r)+'%</span><span class="earned-bar earned-weight-'+r.weight+'" aria-hidden="true"></span></span></li>').join('');
 return '<article class="earned-tier earned-'+t.id+'" id="crate-'+t.id+'"><div class="earned-tier-header"><img src="/assets/asteria-'+t.id+'-crate-key.png" width="32" height="32" alt="'+esc(title(t.id))+' key in-game icon" decoding="async"><div><p class="eyebrow">EARNED KEY</p><h3>'+esc(title(t.id))+' crate</h3></div></div><div class="earned-cost"><strong>'+num(t.refined_astralite_price)+'</strong> <span>Refined Astralite / key</span></div><p class="earned-cap">'+esc(labelCap(t))+'</p><p class="earned-odds-heading">One reward per opening</p><ul class="earned-rewards" aria-label="'+esc(title(t.id))+' rewards and chances">'+rows+'</ul>'+(bundle?'<div class="earned-bundle"><strong>Weekly bundle · 3 keys / '+num(bundle.cost)+' Astralite</strong><small>'+bundle.weekly_purchase_cap+' bundle'+(bundle.weekly_purchase_cap===1?'':'s')+' per week'+(bundle.shared_tier_cap?' · counts toward the '+bundle.shared_tier_cap+'-key tier limit':'')+'.</small></div>':'<div class="earned-bundle"><small>Individual key only.</small></div>')+'</article>';
}
export const earnedCrateTeaser='<section class="earned-teaser" aria-label="Earned crate guide"><div><p class="eyebrow">EARNED GAMEPLAY · INSTALLED FOR TESTING</p><h2>Explore the crate vaults.</h2><p>Explore the five installed crate reward tables, enchantments and odds. The opening gate is enabled in game; normal-player testing is pending. Merchant key redemption remains disabled, and Astralite costs are planned.</p></div><a class="button secondary" href="/crates/">Explore earned crates</a></section>';
export const earnedCratesPage='<div class="wrap earned-shell">'+
 '<header class="earned-hero"><div><p class="eyebrow">ASTERIA / THE ASTRALITE VAULTS</p><h1>Earn your next discovery.</h1><p class="lede">Earn Refined Astralite through qualified active Survival play and explore five crate tiers, 65 possible rewards and one outcome per opening. Merchant key redemption remains closed.</p><div class="actions"><a class="button secondary" href="#earned-tiers">Browse the rewards</a><a class="button secondary" href="#earned-how">How it works</a></div></div><div class="earned-hero-seal" aria-hidden="true"><img src="/assets/asteria-astral-crate-key.png" width="32" height="32" alt=""><span>THE EARNED VAULTS</span></div></header>'+
 '<div class="notice earned-notice" role="status"><span class="status">Installed · redemption closed</span><p><strong>Reward catalogue installed.</strong> The opening gate is enabled in game; normal-player testing is pending. Merchant key redemption remains disabled. The planned prices here are in Refined Astralite, not real money. The <a href="/store/">store</a> shows key price information.</p></div>'+
 '<section class="section" id="earned-tiers" aria-labelledby="earned-tiers-title"><div class="earned-section-head"><div><p class="eyebrow">THE FIVE TIERS</p><h2 id="earned-tiers-title">Find your reward</h2><p class="muted">Each crate accepts one matching physical key. Percentages are the chance of each reward, not a guarantee of a particular result.</p></div></div><nav class="earned-tier-nav" aria-label="Jump to a crate">'+catalog.tiers.map(t=>'<a href="#crate-'+t.id+'">'+esc(title(t.id))+'</a>').join('')+'</nav><div class="earned-grid">'+catalog.tiers.map(card).join('')+'</div></section>'+
 '<section class="section earned-planner" aria-labelledby="earned-planner-title"><div><p class="eyebrow">PLAN YOUR REDEMPTION</p><h2 id="earned-planner-title">What can you afford?</h2><p class="muted">Try a hypothetical Refined Astralite balance. This calculator runs only in your browser and never reads or changes your actual account. It assumes no keys have been redeemed this week.</p></div><div id="earned-planner" hidden><label for="earned-balance">Hypothetical balance (Astralite)</label><input id="earned-balance" type="number" min="0" max="2147483647" step="1" inputmode="numeric" value="250" aria-describedby="earned-balance-note"><p id="earned-balance-note" class="muted">Enter a whole non-negative amount up to 2,147,483,647.</p><div id="earned-results" aria-live="polite"></div></div><noscript><p>The optional calculator needs JavaScript. All cost and cap details remain available in the cards above.</p></noscript></section>'+
 '<section class="section" id="earned-how"><p class="eyebrow">PLAYTEST GUIDE</p><h2>How earning keys is planned to work</h2><div class="category-grid earned-steps"><article><span>01</span><h3>Gather</h3><p>Earn 5 account-bound Refined Astralite per 30 qualified active Survival minutes, without a daily earning cap. Stationary and repetitive idle activity do not qualify. Check progress with /astraliteplaytime.</p></article><article><span>02</span><h3>Refine</h3><p>Convert Raw Astralite at the Refiner. The staged design converts one Raw into one Refined Astralite, credited to your protected account.</p></article><article><span>03</span><h3>Redeem</h3><p>When enabled, review a matching key offer in the Astralite Merchant and confirm the exact cost. Weekly limits reset Monday at 00:00 UTC.</p></article><article><span>04</span><h3>Open</h3><p>Use the matching placed crate with a free inventory slot. One matching key is intended to grant one reward; normal-player testing is pending. Crate locations are not announced here.</p></article></div><p class="muted">Astralite and Crowns are separate in-game currencies. Paid key fulfillment has not been verified.</p><div class="actions"><a class="button secondary" href="/discover/">Explore Asteria</a><a class="button secondary" href="/marketplace/">Learn about Crowns</a></div></section></div>';

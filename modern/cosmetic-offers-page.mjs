import fs from 'node:fs';
import {cosmeticOffers} from './cosmetic-policy.mjs';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function validateCosmeticProposal(c){
 const order=['STARLIGHT','CELESTIAL','AURORA','CONSTELLATION'],prices=[299,399,499,899];
 if(c?.status!=='STAGED_NOT_LIVE'||c.checkout_enabled!==false||!Array.isArray(c.real_paynow_product_ids)||c.real_paynow_product_ids.length||c.currency!=='USD'||c.type!=='guaranteed_one_time_cosmetic_entitlement'||c.scope!=='owner_client_only_non_transferable'||c.no_gameplay_power!==true||c.no_random_rewards!==true||c.no_sellable_items!==true||!Array.isArray(c.offers)||c.offers.length!==4)throw Error('Invalid staged cosmetic catalogue');
 for(const [i,o] of c.offers.entries()){
  const p=cosmeticOffers[order[i]];
  if(o.mapping!==order[i]||o.slug!==p.slug||o.title!==p.name||o.description!==p.description||o.price_minor_proposed!==prices[i]||JSON.stringify(o.includes)!==JSON.stringify(p.effects))throw Error('Unverified proposal '+i);
 }
 return c;
}
const proposal=validateCosmeticProposal(JSON.parse(fs.readFileSync(new URL('./cosmetic-offers.json',import.meta.url),'utf8')));
const effects={STARLIGHT:{count:5,radius:.65,color:i=>'#eac67a',height:()=>.08},CELESTIAL:{count:6,radius:.75,color:i=>'#baa0f0',height:i=>.12+i%2*.12},AURORA:{count:6,radius:.7,color:i=>i%2?'#c1a5ef':'#8ee2bd',height:(i,a)=>.18+.10*Math.sin(a)}};
export function renderParticlePattern(name,cx=100,cy=65,scale=75){
 const e=effects[name];if(!e)throw Error('Unknown effect');
 return Array.from({length:e.count},(_,i)=>{const a=2*Math.PI*i/e.count;const x=cx+Math.cos(a)*e.radius*scale,y=cy+Math.sin(a)*e.radius*scale*.42-e.height(i,a)*scale*.6;return '<circle cx="'+x.toFixed(2)+'" cy="'+y.toFixed(2)+'" r="3.0" fill="'+e.color(i)+'"/>';}).join('');
}
function image(offer){
 const bundle=offer.mapping==='CONSTELLATION', patterns=bundle?offer.includes.map((n,i)=>'<g>'+renderParticlePattern(n,42+i*58,66,32)+'</g>').join(''):renderParticlePattern(offer.mapping);
 return '<svg class="cosmetic-art" viewBox="0 0 200 120" role="img" aria-label="'+esc('Illustration of '+offer.title+(bundle?' as three separate particle effects':' particle pattern'))+'"><path d="M0 95 100 35 200 95 100 120Z" fill="#15271f" stroke="#49614b" opacity=".65"/><path d="M0 95 100 55 200 95M40 111 140 71M60 71 160 111" fill="none" stroke="#678064" opacity=".22"/>'+(!bundle?'<g opacity=".8"><path d="M91 28h18v18H91zM85 46h30v28H85zM89 75h9v17h-9zM102 75h9v17h-9z" fill="#7e9082" stroke="#192820"/><path d="M85 46h5v25h-5zM110 46h5v25h-5z" fill="#4d6556"/><path d="M95 33h10v5H95z" fill="#d0caac"/></g>':'')+'<ellipse cx="100" cy="65" rx="79" ry="29" fill="none" stroke="#64765c" stroke-dasharray="2 7" opacity=".5"/>'+patterns+'</svg>';
}
function card(o){
 return '<article class="cosmetic-offer" id="cosmetic-'+esc(o.slug)+'">'+image(o)+'<div class="cosmetic-body"><p class="eyebrow">'+(o.includes.length===3?'THREE GUARANTEED EFFECTS':'GUARANTEED PERSONAL EFFECT')+'</p><h3>'+esc(o.title)+'</h3><p>'+esc(o.description)+'</p><p class="cosmetic-price"><strong>$'+(o.price_minor_proposed/100).toFixed(2)+'</strong> <span>USD proposed · one-time</span></p><span class="cosmetic-pending">Development preview · Not for sale</span></div></article>';
}
export const cosmeticCollection='<section class="cosmetic-collection" aria-labelledby="cosmetic-title" id="cosmetics"><div class="cosmetic-intro"><p class="eyebrow">THE PERSONAL COLLECTION</p><h2 id="cosmetic-title">Leave a little starlight.</h2><p>Decorative particle effects for your own view of Asteria. Choose one effect at a time, or turn it off. No gameplay benefits, currency, random rewards or transferable items.</p></div><p class="notice cosmetic-notice"><strong>Development preview.</strong> Illustrations and proposed prices only. These offers have not been activated in PayNow and cannot be purchased.</p><div class="cosmetic-grid">'+proposal.offers.map(card).join('')+'</div><aside class="cosmetic-guide"><div><h3>Try before purchasing</h3><p>Once the feature is approved and enabled in-game, preview any effect for free using <code>/asteriacosmetics preview starlight</code> (or <code>celestial</code> / <code>aurora</code>). The collection unlocks all three; only one can be equipped at once.</p></div><div><h3>Your choice, your screen</h3><p>Use <code>/asteriacosmetics list</code> to view your effects, <code>/asteriacosmetics equip &lt;effect&gt;</code> to equip an owned effect and <code>/asteriacosmetics off</code> whenever you want a clear view. These commands are staged, not currently live.</p></div></aside></section>';

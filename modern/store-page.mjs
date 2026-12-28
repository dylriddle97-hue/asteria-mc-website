import {catalog} from './earned-crates-page.mjs';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const num=n=>new Intl.NumberFormat('en-US').format(n);
const cap=s=>s[0].toUpperCase()+s.slice(1);
// Names, prices, limits and rewards all come from the checked crate catalogue, the same one /crates/ uses.
function keyCard(t){
 const name=cap(t.id),bundle=catalog.bundle_offers.find(b=>b.id===t.id+'-bundle-3x');
 const option=(count,cost)=>'<li><strong>'+count+'x</strong><small>'+num(cost)+'</small></li>';
 return '<article class="key-card key-'+t.id+'" id="key-'+t.id+'">'+
  '<div class="key-art"><img src="/assets/asteria-'+t.id+'-crate-key.png" width="32" height="32" alt="'+esc(name)+' crate key" decoding="async"></div>'+
  '<h3>'+esc(name)+' Key</h3>'+
  '<p class="key-price"><strong>'+num(t.refined_astralite_price)+'</strong> <span>Refined Astralite</span></p>'+
  '<ul class="key-options" aria-label="Key amounts and cost in Refined Astralite">'+option(1,t.refined_astralite_price)+(bundle?option(bundle.quantity,bundle.cost):'')+'</ul>'+
  '<ul class="key-rewards" aria-label="Rewards and chances">'+t.rewards.map(r=>'<li><span>'+esc(r.title)+'</span><span>'+r.chance_percent+'%</span></li>').join('')+'</ul>'+
  '<p class="key-limit">'+(t.weekly_total_key_cap===null?'No weekly limit on single keys':'Limit '+t.weekly_total_key_cap+' per week')+'</p>'+
  '<a class="button secondary" href="/crates/#crate-'+t.id+'" aria-label="'+esc(name)+' crate details">Crate details</a></article>';
}
export const crateKeys='<section class="key-shop" aria-labelledby="keys-title"><h2 id="keys-title">Crate keys</h2><div class="key-grid">'+catalog.tiers.map(keyCard).join('')+'</div></section>';
// The checkout area stays hidden until store-browser.js finds an offer that can really be bought.
export const storePage=`<div class="wrap store-shell">
<header class="store-title"><h1>Store</h1><p class="store-state"><strong>Not open yet</strong> <span>Keys will cost Refined Astralite, earned in the game.</span></p></header>
${crateKeys}
<div id="store-offers" hidden><div class="store-notice notice" role="status" id="store-status"></div>
<div class="store-layout"><section aria-labelledby="store-products-title"><h2 id="store-products-title">Official offers</h2><div class="store-products" id="store-products"></div></section>
<aside class="store-cart"><p class="eyebrow">YOUR ORDER</p><h2>Your cart</h2><div id="cart-lines" aria-live="polite"><p>Your cart is empty.</p></div><p id="cart-total"></p><form id="store-checkout"><label for="store-player">Minecraft Java username</label><input id="store-player" name="username" autocomplete="off" disabled required minlength="3" maxlength="16" pattern="[A-Za-z0-9_]{3,16}" placeholder="Your exact in-game name"><p class="muted store-small">Check your username carefully. The purchase will be sent to this Minecraft account, not your website account.</p><button class="button primary" type="submit" id="paynow-checkout" disabled>Continue to secure checkout</button></form><p id="checkout-status" role="status" aria-live="polite"></p><p class="store-small">Final taxes, currency and payment details are confirmed by PayNow. A return to this page is not proof of payment or delivery.</p></aside></div></div>
<div class="store-legal"><p>Checkout by PayNow (currently closed). PayNow handles payments as the merchant of record. Its payment policies are linked in the footer; Asteria’s privacy and server rules are separate.</p><nav aria-label="Asteria store support"><a href="/privacy/">Asteria privacy</a><a href="/rules/">Server rules</a><a href="mailto:Asteriaadministrator@gmail.com">Support</a></nav></div></div>`;

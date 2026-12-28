import {catalog} from './earned-crates-page.mjs';
import {previewDialog,previewKey,previewStrip} from './crate-preview.mjs';
import {keyOffers} from './key-policy.mjs';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const cap=s=>s[0].toUpperCase()+s.slice(1);
const usd=n=>'$'+(n/100).toFixed(2);
// Rewards come from the checked crate catalogue, the same one /crates/ uses. Prices and packs come from key-policy.mjs.
function keyCard(t){
 const name=cap(t.id),packs=keyOffers.filter(o=>o.tier===t.id),single=packs[0];
 const pack=o=>'<button type="button" class="key-pack" data-tier="'+o.tier+'" data-count="'+o.count+'" aria-pressed="'+(o===single)+'" disabled><strong>'+o.count+'x</strong><small>'+usd(o.price_minor)+'</small></button>';
 return '<article class="key-card key-'+t.id+'" id="key-'+t.id+'">'+
  previewKey(t)+
  '<h3>'+esc(name)+' Key</h3>'+
  '<p class="key-price"><strong id="key-price-'+t.id+'">'+usd(single.price_minor)+'</strong> <span id="key-each-'+t.id+'">for 1 key</span></p>'+
  previewStrip(t)+
  '<div class="key-options" role="group" aria-label="'+esc(name)+' key pack size">'+packs.map(pack).join('')+'</div>'+
  '<button type="button" class="button primary key-buy" id="key-buy-'+t.id+'" disabled>Not open yet</button>'+
  '<p class="key-limit">Each key opens the '+esc(name)+' crate once, for one random reward.</p></article>';
}
export const crateKeys='<section class="key-shop" aria-labelledby="keys-title"><h2 id="keys-title">Crate keys</h2><div class="key-grid">'+catalog.tiers.map(keyCard).join('')+'</div></section>';
// The buy buttons stay off and the cart stays hidden until store-browser.js finds something that can really be bought.
export const storePage=`<div class="wrap store-shell">
<header class="store-title"><h1>Store</h1><p class="store-state" id="store-state"><strong>Not open yet</strong> <span>You can look at the keys and prices. Buying is not open.</span></p></header>
${crateKeys}
<p>The reward previews show the installed in-game crate catalogue, including enchantments and odds. Merchant key redemption is still closed. Normal-player crate openings and paid key fulfillment have not yet been verified. Displayed prices are not confirmation of checkout availability.</p>
${catalog.tiers.map(previewDialog).join('')}
<div id="store-offers" hidden><div class="store-notice notice" role="status" id="store-status"></div>
<div class="store-layout"><section id="store-extras" aria-labelledby="store-products-title" hidden><h2 id="store-products-title">Official offers</h2><div class="store-products" id="store-products"></div></section>
<aside class="store-cart"><p class="eyebrow">YOUR ORDER</p><h2>Your cart</h2><div id="cart-lines" aria-live="polite"><p>Your cart is empty.</p></div><p id="cart-total"></p><form id="store-checkout"><label for="store-player">Minecraft Java username</label><input id="store-player" name="username" autocomplete="off" disabled required minlength="3" maxlength="16" pattern="[A-Za-z0-9_]{3,16}" placeholder="Your exact in-game name"><p class="muted store-small">Check your username carefully. The purchase will be sent to this Minecraft account, not your website account.</p><button class="button primary" type="submit" id="paynow-checkout" disabled>Continue to secure checkout</button></form><p id="checkout-status" role="status" aria-live="polite"></p><p class="store-small">Final taxes, currency and payment details are confirmed by PayNow. A return to this page is not proof of payment or delivery.</p></aside></div></div>
<div class="store-legal"><p>PayNow handles payments as the merchant of record. Its payment policies are linked in the footer; Asteria’s privacy and server rules are separate. Learn about the <a href="/crates/">planned Refined Astralite key redemption system</a>. Redemption is not open.</p><nav aria-label="Asteria store support"><a href="/privacy/">Asteria privacy</a><a href="/rules/">Server rules</a><a href="mailto:Asteriaadministrator@gmail.com">Support</a></nav></div></div>`;

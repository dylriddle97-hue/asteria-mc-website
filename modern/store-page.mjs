import {catalog} from './earned-crates-page.mjs';
import {previewDialog,previewKey,previewStrip} from './crate-preview.mjs';
import {cardPackOffers,keyOffers} from './key-policy.mjs';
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
// The same odds the server draws with: every card but the last, then the last card.
const cardOdds=[['Common',24,'55%','0%'],['Uncommon',16,'28%','62%'],['Rare',10,'12%','26%'],['Epic',6,'4%','9%'],['Mythic',4,'1%','3%']];
const cardButton=(o,i)=>'<button type="button" class="key-pack" data-tier="'+o.tier+'" data-count="'+o.count+'" aria-pressed="'+(i===0)+'" disabled><strong>'+o.count+' cards</strong><small>'+usd(o.price_minor)+'</small></button>';
export const cardPacks='<section class="key-shop" aria-labelledby="cards-title"><h2 id="cards-title">Collectible card packs</h2><article class="key-card card-pack" id="key-cards">'+
 '<img class="card-pack-art" src="/assets/asteria-card-pack.webp" width="460" height="770" alt="Sealed Origins card pack" decoding="async">'+
 '<div class="card-pack-info"><h3>Origins Card Pack</h3><p>Random cards from Set I: Origins, a set of 60. The last card in every pack is Uncommon or better. Rare, Epic and Mythic cards give an effect while you carry them.</p>'+
 '<table class="card-odds"><caption>Chance per card</caption><thead><tr><th scope="col">Rarity</th><th scope="col">In the set</th><th scope="col">First cards</th><th scope="col">Last card</th></tr></thead><tbody>'+
 cardOdds.map(([name,size,normal,last])=>'<tr class="rarity-'+name.toLowerCase()+'"><th scope="row">'+name+'</th><td>'+size+'</td><td>'+normal+'</td><td>'+last+'</td></tr>').join('')+'</tbody></table></div>'+
 '<div class="card-pack-buy"><p class="key-price"><strong id="key-price-cards">'+usd(cardPackOffers[0].price_minor)+'</strong> <span id="key-each-cards">for '+cardPackOffers[0].count+' cards</span></p>'+
 '<div class="key-options" role="group" aria-label="Card pack size">'+cardPackOffers.map(cardButton).join('')+'</div>'+
 '<button type="button" class="button primary key-buy" id="key-buy-cards" disabled>Not open yet</button>'+
 '<p class="key-limit">Cards are random, so you can get duplicates. Right-click the pack in the game to open it.</p></div></article></section>';
// Part of the page, not of the shared header. It keeps its place but stays invisible until something can be bought.
const cartButton='<button type="button" class="cart-button" id="cart-button" aria-haspopup="dialog" aria-label="Your cart is empty"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M2.5 3.5h2.7l2.6 11.4h10.4l2.3-8.2H6"/><circle cx="9" cy="19.5" r="1.4"/><circle cx="17" cy="19.5" r="1.4"/></svg><span id="cart-button-total">$0.00</span><span class="cart-button-count" id="cart-button-count" hidden></span></button>';
// The buy buttons stay off and the cart stays out of sight until store-browser.js finds something that can really be bought.
export const storePage=`<div class="wrap store-shell">
${cartButton}
<header class="store-title"><h1>Asteria Store</h1><p class="store-thanks">Your purchases help fund the hosting and upkeep of the Asteria server. We sincerely appreciate every contribution.</p><p class="store-state" id="store-state"><strong>Not open yet</strong> <span>You can look at the offers and prices. Buying starts soon.</span></p><p class="notice store-return" id="store-return" role="status" hidden></p></header>
<p class="sr" id="cart-said" role="status"></p>
${crateKeys}
${cardPacks}
${catalog.tiers.map(previewDialog).join('')}
<div id="store-offers" hidden><div class="store-notice notice" role="status" id="store-status"></div>
<section id="store-extras" aria-labelledby="store-products-title" hidden><h2 id="store-products-title">Official offers</h2><div class="store-products" id="store-products"></div></section></div>
<dialog class="store-cart" id="store-cart" aria-labelledby="store-cart-title"><div class="store-cart-head"><h2 id="store-cart-title">Your cart</h2><button type="button" class="crate-close" id="cart-close" aria-label="Close cart">×</button></div><div id="cart-lines"><p>Your cart is empty.</p></div><p id="cart-total"></p><p id="checkout-status" role="status" aria-live="polite"></p><form id="store-checkout"><label for="store-player">Minecraft Java username</label><input id="store-player" name="username" autocomplete="off" disabled required minlength="3" maxlength="16" pattern="[A-Za-z0-9_]{3,16}" placeholder="Your exact in-game name"><p class="store-small">Check your username carefully. The purchase will be sent to this Minecraft account, not your website account.</p><button class="button primary" type="submit" id="paynow-checkout" disabled>Continue to secure checkout</button></form><p class="store-small">One of each pack per order. Final taxes, currency and payment details are confirmed by PayNow. A return to this page is not proof of payment or delivery.</p></dialog>
<div class="store-legal"><p>PayNow handles payments as the merchant of record. Its payment policies are linked in the footer; Asteria’s privacy and server rules are separate. You can also earn keys in the game with <a href="/crates/">Refined Astralite</a>.</p><nav aria-label="Asteria store support"><a href="/privacy/">Asteria privacy</a><a href="/rules/">Server rules</a><a href="mailto:Asteriaadministrator@gmail.com">Support</a></nav></div></div>`;

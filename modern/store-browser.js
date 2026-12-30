const by=id=>document.getElementById(id);
const status=by('store-status'),grid=by('store-products'),offers=by('store-offers'),cart=by('cart-lines'),total=by('cart-total'),form=by('store-checkout'),checkout=by('paynow-checkout'),feedback=by('checkout-status'),panel=by('store-cart'),cartButton=by('cart-button'),said=by('cart-said');
// The message shows in the cart window. While that is closed, a hidden status line reads it out.
const say=text=>{feedback.textContent=text;said.textContent=panel.open?'':text;};
const openCart=()=>{if(panel.showModal&&!panel.open)panel.showModal();};
// A visitor coming back from PayNow must see the message even when nothing is for sale.
const returned=new URLSearchParams(location.search).get('checkout');
const items=new Map(),selected=new Map();
// Public browser defense in depth. The Worker remains authoritative for SKU IDs
// and actual checkout. A review/setup/error response never activates a cart.
const offerEffects=new Map([
 ['Starlight Steps',['STARLIGHT']],['Celestial Orbit',['CELESTIAL']],
 ['Aurora Wisp',['AURORA']],['Constellation Collection',['STARLIGHT','CELESTIAL','AURORA']]
]);
const goodId=id=>typeof id==='string'&&/^\d{10,25}$/.test(id);
const exactEffects=p=>{const expected=offerEffects.get(p.name);return !!expected&&Array.isArray(p.cosmetic_effects)&&p.cosmetic_effects.length===expected.length&&new Set(p.cosmetic_effects).size===expected.length&&expected.every(e=>p.cosmetic_effects.includes(e));};
const crateSizes=[1,5,10],packSizes=new Map([['common',crateSizes],['starlight',crateSizes],['celestial',crateSizes],['astral',crateSizes],['seasonal',crateSizes],['cards',[3,5]]]),keyTiers=[...packSizes.keys()];
const contents=k=>k.tier==='cards'?k.count+' cards':k.count===1?'1 key':k.count+' keys';
const isKey=p=>!!p.key&&!!packSizes.get(p.key.tier)?.includes(p.key.count);
const canAdd=p=>p.available===true&&p.currency==='usd'&&Number.isSafeInteger(p.price_minor)&&p.price_minor>0&&p.maxQuantity===1&&(p.key?isKey(p):exactEffects(p));
function reviewedCatalog(d){
 if(!d||!['available','review','setup','unavailable'].includes(d.state)||!Array.isArray(d.products)||d.products.length>24)throw Error('Invalid catalogue');
 const result=[],ids=new Set(),names=new Set();
 // Validate all rows before rendering anything: no partly-enabled cart if
 // a later row is malformed or repeats an ID or a guaranteed entitlement.
 for(const raw of d.products){
  if(!raw||!goodId(raw.id)||ids.has(raw.id)||typeof raw.name!=='string'||raw.name.length>140||typeof raw.currency!=='string'||!(/^[a-z]{3}$/).test(raw.currency)||!Number.isSafeInteger(raw.price_minor)||raw.price_minor<0)throw Error('Invalid catalogue');
  ids.add(raw.id);
  if(!isKey(raw)&&(raw.key||!offerEffects.has(raw.name)))continue;
  if(names.has(raw.name))throw Error('Ambiguous catalogue');names.add(raw.name);
  result.push({...raw,description:typeof raw.description==='string'?raw.description.slice(0,1400):'',available:d.state==='available'&&canAdd(raw)});
 }
 return result;
}
const conflicts=p=>[...selected.keys()].some(id=>id!==p.id&&items.get(id)?.cosmetic_effects?.some(x=>p.cosmetic_effects?.includes(x)));
const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text)n.textContent=text;if(cls)n.className=cls;return n;};
const currency=(amount,code)=>{try{const formatter=new Intl.NumberFormat(undefined,{style:'currency',currency:code.toUpperCase()});return formatter.format(amount/10**formatter.resolvedOptions().maximumFractionDigits);}catch{return 'Price unavailable';}};
let busy=false;
function showCart(){
 cart.replaceChildren();const sums=new Map();
 for(const [id,q] of selected){
  const p=items.get(id),line=el('div',null,'store-cart-line');
  line.append(el('strong',p.name),el('span',currency(p.price_minor*q,p.currency)));
  const controls=el('div',null,'store-quantity');
  const remove=el('button','Remove','button secondary');remove.type='button';remove.disabled=busy;remove.setAttribute('aria-label','Remove '+p.name);remove.onclick=()=>{if(busy)return;selected.delete(id);say(p.name+' removed from cart.');showCart();by('cart-close').focus?.();};controls.append(el('span',p.key?contents(p.key):'One permanent entitlement'),remove);
  line.append(controls);
  if(p.key){const picture=el('img',null,'store-cart-key');const cards=p.key.tier==='cards';picture.src=cards?'/assets/asteria-card-pack.webp':'/assets/asteria-'+p.key.tier+'-crate-key.png';picture.alt='';picture.width=cards?19:32;picture.height=32;line.append(picture);}
  cart.append(line);sums.set(p.currency,(sums.get(p.currency)||0)+p.price_minor*q);
 }
 if(!selected.size)cart.append(el('p','Your cart is empty.'));
 total.textContent=[...sums.entries()].map(([code,n])=>'Subtotal: '+currency(n,code)).join(' · ');
 const amount=[...sums.entries()].map(([code,n])=>currency(n,code)).join(' + ')||'$0.00',count=by('cart-button-count');
 by('cart-button-total').textContent=amount;count.textContent=String(selected.size);count.hidden=!selected.size;
 cartButton.setAttribute('aria-label',selected.size?'Open cart: '+selected.size+(selected.size===1?' item, ':' items, ')+amount:'Your cart is empty');
 form.hidden=!selected.size;showKeys();
 checkout.disabled=busy||!selected.size;by('store-player').disabled=busy||!selected.size;
}
function addCard(p){
 const card=el('article',null,'store-product');
 const picture=el('div',null,'store-product-image'),img=el('img');img.src=p.image||'/assets/sprites/ui-vault_chest.png';img.alt='';img.loading='lazy';img.referrerPolicy='no-referrer';img.onerror=()=>{img.onerror=null;img.src='/assets/sprites/ui-vault_chest.png';};picture.append(img);
 const body=el('div',null,'store-product-body');body.append(el('div',canAdd(p)?'Available':'Not yet available','status'),el('h3',p.name),el('p',p.description));
 const bottom=el('div',null,'store-product-bottom');bottom.append(el('strong',currency(p.price_minor,p.currency),'store-price'));
 const btn=el('button',canAdd(p)?'Add to cart':'Coming soon','button primary');btn.type='button';btn.disabled=!canAdd(p);btn.onclick=()=>add(p);bottom.append(btn);body.append(bottom);card.append(picture,body);grid.append(card);
}
// The key cards are already on the page. This fills in live prices and turns on what can be bought.
const chosen=new Map(keyTiers.map(t=>[t,packSizes.get(t)[0]]));
const keyPack=(tier,count)=>[...items.values()].find(p=>p.key?.tier===tier&&p.key.count===count);
const packButtons=()=>[...document.querySelectorAll('.key-pack')];
function add(p){
 if(busy||!canAdd(p))return;
 if(conflicts(p)){say('This offer overlaps with another cosmetic in your cart. Remove the overlapping offer first.');openCart();return;}
 if(selected.has(p.id)){say(p.name+' is already in your cart.');openCart();return;}
 selected.set(p.id,1);say(p.name+' added to cart.');showCart();
}
function showKeys(){
 for(const button of packButtons()){
  const {tier,count}=button.dataset,p=keyPack(tier,Number(count)),live=!!p&&canAdd(p);
  button.disabled=!live;button.setAttribute('aria-pressed',String(chosen.get(tier)===Number(count)));
  if(live)button.querySelector('small').textContent=currency(p.price_minor,p.currency);
 }
 for(const tier of keyTiers){
  const buy=by('key-buy-'+tier),count=chosen.get(tier),p=keyPack(tier,count),live=!!p&&canAdd(p);
  buy.disabled=!live;buy.textContent=!live?'Not open yet':selected.has(p.id)?'View cart':'Add to cart';
  if(live){by('key-price-'+tier).textContent=currency(p.price_minor,p.currency);by('key-each-'+tier).textContent='for '+contents({tier,count});}
 }
}
for(const button of packButtons())button.addEventListener('click',()=>{chosen.set(button.dataset.tier,Number(button.dataset.count));showKeys();});
for(const tier of keyTiers)by('key-buy-'+tier).addEventListener('click',()=>{const p=keyPack(tier,chosen.get(tier));if(p)add(p);});
cartButton.addEventListener('click',()=>{feedback.textContent='';openCart();});
by('cart-close').addEventListener('click',()=>panel.close());
// The panel's own padding belongs to it, so only a click outside its box closes it.
panel.addEventListener('click',e=>{if(e.target!==panel)return;const box=panel.getBoundingClientRect();if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)panel.close();});
// Reward previews: a key picture or its row of items opens that crate's window.
for(const link of document.querySelectorAll('[data-preview]')){
 const dialog=by('crate-preview-'+link.dataset.preview);
 if(!dialog?.showModal)continue;
 if(link.classList.contains('crate-strip')){link.setAttribute('role','button');link.setAttribute('aria-haspopup','dialog');}
 link.addEventListener('click',e=>{if(e.ctrlKey||e.metaKey||e.shiftKey)return;e.preventDefault();dialog.showModal();});
 link.addEventListener('keydown',e=>{if(e.key===' '){e.preventDefault();dialog.showModal();}});
}
for(const dialog of document.querySelectorAll('.crate-preview')){
 const slots=[...dialog.querySelectorAll('.crate-slot')];
 const show=slot=>{for(const s of slots){const on=s===slot;s.setAttribute('aria-pressed',String(on));by(s.dataset.item).hidden=!on;}};
 for(const slot of slots){slot.addEventListener('click',()=>show(slot));slot.addEventListener('focus',()=>show(slot));slot.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')show(slot);});}
 dialog.querySelector('.crate-close').addEventListener('click',()=>dialog.close());
 // The dialog has no padding of its own, so a click on it directly is a click beside the window.
 dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});
}
function showProducts(products){
 grid.replaceChildren();items.clear();selected.clear();showCart();
 for(const p of products){items.set(p.id,p);if(!p.key)addCard(p);}
 // Start each card on the smallest pack that is for sale.
 for(const tier of keyTiers)chosen.set(tier,packSizes.get(tier).find(n=>{const p=keyPack(tier,n);return p&&canAdd(p);})??packSizes.get(tier)[0]);
 showKeys();by('store-extras').hidden=!products.some(p=>!p.key);
 const open=products.some(p=>p.key&&canAdd(p));by('store-state').hidden=open;
}
async function load(){try{
 const r=await fetch('/api/store/catalog',{cache:'no-store',redirect:'error',signal:AbortSignal.timeout(14000)});if(!r.ok)throw Error();
 const products=reviewedCatalog(await r.json()),ready=products.some(canAdd);
 status.textContent=ready?'':'Checkout is not open.';status.hidden=ready;
 showProducts(products);offers.hidden=!ready;cartButton.setAttribute('data-ready',String(ready));
 }catch{status.textContent='The store is temporarily unavailable. No payment can be taken here.';status.hidden=false;showProducts([]);offers.hidden=true;cartButton.setAttribute('data-ready','false');}
}
form.addEventListener('submit',async e=>{
 e.preventDefault();if(busy||!selected.size||!form.reportValidity())return;busy=true;showCart();feedback.textContent='Connecting to PayNow…';
 try{
  // Include the actual displayed price only as a confirmation check. The
  // server and provider remain authoritative; this does not set a sale price.
  const lines=[...selected].map(([id,quantity])=>({id,quantity,price_minor:items.get(id).price_minor,currency:items.get(id).currency}));
  const r=await fetch('/api/store/checkout',{method:'POST',cache:'no-store',redirect:'error',signal:AbortSignal.timeout(55000),headers:{'Content-Type':'application/json'},body:JSON.stringify({username:by('store-player').value.trim(),lines})}),d=await r.json();
  if(r.status===409&&d.code==='catalog_changed'){
   await load();feedback.textContent='Price or availability changed. Review the refreshed catalogue and select your items again.';return;
  }
  if(!r.ok)throw Error(d.error||'Checkout unavailable.');
  const u=new URL(d.url);if(u.protocol!=='https:'||u.username||u.password||u.port||!['checkout.paynow.gg','checkout.paynow.store','paynow.gg'].includes(u.hostname))throw Error('Checkout unavailable.');
  location.assign(u.href);
 }catch(e){feedback.textContent=e?.name==='TimeoutError'?'Unable to confirm checkout. Check any existing PayNow receipt before trying again.':e.message||'Checkout unavailable.';}
 finally{busy=false;showCart();}
});
if(returned==='returned'||returned==='cancelled'){const note=by('store-return');note.textContent=returned==='returned'?'You returned from checkout. Check your PayNow receipt and in-game delivery.':'You returned without completing checkout.';note.hidden=false;}
showCart();
load();

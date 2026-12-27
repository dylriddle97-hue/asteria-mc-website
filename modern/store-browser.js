const by=id=>document.getElementById(id);
const status=by('store-status'),grid=by('store-products'),empty=by('store-empty'),cart=by('cart-lines'),total=by('cart-total'),form=by('store-checkout'),checkout=by('paynow-checkout'),feedback=by('checkout-status');
const items=new Map(),selected=new Map();
// Public browser defense in depth. The Worker remains authoritative for SKU IDs
// and actual checkout. A review/setup/error response never activates a cart.
const offerEffects=new Map([
 ['Starlight Steps',['STARLIGHT']],['Celestial Orbit',['CELESTIAL']],
 ['Aurora Wisp',['AURORA']],['Constellation Collection',['STARLIGHT','CELESTIAL','AURORA']]
]);
const goodId=id=>typeof id==='string'&&/^\d{10,25}$/.test(id);
const exactEffects=p=>{const expected=offerEffects.get(p.name);return !!expected&&Array.isArray(p.cosmetic_effects)&&p.cosmetic_effects.length===expected.length&&new Set(p.cosmetic_effects).size===expected.length&&expected.every(e=>p.cosmetic_effects.includes(e));};
const canAdd=p=>!commonBundles.some(x=>x.id===p.id)&&p.available===true&&p.currency==='usd'&&Number.isSafeInteger(p.price_minor)&&p.price_minor>0&&p.maxQuantity===1&&exactEffects(p);
function reviewedCatalog(d){
 if(!d||!['available','review','setup','unavailable'].includes(d.state)||!Array.isArray(d.products)||d.products.length>8)throw Error('Invalid catalogue');
 const result=[],ids=new Set(),offers=new Set();
 // Validate all rows before rendering anything: no partly-enabled cart if
 // a later row is malformed or repeats an ID or a guaranteed entitlement.
 for(const raw of d.products){
  if(!raw||!goodId(raw.id)||ids.has(raw.id)||typeof raw.name!=='string'||raw.name.length>140||typeof raw.currency!=='string'||!(/^[a-z]{3}$/).test(raw.currency)||!Number.isSafeInteger(raw.price_minor)||raw.price_minor<0)throw Error('Invalid catalogue');
  ids.add(raw.id);
  const legacy=commonBundles.some(x=>x.id===raw.id);
  if(!legacy&&!offerEffects.has(raw.name))continue;
  if(!legacy){if(offers.has(raw.name))throw Error('Ambiguous catalogue');offers.add(raw.name);}
  result.push({...raw,description:typeof raw.description==='string'?raw.description.slice(0,1400):'',available:!legacy&&d.state==='available'&&canAdd(raw)});
 }
 return result;
}
const conflicts=p=>[...selected.keys()].some(id=>id!==p.id&&items.get(id)?.cosmetic_effects?.some(x=>p.cosmetic_effects.includes(x)));
// Exact Common Key sprite from the live Nexo R16 pack (SHA1 f96ced71fb048bb9cdee7d5fe10981ec03188f6e).
const commonKeyImage='/assets/asteria-common-crate-key.png';
// Owner's four manually verified PayNow product IDs; fallback rows cannot enter a cart.
const commonBundles=[{count:1,id:'639572006399909888',price:199},{count:5,id:'639572301653741568',price:949},{count:10,id:'639572418024701952',price:1799},{count:20,id:'639572516926394368',price:3399}];
const cratePreviews=commonBundles.map(({count,price})=>({id:'preview-'+count,count,name:'Common Crate Key'+(count===1?'':' ×'+count),description:'Planned '+count+'-key bundle. Reward design and delivery are being finalized. Not available for purchase.',currency:'usd',price_minor:price,image:commonKeyImage,available:false,preview:true}));
const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text)n.textContent=text;if(cls)n.className=cls;return n;};
const currency=(amount,code)=>{try{const formatter=new Intl.NumberFormat(undefined,{style:'currency',currency:code.toUpperCase()});return formatter.format(amount/10**formatter.resolvedOptions().maximumFractionDigits);}catch{return 'Price unavailable';}};
let busy=false;
function showCart(){
 cart.replaceChildren();const sums=new Map();
 for(const [id,q] of selected){
  const p=items.get(id),line=el('div',null,'store-cart-line');
  line.append(el('strong',p.name),el('span',currency(p.price_minor*q,p.currency)));
  const controls=el('div',null,'store-quantity');
  const remove=el('button','Remove','button secondary');remove.type='button';remove.disabled=busy;remove.setAttribute('aria-label','Remove '+p.name);remove.onclick=()=>{if(busy)return;selected.delete(id);showCart();};controls.append(el('span','One permanent entitlement'),remove);
  line.append(controls);cart.append(line);sums.set(p.currency,(sums.get(p.currency)||0)+p.price_minor*q);
 }
 if(!selected.size)cart.append(el('p','Your cart is empty.'));
 total.textContent=[...sums.entries()].map(([code,n])=>'Subtotal: '+currency(n,code)).join(' · ');
 checkout.disabled=busy||!selected.size;by('store-player').disabled=busy||!selected.size;
}
function addCard(p){
 const card=el('article',null,'store-product');
 const picture=el('div',null,'store-product-image'),img=el('img');img.src=p.image||'/assets/sprites/ui-vault_chest.png';img.alt='';img.loading='lazy';img.referrerPolicy='no-referrer';img.onerror=()=>{img.onerror=null;img.src='/assets/sprites/ui-vault_chest.png';};picture.append(img);
 const body=el('div',null,'store-product-body');body.append(el('div',canAdd(p)?'Available':p.preview?'Preview only':'Not yet available','status'),el('h3',p.name),el('p',p.description));
 const bottom=el('div',null,'store-product-bottom');bottom.append(el('strong',(p.preview?'Planned price: ':'')+currency(p.price_minor,p.currency),'store-price'));
 const btn=el('button',canAdd(p)?'Add to cart':'Coming soon','button primary');btn.type='button';btn.disabled=!canAdd(p);btn.onclick=()=>{if(busy||!canAdd(p))return;if(conflicts(p)){feedback.textContent='This offer overlaps with another cosmetic in your cart. Remove the overlapping offer first.';return;}if(selected.has(p.id)){feedback.textContent='This permanent cosmetic is already in your cart.';return;}selected.set(p.id,1);feedback.textContent=p.name+' added to cart.';showCart();};bottom.append(btn);body.append(bottom);card.append(picture,body);grid.append(card);
}
// Consolidate exact provider bundle IDs into one product card. A quantity choice is a SKU, not a client-side multiplier.
function addCommonCard(bundles){
 const card=el('article',null,'store-product crate-product');
 const picture=el('div',null,'crate-key-image'),img=el('img');img.src=commonKeyImage;img.alt='Asteria Common Crate Key, authentic in-game item';img.width=32;img.height=32;picture.append(img);
 const body=el('div',null,'crate-product-body');const availability=el('div',null,'status');const name=el('h3','Common Crate Key');const price=el('strong',null,'crate-price');const original=el('s',null,'crate-original');const priceRow=el('div',null,'crate-price-row');priceRow.append(price,original);const info=el('p',null,'crate-detail');
 const selector=el('div',null,'crate-bundle-choices');selector.setAttribute('role','group');selector.setAttribute('aria-label','Choose a crate key bundle');
 const buy=el('button',null,'button primary crate-buy');buy.type='button';const options=[];const base=bundles.find(x=>x.count===1);
 let current=bundles[0];
 function choose(p){current=p;availability.textContent='Preview only · Not for sale';price.textContent=currency(p.price_minor,p.currency);let compare=base&&base.currency===p.currency?base.price_minor*p.count:0;original.hidden=!(p.count>1&&compare>p.price_minor);original.textContent=original.hidden?'':currency(compare,p.currency);info.textContent='Previous planned price · Not for real-money purchase. Explore earned crates instead.';buy.textContent='Not available for purchase';buy.disabled=true;options.forEach(([item,b])=>{b.setAttribute('aria-pressed',String(item.id===p.id));});}
 for(const p of bundles){const button=el('button',null,'crate-bundle');button.type='button';button.setAttribute('aria-label',p.count+' keys, '+currency(p.price_minor,p.currency));button.append(el('strong',p.count+'x'),el('small',currency(Math.round(p.price_minor/p.count),p.currency)+'/key'));button.onclick=()=>choose(p);options.push([p,button]);selector.append(button);}
 buy.onclick=()=>{feedback.textContent='Earned crate keys are not available for real-money purchase.';};
 const earnedLink=el("a","Explore earned crates","button secondary");earnedLink.href="/crates/";body.append(availability,name,priceRow,selector,info,buy,earnedLink);card.append(picture,body);grid.append(card);choose(current);
}
function showProducts(products){grid.replaceChildren();items.clear();selected.clear();showCart();const exact=new Map(commonBundles.map(x=>[x.id,x.count]));const common=[];for(const p of products){items.set(p.id,p);if(exact.has(p.id))common.push({...p,available:false,count:exact.get(p.id)});else addCard(p);}if(common.length)addCommonCard(common.sort((a,b)=>a.count-b.count));if(!items.size)addCommonCard(cratePreviews);}
async function load(){try{
 const r=await fetch('/api/store/catalog',{cache:'no-store',redirect:'error',signal:AbortSignal.timeout(14000)});if(!r.ok)throw Error();
 const d=await r.json(),products=reviewedCatalog(d),ready=products.some(canAdd);
 by('store-products-title').textContent=ready?'Verified cosmetic offers':'Catalogue preview';
 status.textContent=ready?'Browse verified personal cosmetic offers. One unit per offer; overlapping collections cannot be combined.':d.state==='review'?'Preview catalogue. Checkout is closed pending store review and delivery verification.':'The store is being prepared. Checkout is not open.';
 showProducts(products);if(!items.size)status.textContent=d.state==='setup'?'The catalogue is not connected on this version. Cosmetic proposals above are not active offers. Checkout is closed.':'The live catalogue has no available products. Cosmetic proposals above are not active offers. Checkout is closed.';
 empty.hidden=true;
 }catch{by('store-products-title').textContent='Catalogue preview';status.textContent='The live catalogue is temporarily unavailable. Cosmetic proposals above are not active offers. No payment can be taken here.';showProducts([]);empty.hidden=true;}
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
const returned=new URLSearchParams(location.search).get('checkout');if(returned==='returned')feedback.textContent='You returned from checkout. Check your PayNow receipt and in-game delivery.';else if(returned==='cancelled')feedback.textContent='You returned without completing checkout.';
showCart();
load();

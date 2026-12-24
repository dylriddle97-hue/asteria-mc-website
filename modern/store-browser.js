const by=id=>document.getElementById(id);
const status=by('store-status'),grid=by('store-products'),empty=by('store-empty'),cart=by('cart-lines'),total=by('cart-total'),form=by('store-checkout'),checkout=by('paynow-checkout'),feedback=by('checkout-status');
const items=new Map(),selected=new Map();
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
  for(const [label,delta] of [['−',-1],['+',1]]){const button=el('button',label,'button secondary');button.type='button';button.setAttribute('aria-label',(delta<0?'Remove one ':'Add one ')+p.name);button.disabled=delta>0&&q>=20;button.onclick=()=>{if(q+delta===0)selected.delete(id);else selected.set(id,q+delta);showCart();};controls.append(button);if(delta<0)controls.append(el('span',String(q)));}
  line.append(controls);cart.append(line);sums.set(p.currency,(sums.get(p.currency)||0)+p.price_minor*q);
 }
 if(!selected.size)cart.append(el('p','Your cart is empty.'));
 total.textContent=[...sums.entries()].map(([code,n])=>'Subtotal: '+currency(n,code)).join(' · ');
 checkout.disabled=busy||!selected.size;
}
function addCard(p){
 const card=el('article',null,'store-product');
 const picture=el('div',null,'store-product-image'),img=el('img');img.src=p.image||'/assets/sprites/ui-vault_chest.png';img.alt='';img.loading='lazy';img.referrerPolicy='no-referrer';img.onerror=()=>{img.onerror=null;img.src='/assets/sprites/ui-vault_chest.png';};picture.append(img);
 const body=el('div',null,'store-product-body');body.append(el('div',p.available?'Available':p.preview?'Preview only':'Not yet available','status'),el('h3',p.name),el('p',p.description));
 const bottom=el('div',null,'store-product-bottom');bottom.append(el('strong',(p.preview?'Planned price: ':'')+currency(p.price_minor,p.currency),'store-price'));
 const btn=el('button',p.available?'Add to cart':'Coming soon','button primary');btn.type='button';btn.disabled=!p.available;btn.onclick=()=>{if(!p.available)return;if(!selected.has(p.id)&&selected.size>=12){feedback.textContent='Your cart can contain up to 12 different products.';return;}selected.set(p.id,Math.min((selected.get(p.id)||0)+1,20));feedback.textContent=p.name+' added to cart.';showCart();};bottom.append(btn);body.append(bottom);card.append(picture,body);grid.append(card);
}
// Consolidate exact provider bundle IDs into one product card. A quantity choice is a SKU, not a client-side multiplier.
function addCommonCard(bundles){
 const card=el('article',null,'store-product crate-product');
 const picture=el('div',null,'crate-key-image'),img=el('img');img.src=commonKeyImage;img.alt='Asteria Common Crate Key, authentic in-game item';img.width=32;img.height=32;picture.append(img);
 const body=el('div',null,'crate-product-body');const availability=el('div',null,'status');const name=el('h3','Common Crate Key');const price=el('strong',null,'crate-price');const original=el('s',null,'crate-original');const priceRow=el('div',null,'crate-price-row');priceRow.append(price,original);const info=el('p',null,'crate-detail');
 const selector=el('div',null,'crate-bundle-choices');selector.setAttribute('role','group');selector.setAttribute('aria-label','Choose a crate key bundle');
 const buy=el('button',null,'button primary crate-buy');buy.type='button';const options=[];const base=bundles.find(x=>x.count===1);
 let current=bundles[0];
 function choose(p){current=p;availability.textContent=p.available?'Available':p.preview?'Preview only':'Not yet available';price.textContent=currency(p.price_minor,p.currency);let compare=base&&base.currency===p.currency?base.price_minor*p.count:0;original.hidden=!(p.count>1&&compare>p.price_minor);original.textContent=original.hidden?'':currency(compare,p.currency);info.textContent=p.preview?'Planned price · Checkout coming soon':p.description||'Delivered to your Minecraft account.';buy.textContent=p.available?'Add to cart':'Coming soon';buy.disabled=!p.available;options.forEach(([item,b])=>{b.setAttribute('aria-pressed',String(item.id===p.id));});}
 for(const p of bundles){const button=el('button',null,'crate-bundle');button.type='button';button.setAttribute('aria-label',p.count+' keys, '+currency(p.price_minor,p.currency));button.append(el('strong',p.count+'x'),el('small',currency(Math.round(p.price_minor/p.count),p.currency)+'/key'));button.onclick=()=>choose(p);options.push([p,button]);selector.append(button);}
 buy.onclick=()=>{const p=current;if(!p.available||!items.has(p.id))return;if(!selected.has(p.id)&&selected.size>=12){feedback.textContent='Your cart can contain up to 12 different products.';return;}selected.set(p.id,Math.min((selected.get(p.id)||0)+1,20));feedback.textContent=p.name+' added to cart.';showCart();};
 body.append(availability,name,priceRow,selector,info,buy);card.append(picture,body);grid.append(card);choose(current);
}
function showProducts(products){const exact=new Map(commonBundles.map(x=>[x.id,x.count]));const common=[];for(const p of products){items.set(p.id,p);if(exact.has(p.id))common.push({...p,count:exact.get(p.id)});else addCard(p);}if(common.length)addCommonCard(common.sort((a,b)=>a.count-b.count));if(!items.size)addCommonCard(cratePreviews);}
async function load(){try{const r=await fetch('/api/store/catalog',{cache:'no-store'}),d=await r.json();if(!r.ok)throw Error();
 status.textContent=d.state==='available'?'Browse official products. Offers marked available can be added to your cart.':d.state==='review'?'Preview catalogue. Checkout is closed pending store review and delivery verification.':'The store is being prepared. Checkout is not open.';
 showProducts(d.products||[]);if(!items.size){status.textContent='The live catalogue has no available products. Below are the four planned bundles, last checked December 24, 2026. Checkout is closed.';}empty.hidden=true;
 }catch{status.textContent='The live catalogue is temporarily unavailable. Below are the four planned bundles, last checked December 24, 2026. No payment can be taken here.';addCommonCard(cratePreviews);empty.hidden=true;}}
form.addEventListener('submit',async e=>{e.preventDefault();if(busy||!selected.size||!form.reportValidity())return;busy=true;showCart();feedback.textContent='Connecting to PayNow…';try{const r=await fetch('/api/store/checkout',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({username:by('store-player').value.trim(),lines:[...selected].map(([id,quantity])=>({id,quantity}))})}),d=await r.json();if(!r.ok)throw Error(d.error||'Checkout unavailable.');const u=new URL(d.url);if(u.protocol!=='https:'||!['checkout.paynow.gg','checkout.paynow.store','paynow.gg'].includes(u.hostname))throw Error('Checkout unavailable.');location.assign(u.href);}catch(e){feedback.textContent=e.message;busy=false;showCart();}});
const returned=new URLSearchParams(location.search).get('checkout');if(returned==='returned')feedback.textContent='You returned from checkout. Check your PayNow receipt and in-game delivery.';else if(returned==='cancelled')feedback.textContent='You returned without completing checkout.';
load();

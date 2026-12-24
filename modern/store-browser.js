const by=id=>document.getElementById(id);
const status=by('store-status'),grid=by('store-products'),empty=by('store-empty'),cart=by('cart-lines'),total=by('cart-total'),form=by('store-checkout'),checkout=by('paynow-checkout'),feedback=by('checkout-status');
const items=new Map(),selected=new Map();
// Owner's four disabled PayNow listings, manually verified 2026-12-24. These are previews only, never checkout SKUs.
const previewImage='https://media.paynow.gg/media/639567794433687552/639571534813335552.png';
const cratePreviews=[[1,199],[5,949],[10,1799],[20,3399]].map(([count,price])=>({id:'preview-'+count,name:'Common Crate Key'+(count===1?'':' ×'+count),description:'Planned '+count+'-key bundle. Reward design and delivery are being finalized. Not available for purchase.',currency:'usd',price_minor:price,image:previewImage,available:false,preview:true}));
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
async function load(){try{const r=await fetch('/api/store/catalog',{cache:'no-store'}),d=await r.json();if(!r.ok)throw Error();
 status.textContent=d.state==='available'?'Browse official products. Offers marked available can be added to your cart.':d.state==='review'?'Preview catalogue. Checkout is closed pending store review and delivery verification.':'The store is being prepared. Checkout is not open.';
 for(const p of d.products||[]){items.set(p.id,p);addCard(p);}if(!items.size){status.textContent='The live catalogue has no available products. Below are the four planned bundles, last checked December 24, 2026. Checkout is closed.';for(const p of cratePreviews)addCard(p);}empty.hidden=true;
 }catch{status.textContent='The live catalogue is temporarily unavailable. Below are the four planned bundles, last checked December 24, 2026. No payment can be taken here.';for(const p of cratePreviews)addCard(p);empty.hidden=true;}}
form.addEventListener('submit',async e=>{e.preventDefault();if(busy||!selected.size||!form.reportValidity())return;busy=true;showCart();feedback.textContent='Connecting to PayNow…';try{const r=await fetch('/api/store/checkout',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({username:by('store-player').value.trim(),lines:[...selected].map(([id,quantity])=>({id,quantity}))})}),d=await r.json();if(!r.ok)throw Error(d.error||'Checkout unavailable.');const u=new URL(d.url);if(u.protocol!=='https:'||!['checkout.paynow.gg','checkout.paynow.store','paynow.gg'].includes(u.hostname))throw Error('Checkout unavailable.');location.assign(u.href);}catch(e){feedback.textContent=e.message;busy=false;showCart();}});
const returned=new URLSearchParams(location.search).get('checkout');if(returned==='returned')feedback.textContent='You returned from checkout. Check your PayNow receipt and in-game delivery.';else if(returned==='cancelled')feedback.textContent='You returned without completing checkout.';
load();

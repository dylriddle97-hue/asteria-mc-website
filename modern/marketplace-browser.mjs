// Live Auction House listings and merchant offers on the Marketplace page. Read-only: no sign-in,
// no seller names, and nothing is bought here. All text from the feed is set with textContent.
import {icons,itemName} from './market-items.mjs';
const FRESH=180; // Seconds a report counts as live; the Atlas uses the same limit.
const number=new Intl.NumberFormat('en-US');
export const crowns=n=>number.format(n)+(n===1?' Crown':' Crowns');
export const merchantCapText=cap=>cap===null?'There is no shared daily Crown cap; each item still has a daily lot limit.':'Each player can earn up to '+crowns(cap)+' a day from all merchants together.';
export function timeLeft(seconds){
 const m=Math.max(0,Math.ceil(seconds/60)),h=Math.floor(m/60),d=Math.floor(h/24);
 if(m<1)return 'less than a minute';
 return d?d+' d'+(h%24?' '+h%24+' h':''):h?h+' h'+(m%60?' '+m%60+' min':''):m+' min';
}
export const priceOf=row=>row.mode==='timed'?row.highBid||row.start:row.price;
export function visibleListings(listings,{query='',type='all',sort='ending'}={},now=0){
 const words=query.toLowerCase().trim().split(/\s+/).filter(Boolean);
 const each=row=>priceOf(row)/row.quantity;
 const order={ending:(a,b)=>a.expires-b.expires,low:(a,b)=>priceOf(a)-priceOf(b),high:(a,b)=>priceOf(b)-priceOf(a),
  each:(a,b)=>each(a)-each(b),name:(a,b)=>itemName(a.material).localeCompare(itemName(b.material),'en')};
 return listings.filter(row=>row.expires>now&&(type==='all'||(type==='timed')===(row.mode==='timed'))&&
   words.every(w=>(itemName(row.material)+' '+row.material).toLowerCase().includes(w)))
  .sort((a,b)=>(order[sort]||order.ending)(a,b)||a.expires-b.expires);
}
export const isFresh=(data,now)=>data?.status==='available'&&now-data.sampled<FRESH;

function mount(root){
 const $=id=>document.getElementById(id);
 const make=(tag,text,cls)=>{const e=document.createElement(tag);if(text!=null)e.textContent=text;if(cls)e.className=cls;return e;};
 const clock=new Intl.DateTimeFormat(undefined,{hour:'numeric',minute:'2-digit'});
 const now=()=>Date.now()/1000+skew;
 let data=null,skew=0,failed=false,loading=false,controller=null,timer=0,changeAsked=0,shown='';
 const art=id=>{
  const box=make('span',null,'trade-art');box.setAttribute('aria-hidden','true');
  if(icons.has(id)){const img=make('img');img.src='/assets/market-items/'+id+'.png';img.alt='';img.width=16;img.height=16;img.loading='lazy';box.append(img);}
  else box.append(make('span',itemName(id)[0]));
  return box;
 };
 function listingCard(row){
  const card=make('li',null,'trade-listing'),body=make('div'),timed=row.mode==='timed';
  body.append(make('h4',itemName(row.material)+(row.quantity>1?' × '+row.quantity:'')));
  const price=make('p',null,'trade-price');
  price.append(make('strong',crowns(priceOf(row))),' ',make('span',timed?row.highBid?'highest bid':'starting bid':'fixed price'));
  body.append(price);
  if(timed&&row.highBid&&row.nextMinimum!==null)body.append(make('p','Next bid from '+crowns(row.nextMinimum),'trade-detail'));
  else if(!timed&&row.quantity>1)body.append(make('p',number.format(Math.round(row.price/row.quantity*100)/100)+' per item','trade-detail'));
  if(row.custom)body.append(make('p','Named, enchanted or custom item. Check it in the game.','trade-detail'));
  const end=make('p',null,'trade-detail');end.dataset.expires=row.expires;end.dataset.timed=timed;body.append(end);
  card.append(art(row.material),body);
  return card;
 }
 const offerRow=(offer)=>{
  const row=make('li'),text=make('div');
  text.append(make('strong',number.format(offer.quantity)+' × '+itemName(offer.material)),
   make('span','pays '+crowns(offer.payout)+' · up to '+(offer.maxLots===1?'1 lot':offer.maxLots+' lots')+' a day'));
  row.append(art(offer.material),text);
  return row;
 };
 function filters(){return {query:$('market-search').value,type:$('market-type').value,sort:$('market-sort').value};}
 function renderListings(live){
  const market=live?data.market:null,list=$('market-listings'),controls=$('market-controls'),note=$('market-note');
  controls.hidden=!market?.listings.length;
  const rows=market?visibleListings(market.listings,filters(),now()):[];
  // Rebuild only when something changed, so a poll never disturbs reading or a screen reader.
  const key=JSON.stringify([!!live,market,rows]);
  if(key!==shown){shown=key;list.replaceChildren(...rows.map(listingCard));}
  list.hidden=!rows.length;
  const total=market?.listings.filter(r=>r.expires>now()).length||0;
  note.textContent=!data&&!failed?'Loading the Auction House…':
   !live?'The server has not reported its marketplace recently, so no listings are shown. This page keeps checking.':
   !market?'The Auction House is closed right now.':
   !total?'The Auction House is open and has no listings right now.':
   !rows.length?'No listing matches your search.':
   (rows.length===total?'':rows.length+' of ')+total+(total===1?' listing':' listings')+(market.truncated?'. The game has more; the first 100 are shown here.':'');
 }
 function renderMerchants(live){
  const merchants=live&&data.merchants&&data.merchants.changesAt>now()?data.merchants:null;
  const trades=new Map((merchants?.trades||[]).map(t=>[t.trade,t.offers]));
  for(const box of document.querySelectorAll('[data-merchant-offers]')){
   const offers=trades.get(box.dataset.merchantOffers),card=box.closest('article'),planned=box.hasAttribute('data-planned');
   const next=!merchants?planned?'Not in the game yet.':!data&&!failed?'Loading current offers…':live&&!data.merchants?'Merchants are closed right now.':'Current offers are not available right now.':
    !offers?planned?'Not in the game yet.':'This merchant is away right now.':!offers.length?'No offers right now.':'';
   const id=next||JSON.stringify(offers);
   if(box.dataset.shown===id)continue;
   box.dataset.shown=id;
   if(next)box.replaceChildren(make('p',next,'trade-detail'));
   else{const list=make('ul',null,'merchant-offer-list');list.append(...offers.map(offerRow));const head=make('div',null,'merchant-offer-head');head.append(make('p','Buying now','merchant-offer-title'),make('p',null,'merchant-time-left'));box.replaceChildren(head,list);}
   // A merchant that starts trading in the game moves to the active group by itself.
   if(planned&&offers){
    const status=card.querySelector('.merchant-status');status.textContent='Live · OP beta';status.classList.remove('planned');
    if(!$('merchants-active-grid').contains(card))$('merchants-active-grid').append(card);
    box.removeAttribute('data-planned');
    $('planned-link').hidden=$('planned-block').hidden=!$('planned-block').querySelector('article');
   }
  }
  // Time left for the offers on show. Text changes in place, so the offer list is not rebuilt.
  if(merchants){const left='New items in '+timeLeft(merchants.changesAt-now());
   for(const e of document.querySelectorAll('.merchant-time-left'))if(e.textContent!==left)e.textContent=left;}
  const line=$('merchant-change');line.hidden=!merchants;
  if(merchants)line.textContent='New offers at '+clock.format(new Date(merchants.changesAt*1000))+' your time (in '+timeLeft(merchants.changesAt-now())+'). '+merchantCapText(merchants.cap);
 }
 function render(){
  const live=isFresh(data,now());
  renderListings(live);renderMerchants(live);
  root.dataset.live=live;
  $('market-state').textContent=live?'Live from the server':!data&&!failed?'Connecting':'Not connected';
  const age=live?Math.max(0,now()-data.sampled):0;
  $('market-updated').textContent=live?'Updated '+(age<60?'just now':timeLeft(age)+' ago'):'';
  for(const e of $('market-listings').querySelectorAll('[data-expires]')){
   const text=(e.dataset.timed==='true'?'Ends in ':'Listed for another ')+timeLeft(e.dataset.expires-now());
   if(e.textContent!==text)e.textContent=text;
  }
 }
 async function load(){
  if(loading)return;
  loading=true;clearTimeout(timer);controller=new AbortController();
  const stop=setTimeout(()=>controller.abort(),8000);
  try{
   const response=await fetch('/api/v1/marketplace',{headers:{accept:'application/json'},signal:controller.signal});
   const body=await response.json();
   if(body.status!=='available')throw Error('unavailable');
   // The server's clock decides what has ended, not a wrong clock on this device.
   const date=Date.parse(response.headers.get('date')||'');
   skew=Number.isFinite(date)&&Math.abs(date-Date.now())>5000?(date-Date.now())/1000:0;
   data=body;failed=false;
  }catch{failed=true;}
  finally{clearTimeout(stop);loading=false;render();if(!document.hidden)timer=setTimeout(load,failed?60000:30000);}
 }
 $('market-controls').addEventListener('input',()=>render());
 document.addEventListener('visibilitychange',()=>{if(document.hidden)clearTimeout(timer);else load();});
 setInterval(()=>{
  if(document.hidden)return;
  render();
  const change=data?.merchants?.changesAt;
  // The server reports new offers a few seconds after the change.
  if(change&&now()>change+15&&changeAsked!==change){changeAsked=change;load();}
 },10000);
 render();load();
}
if(typeof document!=='undefined'){const root=document.getElementById('live-market');if(root)mount(root);}

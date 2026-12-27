/** Hypothetical earned-balance calculator: no account access, purchase, storage or network mutation. */
export function parseBalance(value){
 const s=String(value??'');
 if(!/^\d{1,10}$/.test(s))return null;
 const n=Number(s);
 return Number.isSafeInteger(n)&&n>=0&&n<=2147483647?n:null;
}
export function estimate(balance,catalog){
 if(!Number.isSafeInteger(balance)||balance<0||balance>2147483647)throw new RangeError('Balance');
 return catalog.tiers.map(t=>{
  const singles=Math.min(Math.floor(balance/t.refined_astralite_price),t.weekly_total_key_cap??Infinity);
  const bundle=catalog.bundle_offers.find(b=>b.id===t.id+'-bundle-3x');
  let best={keys:singles,cost:singles*t.refined_astralite_price,bundles:0,singles};
  if(bundle){
   const cap=t.weekly_total_key_cap??Infinity;
   const limit=Math.min(bundle.weekly_purchase_cap,Math.floor(balance/bundle.cost),Math.floor(cap/bundle.quantity));
   for(let b=1;b<=limit;b++){
    const s=Math.min(Math.floor((balance-b*bundle.cost)/t.refined_astralite_price),cap-b*bundle.quantity);
    const option={keys:s+b*bundle.quantity,cost:s*t.refined_astralite_price+b*bundle.cost,bundles:b,singles:s};
    if(option.keys>best.keys||option.keys===best.keys&&option.cost<best.cost)best=option;
   }
  }
  return {id:t.id,...best};
 });
}
export function renderEstimate(root,balance,catalog,doc=document){
 root.replaceChildren();
 if(balance===null){const p=doc.createElement('p');p.textContent='Enter a valid whole non-negative balance.';root.append(p);return;}
 const list=doc.createElement('ul');list.className='earned-planner-results';
 for(const r of estimate(balance,catalog)){
  const li=doc.createElement('li'),strong=doc.createElement('strong'),span=doc.createElement('span');
  strong.textContent=r.id.charAt(0).toUpperCase()+r.id.slice(1)+' · '+r.keys.toLocaleString('en-US')+' key'+(r.keys===1?'':'s');
  span.textContent=r.keys?(r.bundles?r.bundles+' bundle'+(r.bundles===1?'':'s')+' + ':'')+r.singles+' individual · '+r.cost.toLocaleString('en-US')+' Astralite':'Not enough for one key';
  li.append(strong,span);list.append(li);
 }
 const p=doc.createElement('p');p.className='muted';p.textContent='Each tier is an independent comparison of the same balance, not a combined order. Weekly key and bundle limits assume no prior redemptions.';
 root.append(list,p);
}
export async function initPlanner(doc=document,fetcher=fetch){
 const wrap=doc.getElementById('earned-planner'),input=doc.getElementById('earned-balance'),root=doc.getElementById('earned-results');
 if(!wrap||!input||!root)return;
 try{
  const response=await fetcher('/earned-crates.json',{credentials:'omit',method:'GET'});if(!response.ok)return;
  const catalog=await response.json();if(catalog.status!=='STAGED_NOT_LIVE'||catalog.earned_gameplay_only!==true||catalog.paid_keys_enabled!==false)return;
  const update=()=>renderEstimate(root,parseBalance(input.value),catalog,doc);
  input.addEventListener('input',update);update();wrap.hidden=false;
 }catch{/* Required costs remain visible in static HTML. */}
}
if(typeof document!=='undefined')initPlanner();

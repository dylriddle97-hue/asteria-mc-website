// Only the Worker holds the optional catalog API credential.
// No purchase/order history or player account data is exposed by this route.
const api='https://api.paynow.gg';
const publicOrigin='https://asteriamc.com';
const id=v=>typeof v==='string'&&/^\d{10,25}$/.test(v);
const reply=(value,status=200)=>new Response(JSON.stringify(value),{status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'}});
function approvedIds(env){return new Set(String(env.PAYNOW_FULFILLED_PRODUCT_IDS||'').split(',').map(s=>s.trim()).filter(id));}
function configured(env){return id(env.PAYNOW_STORE_ID)&&typeof env.PAYNOW_CATALOG_KEY==='string'&&!!env.PAYNOW_CATALOG_KEY;}
function enabled(env,req){return new URL(req.url).origin===publicOrigin&&env.ASTERIA_ENV!=='preview'&&env.PAYNOW_CHECKOUT_ENABLED==='true';}
async function callPayNow(env,req,path,{method='GET',authorization,body,fetcher=fetch}={}){
 const headers={'Accept':'application/json','x-paynow-store-id':env.PAYNOW_STORE_ID};
 if(authorization)headers.Authorization=authorization;
 const ip=req.headers.get('CF-Connecting-IP'),country=req.headers.get('CF-IPCountry');
 if(ip)headers['x-paynow-customer-ip']=ip;
 if(country&&/^[A-Z]{2}$/.test(country))headers['x-paynow-customer-countrycode']=country;
 if(body){headers['Content-Type']='application/json';}
 const r=await fetcher(api+path,{method,headers,body:body?JSON.stringify(body):undefined,redirect:'error',signal:AbortSignal.timeout(12000)});
 if(!r.ok){const failure=new Error('PayNow request failed');failure.upstreamStatus=r.status;throw failure;}
 return r.json();
}
function imageUrl(value){try{const u=new URL(value);return u.protocol==='https:'&&!u.username&&!u.password&&!u.port&&(/(^|\.)paynow\.(gg|store)$/.test(u.hostname))?u.href:null;}catch{return null;}}
function checkoutUrl(value){try{const u=new URL(value);return u.protocol==='https:'&&!u.username&&!u.password&&!u.port&&['checkout.paynow.gg','checkout.paynow.store','paynow.gg'].includes(u.hostname)?u.href:null;}catch{return null;}}
function products(raw,env,req){
 const allowed=approvedIds(env);
 if(!Array.isArray(raw))throw new Error('Invalid catalog');
 return raw.filter(p=>id(p?.id)&&p.hidden===false&&typeof p.name==='string'&&p.allow_one_time_purchase===true&&p.allow_subscription===false&&Array.isArray(p.custom_variables)&&p.custom_variables.length===0&&Number.isSafeInteger(p.pricing?.price_final)&&p.pricing.price_final>=0&&typeof p.currency==='string'&&/^[a-z]{3}$/.test(p.currency)).map(p=>{
   const games=Array.isArray(p.gameservers)?p.gameservers.filter(g=>g.enabled===true&&id(g.id)):[];
   const ready=allowed.has(p.id)&&games.length===1;
   return {id:p.id,name:p.name.slice(0,140),description:String(p.description||'').replace(/<[^>]*>/g,' ').slice(0,1400),currency:p.currency,price_minor:p.pricing.price_final,image:imageUrl(p.images?.find(i=>i.type==='image')?.url),ready,available:ready&&enabled(env,req),game:ready?games[0].id:null};
 });
}
async function catalog(env,req,fetcher){
 const raw=await callPayNow(env,req,'/v1/store/products',{authorization:'APIKey '+env.PAYNOW_CATALOG_KEY,fetcher});
 return products(raw,env,req);
}
export async function storeDispatch(req,env,fetcher=fetch){
 const url=new URL(req.url),path=url.pathname;
 if(path==='/api/store/catalog'&&req.method==='GET'){
  if(!configured(env))return reply({state:'setup',products:[]});
  try{const entries=await catalog(env,req,fetcher);
    return reply({state:enabled(env,req)?'available':'review',products:entries.map(({game,...p})=>p)});
  }catch(e){const code=Number.isInteger(e?.upstreamStatus)&&e.upstreamStatus>=400&&e.upstreamStatus<=599?e.upstreamStatus:null;return reply({state:'unavailable',products:[],diagnostic:code?'paynow_http_'+code:'provider_connection_or_response'},503);}
 }
 if(path!=='/api/store/checkout'||req.method!=='POST')return reply({error:'Not found'},404);
 if(!configured(env)||!enabled(env,req))return reply({error:'Checkout is not open yet.'},503);
 if(req.headers.get('Origin')!==url.origin||!req.headers.get('Content-Type')?.toLowerCase().startsWith('application/json'))return reply({error:'Invalid request'},403);
 let data;
 try{const body=await req.text();if(body.length>4096)return reply({error:'Invalid request'},400);data=JSON.parse(body);}catch{return reply({error:'Invalid request'},400);}
 const username=typeof data?.username==='string'?data.username.trim():'';
 const lines=data?.lines;
 // Java usernames only, until Bedrock support is confirmed on Asteria.
 if(!/^[A-Za-z0-9_]{3,16}$/.test(username)||!Array.isArray(lines)||lines.length<1||lines.length>12||
   lines.some(l=>!id(l?.id)||!Number.isInteger(l.quantity)||l.quantity<1||l.quantity>20)||new Set(lines.map(l=>l.id)).size!==lines.length)return reply({error:'Check your Minecraft username and cart.'},400);
 try{
   const entries=await catalog(env,req,fetcher);
   if(lines.some(l=>!entries.some(p=>p.id===l.id&&p.available)))return reply({error:'An item in your cart is no longer available.'},409);
   const auth=await callPayNow(env,req,'/v1/store/customer/auth',{method:'POST',body:{platform:'minecraft',id:username},fetcher});
   if(typeof auth.customer_token!=='string'||!auth.customer_token)return reply({error:'Unable to identify that Minecraft account.'},422);
   const response=await callPayNow(env,req,'/v1/checkouts',{method:'POST',authorization:'Customer '+auth.customer_token,body:{lines:lines.map(l=>({product_id:l.id,quantity:l.quantity,subscription:false,selected_gameserver_id:entries.find(p=>p.id===l.id).game})),return_url:publicOrigin+'/store/?checkout=returned',cancel_url:publicOrigin+'/store/?checkout=cancelled',auto_redirect:true},fetcher});
   const redirect=checkoutUrl(response.url);
   if(!redirect)return reply({error:'Checkout is temporarily unavailable.'},502);
   return reply({url:redirect});
 }catch{return reply({error:'PayNow could not start checkout. Please try again later.'},502);}
}

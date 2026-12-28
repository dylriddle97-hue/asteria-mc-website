import {deadline,readJson,discardBody,TransportFailure} from './upstream-transport.mjs';
// Only the Worker holds the optional catalog API credential.
// No purchase/order history or player account data is exposed by this route.
const api='https://api.paynow.gg';
import {publicOrigin,isPreview} from './response-policy.mjs';
import {keyProducts,sellableKey} from './key-policy.mjs';
import {cosmeticOffers,cosmeticMapping,cosmeticVersions,nonOverlappingCosmetics} from './cosmetic-policy.mjs';
const id=v=>typeof v==='string'&&/^\d{10,25}$/.test(v);
const reply=(value,status=200)=>new Response(JSON.stringify(value),{status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'}});
function approvedIds(env){return new Set(String(env.PAYNOW_FULFILLED_PRODUCT_IDS||'').split(',').map(s=>s.trim()).filter(id));}
function configured(env){return id(env.PAYNOW_STORE_ID)&&typeof env.PAYNOW_CATALOG_KEY==='string'&&!!env.PAYNOW_CATALOG_KEY;}
// Each accepted checkout request makes several PayNow calls, so one address gets a few tries a minute.
async function overLimit(env,req){
 const key=req.headers.get('CF-Connecting-IP');
 return !!env.STORE_CHECKOUT_LIMIT&&!!key&&!(await env.STORE_CHECKOUT_LIMIT.limit({key})).success;
}
function enabled(env,req){return !isPreview(req,env)&&env.PAYNOW_CHECKOUT_ENABLED==='true';}
// Limit all provider responses and distinguish phases without returning or logging provider content.
const maxProviderBytes=2*1024*1024;
const knownProviderFailures=new Set(['provider_customer_context_missing','provider_timeout','provider_fetch_failed','provider_redirect','provider_non_json','provider_response_too_large','provider_body_read_failed','provider_invalid_json','provider_invalid_catalog','provider_duplicate_product']);
class ProviderFailure extends Error {
 constructor(code){super('PayNow provider request failed');this.code=code;}
}
function safeFailureCode(error){
 const code=error instanceof ProviderFailure?error.code:null;
 return typeof code==='string'&&(knownProviderFailures.has(code)||/^paynow_http_[45]\d\d$/.test(code))?code:'provider_unexpected_failure';
}
async function readProviderJson(response,budget){
 try{return await readJson(response,budget,maxProviderBytes);}
 catch(error){
  const codes={timeout:'provider_timeout',non_type:'provider_non_json',too_large:'provider_response_too_large',body_read_failed:'provider_body_read_failed',invalid_body:'provider_invalid_json',invalid_json:'provider_invalid_json'};
  if(error instanceof TransportFailure&&Object.hasOwn(codes,error.code))throw new ProviderFailure(codes[error.code]);
  throw error;
 }
}
async function callPayNow(env,req,path,{method='GET',authorization,body,fetcher=fetch}={}){
 const headers={'Accept':'application/json','x-paynow-store-id':env.PAYNOW_STORE_ID};
 if(authorization)headers.Authorization=authorization;
 const ip=req.headers.get('CF-Connecting-IP'),country=req.headers.get('CF-IPCountry');
 // Cloudflare supplies the actual client address. Never invent an address or forward client-supplied X-Forwarded-For.
 if(!ip||ip.length>45||!/^([0-9a-f:.]+)$/i.test(ip))throw new ProviderFailure('provider_customer_context_missing');
 headers['x-paynow-customer-ip']=ip;
 if(country&&/^[A-Z]{2}$/.test(country)&&country!=='XX')headers['x-paynow-customer-countrycode']=country;
 if(body){headers['Content-Type']='application/json';}
 const budget=deadline(12000);
 try{
   let r;
   try{
     r=await budget.fetch(()=>fetcher(api+path,{method,headers,body:body?JSON.stringify(body):undefined,redirect:'manual',signal:budget.signal}));
   }catch(e){
     throw new ProviderFailure(budget.signal.aborted||e?.name==='TimeoutError'?'provider_timeout':'provider_fetch_failed');
   }
   // Never follow a redirect with the catalog credential, even to another PayNow host.
   if(r.status>=300&&r.status<400){discardBody(r);throw new ProviderFailure('provider_redirect');}
   if(!r.ok){discardBody(r);throw new ProviderFailure(Number.isInteger(r.status)&&r.status>=400&&r.status<=599?'paynow_http_'+r.status:'provider_fetch_failed');}
   return await readProviderJson(r,budget);
 }catch(e){if(budget.signal.aborted)throw new ProviderFailure('provider_timeout');throw e;}
 finally{budget.close();}
}
function imageUrl(value){try{const u=new URL(value);return u.protocol==='https:'&&!u.username&&!u.password&&!u.port&&(/(^|\.)paynow\.(gg|store)$/.test(u.hostname))?u.href:null;}catch{return null;}}
function checkoutUrl(value){try{const u=new URL(value);return u.protocol==='https:'&&!u.username&&!u.password&&!u.port&&['checkout.paynow.gg','checkout.paynow.store','paynow.gg'].includes(u.hostname)?u.href:null;}catch{return null;}}
function withinSaleWindow(p,now){
 if(p.enabled_at!=null){const start=Date.parse(p.enabled_at);if(!Number.isFinite(start)||now<start)return false;}
 if(p.enabled_until!=null){const end=Date.parse(p.enabled_until);if(!Number.isFinite(end)||now>=end)return false;}
 return true;
}
function permanentCosmetic(p){
 // Documented StorefrontProductDto capabilities. Optional absence of
 // deliverable_actions/tier group is allowed, but malformed or enabled
 // non-cosmetic actions are never treated as guaranteed permanent effects.
 const actions=p.deliverable_actions;
 return p.remove_after_enabled===false&&p.trial?.enabled===false&&p.is_gifting_disabled===true&&
  p.single_game_server_only===true&&p.tier_group_id==null&&p.active_tier_group==null&&
  (actions==null||(typeof actions==='object'&&!Array.isArray(actions)&&Object.keys(actions).length===1&&actions.grant_giftcard===false));
}
function products(raw,env,req){
 const allowed=approvedIds(env),mapping=cosmeticMapping(env),versions=cosmeticVersions(env,mapping),now=Date.now();
 if(!Array.isArray(raw))throw new ProviderFailure('provider_invalid_catalog');
 const seen=new Set();
 // Duplicate identifiers are ambiguous for checkout; reject before filtering.
 for(const p of raw)if(id(p?.id)){if(seen.has(p.id))throw new ProviderFailure('provider_duplicate_product');seen.add(p.id);}
 return raw.filter(p=>id(p?.id)&&p.store_id===env.PAYNOW_STORE_ID&&p.hidden===false&&typeof p.name==='string'&&p.allow_one_time_purchase===true&&p.allow_subscription===false&&Array.isArray(p.custom_variables)&&p.custom_variables.length===0&&Number.isSafeInteger(p.pricing?.price_final)&&p.pricing.price_final>=0&&typeof p.currency==='string'&&/^[a-z]{3}$/.test(p.currency)).map(p=>{
   const games=Array.isArray(p.gameservers)?p.gameservers.filter(g=>g?.enabled===true&&id(g.id)):[];
   // A signed-in customer's catalogue has customer_available -1 when the product has no stock limit.
   const stockReady=p.stock==null||(p.stock.available_to_purchase===true&&Number.isSafeInteger(p.stock.customer_available)&&(p.stock.customer_available>0||p.stock.customer_available===-1));
   const offer=cosmeticOffers[mapping.get(p.id)];
   const key=keyProducts.get(p.id);
   const ready=key?sellableKey(p,key)&&games.length===1&&stockReady&&withinSaleWindow(p,now):!!offer&&allowed.has(p.id)&&id(p.version_id)&&versions.get(p.id)===p.version_id&&permanentCosmetic(p)&&p.name===offer.name&&p.currency==='usd'&&p.pricing.price_final>0&&id(env.PAYNOW_COSMETIC_GAMESERVER_ID)&&games.length===1&&games[0].id===env.PAYNOW_COSMETIC_GAMESERVER_ID&&stockReady&&withinSaleWindow(p,now);
   const maxQuantity=ready?1:0;
   const images=Array.isArray(p.images)?p.images:[];
   return {id:p.id,name:key?.name??offer?.name??p.name.slice(0,140),description:offer?.description??(typeof p.description==='string'?p.description.replace(/<[^>]*>/g,' ').slice(0,1400):''),currency:p.currency,price_minor:p.pricing.price_final,image:imageUrl(images.find(i=>i?.type==='image')?.url),ready,available:ready&&enabled(env,req),key:key?{tier:key.tier,count:key.count}:null,cosmetic_effects:ready&&offer?offer.effects:[],game:ready?games[0].id:null,singleServer:p.single_game_server_only===true,maxQuantity};
 });
}
async function catalog(env,req,fetcher,authorization='APIKey '+env.PAYNOW_CATALOG_KEY){
 const raw=await callPayNow(env,req,'/v1/store/products',{authorization,fetcher});
 return products(raw,env,req);
}
export async function storeDispatch(req,env,fetcher=fetch){
 const url=new URL(req.url),path=url.pathname;
 if(path==='/api/store/catalog'&&req.method==='GET'){
  // Preview hosts never forward customer IP/country or use real provider credentials.
  if(isPreview(req,env)||!configured(env))return reply({state:'setup',products:[]});
  try{const entries=await catalog(env,req,fetcher);
    const visible=entries.filter(p=>keyProducts.has(p.id)||cosmeticMapping(env).has(p.id));
    return reply({state:visible.some(p=>p.available)?'available':'review',products:visible.map(({game,singleServer,...p})=>p)});
  }catch(e){return reply({state:'unavailable',products:[],diagnostic:safeFailureCode(e)},503);}
 }
 if(path!=='/api/store/checkout'||req.method!=='POST')return reply({error:'Not found'},404);
 if(!configured(env)||!enabled(env,req))return reply({error:'Checkout is not open yet.'},503);
 if(req.headers.get('Origin')!==url.origin||!/^application\/json(?:\s*;|$)/i.test(req.headers.get('Content-Type')||''))return reply({error:'Invalid request'},403);
 if(await overLimit(env,req))return reply({error:'Too many tries. Wait a minute, then try again.'},429);
 let data;const inputBudget=deadline(5000);
 try{data=await readJson(req,inputBudget,4096);}
 catch(e){
  const status=e instanceof TransportFailure&&e.code==='too_large'?413:e instanceof TransportFailure&&e.code==='timeout'?408:400;
  return reply({error:'Invalid or incomplete checkout request.'},status);
 }finally{inputBudget.close();}
 const username=typeof data?.username==='string'?data.username.trim():'';
 const lines=data?.lines;
 // Java usernames only, until Bedrock support is confirmed on Asteria.
 if(!/^[A-Za-z0-9_]{3,16}$/.test(username)||!Array.isArray(lines)||lines.length<1||lines.length>20||
   lines.some(l=>!id(l?.id)||!Number.isInteger(l.quantity)||l.quantity<1||l.quantity>20)||new Set(lines.map(l=>l.id)).size!==lines.length)return reply({error:'Check your Minecraft username and cart.'},400);
 const mapping=cosmeticMapping(env);
 // One of each key pack per order, and the cosmetic rules for everything else.
 const cosmetics=lines.filter(l=>!keyProducts.has(l.id));
 if(lines.some(l=>l.quantity!==1)||!nonOverlappingCosmetics(cosmetics,mapping))return reply({error:'Choose offers from the store page, one of each.'},409);
 if(lines.some(l=>!Number.isSafeInteger(l.price_minor)||l.price_minor<=0||l.currency!=='usd'))return reply({error:'Review current prices before checking out.',code:'catalog_changed'},409);
 const eligible=(entries,l)=>entries.find(p=>p.id===l.id&&p.available&&l.quantity<=p.maxQuantity&&p.currency===l.currency&&p.price_minor===l.price_minor);
 const changed=()=>reply({error:'Price or availability changed. Review the current catalogue before trying again.',code:'catalog_changed'},409);
 try{
   // First fail closed on the exact browser-displayed quote and verified
   // product versions before minting a customer token (which can create a
   // provider customer). Then read that customer's own storefront eligibility.
   const entries=await catalog(env,req,fetcher);
   if(lines.some(l=>!eligible(entries,l)))return changed();
   const auth=await callPayNow(env,req,'/v1/store/customer/auth',{method:'POST',body:{platform:'minecraft',id:username},fetcher});
   if(typeof auth?.customer_token!=='string'||!auth.customer_token||auth.customer_token.length>4096||/[^\x21-\x7e]/.test(auth.customer_token))return reply({error:'Unable to identify that Minecraft account.'},422);
   const customerAuthorization='Customer '+auth.customer_token;
   const customerEntries=await catalog(env,req,fetcher,customerAuthorization);
   if(lines.some(l=>!eligible(customerEntries,l)))return changed();
   const response=await callPayNow(env,req,'/v1/checkouts',{method:'POST',authorization:customerAuthorization,body:{lines:lines.map(l=>{const p=eligible(customerEntries,l);return {product_id:l.id,quantity:l.quantity,subscription:false,trial:false,...(p.singleServer?{selected_gameserver_id:p.game}:{})};}),return_url:publicOrigin+'/store/?checkout=returned',cancel_url:publicOrigin+'/store/?checkout=cancelled',auto_redirect:true},fetcher});
   const redirect=checkoutUrl(response.url);
   if(!redirect)return reply({error:'Checkout is temporarily unavailable.'},502);
   return reply({url:redirect});
 }catch{return reply({error:'PayNow could not start checkout. Please try again later.'},502);}
}

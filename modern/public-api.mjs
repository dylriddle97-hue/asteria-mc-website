import {deadline,readJson,discardBody} from './upstream-transport.mjs';
const publicMaxBytes=256*1024;
const json=(payload,status=200,cache='no-store')=>new Response(JSON.stringify(payload),{status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':cache,'X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'}});
const bad=(message,status=400)=>json({status:'invalid',message},status);
const unavailable=(message)=>json({status:'unavailable',message},503);
const address='play.asteriamc.com';
async function readStatus(fetcher){
 const budget=deadline(4500);
 try{
  const response=await budget.fetch(()=>fetcher('https://api.mcstatus.io/v2/status/java/'+encodeURIComponent(address),{headers:{accept:'application/json'},signal:budget.signal,redirect:'manual',cf:{cacheEverything:true,cacheTtl:30}}));
  if(!response.ok){discardBody(response);return unavailable('The server status provider could not be reached.');}
  const body=await readJson(response,budget,publicMaxBytes);
  if(typeof body.online!=='boolean')return unavailable('The server status provider returned no status.');
  const count=Number.isSafeInteger(body.players?.online)&&body.players.online>=0?body.players.online:null;
  return json({status:'available',address,online:body.online,players:body.online?count:null,version:body.online&&typeof body.version?.name_clean==='string'?body.version.name_clean.slice(0,80):null,observedAt:new Date().toISOString()},200,'public, max-age=20');
 }catch{return unavailable('The server status provider could not be reached.');}
 finally{budget.close();}
}

const statKeys=['play_ticks','player_kills','deaths','mob_kills','blocks_mined','blocks_placed'];
const whole=n=>Number.isSafeInteger(n)&&n>=0;
function cleanMetrics(row){if(!row||!statKeys.every(k=>whole(row[k])))return null;return Object.fromEntries(statKeys.map(k=>[k,row[k]]));}
// Blocks mined and placed in creative mode: both numbers, or neither while a player has not been counted yet.
function cleanCreative(row){
 const mined=row.creative_mined??null,placed=row.creative_placed??null;
 if(mined===null&&placed===null)return {creative_mined:null,creative_placed:null};
 return whole(mined)&&whole(placed)?{creative_mined:mined,creative_placed:placed}:null;
}
function cleanStats(data,metric,page){
 if(data?.status!=='available'||!whole(data.totals?.players)||!(data.totals.updated===null||whole(data.totals.updated))||!Array.isArray(data.rows)||data.rows.length>50||!Array.isArray(data.history)||data.history.length>30||typeof data.hasMore!=='boolean')return null;
 const totals=cleanMetrics(data.totals),creative=totals&&cleanCreative(data.totals);if(!creative)return null;
 // A latest public snapshot is authoritative for whether the response contains
 // any visible players. Contradictory ranks, counts or orphan history fail closed.
 if(data.rows.length>data.totals.players||(data.totals.players===0)!==(data.totals.updated===null)||
    data.hasMore&&(data.rows.length!==50||data.totals.players<=50)||
    data.totals.players===0&&(Object.values(totals).some(v=>v!==0)||data.history.length!==0))return null;
 const rows=[];let lastRank=0;for(const row of data.rows){const v=cleanMetrics(row),k=v&&cleanCreative(row);if(!k||typeof row.username!=='string'||!/^[A-Za-z0-9_]{3,16}$/.test(row.username)||!whole(row.rank)||row.rank<=lastRank||row.rank>data.totals.players)return null;lastRank=row.rank;rows.push({username:row.username,rank:row.rank,...v,...k});}
 const history=[],days=new Set();for(const point of data.history){const v=cleanMetrics(point);if(!v||!whole(point.players)||point.players===0||point.players>data.totals.players||!whole(point.day)||point.day>100000||days.has(point.day))return null;days.add(point.day);history.push({day:point.day,players:point.players,...v});}
 history.sort((a,b)=>a.day-b.day);
 return json({status:'available',totals:{players:data.totals.players,updated:data.totals.updated,...totals,...creative},rows,history,hasMore:data.hasMore,metric,page});
}

// The Atlas publishes what the Auction House and the merchants show in the game. Every field is copied
// by name, so a seller, item name or anything else private can never pass through, even by mistake.
const tradeTarget='https://atlas.asteriamc.com/api/public/trade';
const merchantTrades=['farmer','fisher','miner','florist','dyer','baker','blacksmith','alchemist'];
const between=(n,min,max)=>Number.isSafeInteger(n)&&n>=min&&n<=max;
const itemId=v=>typeof v==='string'&&/^[a-z0-9_]{1,96}$/.test(v);
function cleanListing(row){
 if(!itemId(row?.material)||!between(row.quantity,1,99)||typeof row.custom!=='boolean'||!between(row.expires,1,1e11))return null;
 const item={material:row.material,quantity:row.quantity,custom:row.custom,expires:row.expires};
 if(row.mode===undefined)return between(row.price,1,2147483647)?{...item,price:row.price}:null;
 return row.mode==='timed'&&between(row.start,1,360000)&&between(row.highBid,0,360000)&&(row.nextMinimum===null||between(row.nextMinimum,1,360000))?
  {...item,mode:'timed',start:row.start,highBid:row.highBid,nextMinimum:row.nextMinimum}:null;
}
function cleanOffer(offer){
 return itemId(offer?.material)&&between(offer.quantity,1,2304)&&between(offer.payout,1,10000)&&between(offer.maxLots,1,20)?
  {material:offer.material,quantity:offer.quantity,payout:offer.payout,maxLots:offer.maxLots}:null;
}
function cleanTrade(data){
 if(data?.status!=='available'||!between(data.sampled,1,1e11)||data.market===undefined||data.merchants===undefined)return null;
 let market=null,merchants=null;
 if(data.market!==null){
  if(!Array.isArray(data.market.listings)||data.market.listings.length>100||typeof data.market.truncated!=='boolean')return null;
  market={listings:data.market.listings.map(cleanListing),truncated:data.market.truncated};
  if(market.listings.includes(null))return null;
 }
 if(data.merchants!==null){
  const {changesAt,cap,trades}=data.merchants;
  if(!between(changesAt,1,1e11)||!(cap===null||between(cap,1,10000))||!Array.isArray(trades)||new Set(trades.map(t=>t?.trade)).size!==trades.length)return null;
  merchants={changesAt,cap,trades:[]};
  for(const t of trades){
   if(!merchantTrades.includes(t?.trade)||!Array.isArray(t.offers)||t.offers.length>3)return null;
   const offers=t.offers.map(cleanOffer);if(offers.includes(null)||cap!==null&&offers.some(o=>o.payout>cap))return null;
   merchants.trades.push({trade:t.trade,offers});
  }
 }
 return {status:'available',sampled:data.sampled,market,merchants};
}
const tradeDown='The live marketplace feed is not connected right now.';
async function readTrade(env,fetcher){
 const budget=deadline(5000);
 try{
  const options={headers:{accept:'application/json'},signal:budget.signal,redirect:'manual'};
  const upstream=await budget.fetch(()=>env.ATLAS_STATS?env.ATLAS_STATS.fetch(new Request(tradeTarget,options)):fetcher(tradeTarget,options));
  if(!upstream.ok){discardBody(upstream);return null;}
  return cleanTrade(await readJson(upstream,budget,publicMaxBytes));
 }catch{return null;}
 finally{budget.close();}
}
// All visitors share one short-lived answer, so a busy page does not multiply requests to the Atlas.
const tradeMemo=new WeakMap();
async function sharedTrade(env,fetcher){
 if(!env.ATLAS_STATS)return readTrade(env,fetcher);
 const kept=tradeMemo.get(env.ATLAS_STATS);
 if(kept&&Date.now()<kept.until)return kept.value;
 const value=await readTrade(env,fetcher);
 tradeMemo.set(env.ATLAS_STATS,{value,until:Date.now()+(value?15000:5000)});
 return value;
}

export async function dispatch(request, env={}, fetcher=fetch){
 const u=new URL(request.url); const path=u.pathname.replace(/\/$/,'');
 if(!['GET','HEAD'].includes(request.method))return new Response(null,{status:405,headers:{Allow:'GET, HEAD','Cache-Control':'no-store'}});
 if(u.search.length>512)return bad('Query is too long.',414);
 let r;
 if(path==='/api/v1/status'||path==='/api/status')r=await readStatus(fetcher);
 else if(path==='/api/v1/stats'){
  const metric=u.searchParams.get('metric')||'play_ticks',q=u.searchParams.get('q')||'',page=u.searchParams.get('page')||'0';
  if(!['play_ticks','player_kills','deaths','mob_kills','blocks_mined','blocks_placed'].includes(metric)||!/^\w{0,16}$/.test(q)||!/^\d{1,5}$/.test(page)||Number(page)>10000)r=bad('Invalid stats filters.');
  else {
   const budget=deadline(5000);
   try{
    const target='https://atlas.asteriamc.com/api/public/stats?'+new URLSearchParams({metric,q,page});
    const options={headers:{accept:'application/json'},signal:budget.signal,redirect:'manual'};
    let upstream,source='public';
    if(env.ATLAS_STATS){source='binding';upstream=await budget.fetch(()=>env.ATLAS_STATS.fetch(new Request(target,options)));}
    else upstream=await budget.fetch(()=>fetcher(target,options));
    if(!upstream.ok){discardBody(upstream);r=unavailable('The statistics feed is not connected yet.');r.headers.set('X-Asteria-Stats-State',source+'-'+upstream.status);}
    else {const data=await readJson(upstream,budget,publicMaxBytes);r=cleanStats(data,metric,Number(page))||unavailable('The statistics feed returned no records.');}
   }catch{r=unavailable('The statistics feed is not connected yet.');r.headers.set('X-Asteria-Stats-State','transport-unavailable');}
   finally{budget.close();}
  }
 }
 else if(path==='/api/v1/marketplace'){
  const trade=await sharedTrade(env,fetcher);
  r=trade?json(trade):unavailable(tradeDown);
 }
 else if(path==='/api/v1/health')r=json({status:'available',publicPlayerFeed:false,marketplaceFeed:true,storeConfigured:false});
 else if(/^\/api\/v1\/(skills|items|dungeons)$/.test(path)&&env.ASSETS)r=await env.ASSETS.fetch(new Request(new URL('/data/'+path.split('/').at(-1)+'.json',u),{method:request.method}));
 else if(path.startsWith('/api/v1/players/')){
  const id=path.split('/').at(-1);
  r=/^[A-Za-z0-9_]{3,16}$/.test(id)?unavailable('The public character feed is not connected.'):bad('Enter a valid Minecraft Java username.');
 }else if(['/api/v1/players','/api/v1/leaderboards','/api/v1/events','/api/v1/leagues'].includes(path))r=unavailable('This live data feed is not connected.');
 else r=json({status:'not_found',message:'Unknown public endpoint.'},404);
 if(request.method==='HEAD')return new Response(null,{status:r.status,headers:r.headers});
 return r;
}

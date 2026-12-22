const json=(payload,status=200,cache='no-store')=>new Response(JSON.stringify(payload),{status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':cache,'X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'}});
const bad=(message,status=400)=>json({status:'invalid',message},status);
const unavailable=(message)=>json({status:'unavailable',message},503);
const address='play.asteriamc.com';
async function readStatus(fetcher){
 try{
  const response=await fetcher('https://api.mcstatus.io/v2/status/java/'+encodeURIComponent(address),{headers:{accept:'application/json'},signal:AbortSignal.timeout(4500),cf:{cacheEverything:true,cacheTtl:30}});
  if(!response.ok)return unavailable('The server status provider could not be reached.');
  const body=await response.json();
  if(typeof body.online!=='boolean')return unavailable('The server status provider returned no status.');
  const count=Number.isSafeInteger(body.players?.online)&&body.players.online>=0?body.players.online:null;
  return json({status:'available',address,online:body.online,players:body.online?count:null,version:body.online&&typeof body.version?.name_clean==='string'?body.version.name_clean.slice(0,80):null,observedAt:new Date().toISOString()},200,'public, max-age=20');
 }catch{return unavailable('The server status provider could not be reached.');}
}

const statKeys=['play_ticks','player_kills','deaths','mob_kills','blocks_mined','blocks_placed'];
const whole=n=>Number.isSafeInteger(n)&&n>=0;
function cleanMetrics(row){if(!row||!statKeys.every(k=>whole(row[k])))return null;return Object.fromEntries(statKeys.map(k=>[k,row[k]]));}
function cleanStats(data,metric,page){
 if(data?.status!=='available'||!whole(data.totals?.players)||!(data.totals.updated===null||whole(data.totals.updated))||!Array.isArray(data.rows)||data.rows.length>50||!Array.isArray(data.history)||data.history.length>30||typeof data.hasMore!=='boolean')return null;
 const totals=cleanMetrics(data.totals);if(!totals)return null;
 const rows=[];for(const row of data.rows){const v=cleanMetrics(row);if(!v||typeof row.username!=='string'||!/^[A-Za-z0-9_]{3,16}$/.test(row.username)||!whole(row.rank)||row.rank===0)return null;rows.push({username:row.username,rank:row.rank,...v});}
 const history=[];for(const point of data.history){const v=cleanMetrics(point);if(!v||!whole(point.players)||!whole(point.day))return null;history.push({day:point.day,players:point.players,...v});}
 return json({status:'available',totals:{players:data.totals.players,updated:data.totals.updated,...totals},rows,history,hasMore:data.hasMore,metric,page});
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
  else try{const target='https://atlas.asteriamc.com/api/public/stats?'+new URLSearchParams({metric,q,page});const options={headers:{accept:'application/json'},signal:AbortSignal.timeout(5000),redirect:'error'};let upstream,source='public';if(env.ATLAS_STATS){source='binding';try{upstream=await env.ATLAS_STATS.fetch(new Request(target,{headers:{accept:'application/json'}}));}catch{} }if(!env.ATLAS_STATS){upstream=await fetcher(target,options);}else if(!upstream||upstream.status>=500){source='workers.dev';upstream=await fetcher('https://asteria-atlas.asteriaadministrator.workers.dev/api/public/stats?'+new URLSearchParams({metric,q,page}),options);} if(!upstream.ok){r=unavailable('The statistics feed is not connected yet.');r.headers.set('X-Asteria-Stats-State',source+'-'+upstream.status);}else {const data=await upstream.json();r=cleanStats(data,metric,Number(page))||unavailable('The statistics feed returned no records.');}}catch{r=unavailable('The statistics feed is not connected yet.');r.headers.set('X-Asteria-Stats-State','transport-unavailable');}
 }
 else if(path==='/api/v1/health')r=json({status:'available',publicPlayerFeed:false,marketplaceFeed:false,storeConfigured:false});
 else if(/^\/api\/v1\/(skills|items|dungeons)$/.test(path)&&env.ASSETS)r=await env.ASSETS.fetch(new Request(new URL('/data/'+path.split('/').at(-1)+'.json',u),{method:request.method}));
 else if(path.startsWith('/api/v1/players/')){
  const id=path.split('/').at(-1);
  r=/^[A-Za-z0-9_]{3,16}$/.test(id)?unavailable('The public character feed is not connected.'):bad('Enter a valid Minecraft Java username.');
 }else if(['/api/v1/players','/api/v1/leaderboards','/api/v1/marketplace','/api/v1/events','/api/v1/leagues'].includes(path))r=unavailable('This live data feed is not connected.');
 else r=json({status:'not_found',message:'Unknown public endpoint.'},404);
 if(request.method==='HEAD')return new Response(null,{status:r.status,headers:r.headers});
 return r;
}

import {dispatch} from './public-api.mjs';

const canonicalHost = 'asteriamc.com';
// NPC skin artwork has one authoritative copy on the existing Atlas Worker.
 // This allowlist exposes only the four verified public textures, never API data,
 // cookies, coordinates, signed profiles, or user-uploaded content.
const skinDigests = Object.freeze({
 'banker.png':'5a28011c66652c343b1de1a28b085122b6a305bc1557fc966701ca2e08c13ba1',
 'farmer.png':'abc01fbe855411784499003acdd6238d5c48b26a22d9443dacbfdd9469f3e5a9',
 'fisher.png':'c295b4706d9612168bf43e923d4bc47c4b013700c8f2fe475ffdf93933ccf8dc',
 'miner.png':'07d8a5d0fcc6c57b068627f722fc19bff9ef199610d252cfb03565541bc63d94'
});
async function publicMerchantSkin(request,env,path){
 const name=path.slice('/assets/merchant-model/'.length),failed=()=>new Response(null,{status:503,headers:{'Cache-Control':'no-store'}});
 if(!Object.hasOwn(skinDigests,name)||!env.ATLAS_STATS)return failed();
 try{
  const upstream=await env.ATLAS_STATS.fetch(new Request('https://atlas.asteriamc.com/merchant-model/'+name,{headers:{accept:'image/png'}}));
  if(!upstream.ok||!upstream.headers.get('content-type')?.startsWith('image/png'))return failed();
  const bytes=await upstream.arrayBuffer();if(bytes.byteLength>8192)return failed();
  const hash=[...new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))].map(x=>x.toString(16).padStart(2,'0')).join('');
  if(hash!==skinDigests[name])return failed();
  return new Response(request.method==='HEAD'?null:bytes,{headers:{'Content-Type':'image/png','Cache-Control':'public, max-age=300','X-Content-Type-Options':'nosniff'}});
 }catch{return failed();}
}

const moved = new Map(Object.entries({
  '/world':'https://atlas.asteriamc.com/', '/rankings':'/leaderboards/', '/treasury':'/store/',
  '/account':'https://atlas.asteriamc.com/?view=account', '/players':'https://atlas.asteriamc.com/?view=account', '/players/profile':'https://atlas.asteriamc.com/?view=account', '/systems':'/codex/crafting/', '/armory':'/codex/weapons-and-armor/'
}));

export default {async fetch(request, env) {
  const url = new URL(request.url);
  const preview = url.hostname !== canonicalHost;
  const path = url.pathname.replace(/\/$/, '');
  let result;
  if (url.pathname.startsWith('/api/')) result = await dispatch(request, env);
  else if (!['GET','HEAD'].includes(request.method)) {
    result = new Response(null,{status:405,headers:{Allow:'GET, HEAD'}});
  } else if (/^\/assets\/merchant-model\/(banker|farmer|fisher|miner)\.png$/.test(url.pathname)) {
    result=await publicMerchantSkin(request,env,url.pathname);
  } else if (preview && url.pathname === '/robots.txt') {
    result = new Response(request.method==='HEAD' ? null : 'User-agent: *\nDisallow: /\n',
      {headers:{'Content-Type':'text/plain; charset=utf-8'}});
  } else if (moved.has(path)) {
    result = Response.redirect(new URL(moved.get(path),url.origin),308);
  } else result = await env.ASSETS.fetch(request);
  if (!preview) return result;
  const headers = new Headers(result.headers);
  headers.set('X-Robots-Tag','noindex, nofollow');
  return new Response(result.body,{status:result.status,headers});
}};

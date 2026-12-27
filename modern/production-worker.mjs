import {deadline,readBytes,discardBody} from './upstream-transport.mjs';
import {LEGACY_REDIRECTS} from './site-routes.mjs';
import {storeDispatch} from './paynow-store.mjs';
import {dispatch} from './public-api.mjs';

import {isPreview,secureResponse} from './response-policy.mjs';
// NPC skin artwork has one authoritative copy on the existing Atlas Worker.
 // This allowlist exposes only the thirteen verified public textures, never API data,
 // cookies, coordinates, signed profiles, or user-uploaded content.
const skinDigests = Object.freeze({
 'banker.png':'c7f6256c4ca6c5dddd9eb5b200e6b42d138b11234ee59e98d7392daddd47ff11',
 'farmer.png':'4e8db2eed49ece5e5c0694bc453f59285602b9c4caacbcb63a559700f9899dc2',
 'fisher.png':'6bce06bc3eaf9f4275e6dd1e1d38440de4253854df90b131ad2547ee5c4c4096',
 'miner.png':'9b57163d214e10e8a9037dbb3e4fb3ab37f3dfa1607da529714a7acf6cfa8054',
 'florist.png':'3314f43dfcbc099c43fe5cbeea1e5dc3084f4cb1f5e0dcc2b0799d13aee9d75a',
 'dyer.png':'998231e8839bf77d4e2af953f3c40196d7e5122dab870a532d9662434eeb39af',
 'baker.png':'46ca2e5b38a80927d6425e2bdb1b0f17a38f26062d4b03d44f9fca99377c9e49',
 'blacksmith.png':'1072f7aa28f670b3517ef2730db0f80c0ba933a4879a638b8c39fe1735ec5d1d',
 'alchemist.png':'d902d2bb967bc77e4456a02fcb9e3f2e26cf9fc72168a2cc07149214aaa81a98',
 'auctioneer.png':'568b070913539635dfa1daa3a94203c032f4222d81953b36378a38e1f540d25a',
 'broker.png':'f998b24fc6457fe3bd5ce51c852ac1d27f17ba2ac1f082bc9495166f883b2635',
 'courier.png':'6bc09624e6937f187744b24b01ae34f02ccedf5df8b709f6b3454d896782cdcd',
 'guide.png':'60dda6529217bdd47b0a61237274c510a979fe98b9b03a763d2496380c415fe5'
});
// Versioned authoritative Atlas files let the old website continue working until both staged units are promoted.
const updatedSkinSources=Object.freeze({'banker.png':'banker-r11.png','farmer.png':'farmer-r11.png','fisher.png':'fisher-r11.png','miner.png':'miner-r11.png'});
async function publicMerchantSkin(request,env,path){
 const name=path.slice('/assets/merchant-model/'.length),failed=()=>new Response(null,{status:503,headers:{'Cache-Control':'no-store'}});
 if(!Object.hasOwn(skinDigests,name)||!env.ATLAS_STATS)return failed();
 const budget=deadline(5000);
 try{
  const upstream=await budget.fetch(()=>env.ATLAS_STATS.fetch(new Request('https://atlas.asteriamc.com/merchant-model/'+(updatedSkinSources[name]||name),{headers:{accept:'image/png'},signal:budget.signal,redirect:'manual'})));
  if(!upstream.ok){discardBody(upstream);return failed();}
  const bytes=await readBytes(upstream,budget,8192,type=>/^image\/png(?:\s*;|$)/i.test(type||''));
  const hash=[...new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))].map(x=>x.toString(16).padStart(2,'0')).join('');
  if(hash!==skinDigests[name])return failed();
  return new Response(request.method==='HEAD'?null:bytes,{headers:{'Content-Type':'image/png','Cache-Control':'public, max-age=300','X-Content-Type-Options':'nosniff'}});
 }catch{return failed();}
 finally{budget.close();}
}

const moved = new Map(Object.entries(LEGACY_REDIRECTS));

export default {async fetch(request, env) {
  const url = new URL(request.url);
  const preview = isPreview(request,env);
  const path = url.pathname.replace(/\/$/, '');
  let result;
  if (url.pathname.startsWith('/api/store/')) result = await storeDispatch(request,env);
  else if (url.pathname.startsWith('/api/')) result = await dispatch(request, env);
  else if (!['GET','HEAD'].includes(request.method)) {
    result = new Response(null,{status:405,headers:{Allow:'GET, HEAD'}});
  } else if (/^\/assets\/merchant-model\/(banker|farmer|fisher|miner|florist|dyer|baker|blacksmith|alchemist|auctioneer|broker|courier|guide)\.png$/.test(url.pathname)) {
    result=await publicMerchantSkin(request,env,url.pathname);
  } else if (preview && url.pathname === '/robots.txt') {
    result = new Response(request.method==='HEAD' ? null : 'User-agent: *\nDisallow: /\n',
      {headers:{'Content-Type':'text/plain; charset=utf-8','Cache-Control':'no-store'}});
  } else if (moved.has(path)) {
    result = Response.redirect(new URL(moved.get(path),url.origin),308);
  } else result = await env.ASSETS.fetch(request);
  return secureResponse(request,result,{preview});
}};

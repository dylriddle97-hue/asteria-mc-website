import {storeDispatch} from './paynow-store.mjs';
import {dispatch} from './public-api.mjs';
import {secureResponse} from './response-policy.mjs';
export default {async fetch(request, env) {
 const url=new URL(request.url);
 let result;
 // This separately configured entry point is always a preview, regardless
 // of hostname, inherited bindings, or provider credentials.
 if (url.pathname.startsWith('/api/store/')) result=await storeDispatch(request,{ASTERIA_ENV:'preview'});
 else if (url.pathname.startsWith('/api/')) result=await dispatch(request,env);
 else if (!['GET','HEAD'].includes(request.method)) result=new Response('Method not allowed',{status:405,headers:{Allow:'GET, HEAD'}});
 else if (url.pathname==='/robots.txt')result=new Response(request.method==='HEAD'?null:'User-agent: *\nDisallow: /\n',{headers:{'content-type':'text/plain; charset=utf-8','Cache-Control':'no-store'}});
 else result=await env.ASSETS.fetch(request);
 return secureResponse(request,result,{preview:true});
}};

import {storeDispatch} from './paynow-store.mjs';
import {dispatch} from './public-api.mjs';
export default {async fetch(request, env) {
 const url=new URL(request.url);
 if (url.pathname.startsWith('/api/store/')) return storeDispatch(request,env);
 if (url.pathname.startsWith('/api/')) return dispatch(request,env);
 if (!['GET','HEAD'].includes(request.method)) return new Response('Method not allowed',{status:405,headers:{Allow:'GET, HEAD'}});
 if (url.pathname==='/robots.txt')return new Response('User-agent: *\nDisallow: /\n',{headers:{'content-type':'text/plain; charset=utf-8','x-robots-tag':'noindex, nofollow'}});
 const response=await env.ASSETS.fetch(request);
 const headers=new Headers(response.headers);
 headers.set('X-Robots-Tag','noindex, nofollow');
 return new Response(response.body,{status:response.status,headers});
}};

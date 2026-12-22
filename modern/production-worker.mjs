import {dispatch} from './public-api.mjs';

const canonicalHost = 'asteriamc.com';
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

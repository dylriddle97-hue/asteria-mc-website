// Shared public static route policy. No authenticated data, cookies, user query or API forwarding.
export const LEGACY_REDIRECTS=Object.freeze({
 '/world':'https://atlas.asteriamc.com/',
 '/rankings':'/stats/',
 '/leaderboards':'/stats/',
 '/treasury':'/store/',
 '/account':'https://atlas.asteriamc.com/?view=account',
 '/players':'https://atlas.asteriamc.com/?view=account',
 '/players/profile':'https://atlas.asteriamc.com/?view=account',
 '/systems':'/codex/crafting/',
 '/armory':'/codex/weapons-and-armor/'
});
export const archiveDetail=url=>url.startsWith('/codex/')||url==='/interfaces/';
export const indexablePage=(url,listed,production)=>Boolean(production&&listed&&!archiveDetail(url)&&!Object.hasOwn(LEGACY_REDIRECTS,url.replace(/\/$/,'')));

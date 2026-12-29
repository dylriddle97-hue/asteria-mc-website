// Shared public static route policy. No authenticated data, cookies, user query or API forwarding.
// The Player Hub starts on My Account. The World Atlas has its own explicit address.
export const ACCOUNT_URL='https://atlas.asteriamc.com/?view=account';
export const ATLAS_URL='https://atlas.asteriamc.com/?view=map';
export const LEGACY_REDIRECTS=Object.freeze({
 '/community':'/',
 '/world':ATLAS_URL,
 '/rankings':'/stats/',
 '/leaderboards':'/stats/',
 '/treasury':'/store/',
 '/account':ACCOUNT_URL,
 '/players':ACCOUNT_URL,
 '/players/profile':ACCOUNT_URL,
 '/systems':'/codex/crafting/',
 '/armory':'/codex/weapons-and-armor/'
});
export const archiveDetail=url=>url.startsWith('/codex/')||url==='/interfaces/';
export const indexablePage=(url,listed,production)=>Boolean(production&&listed&&!archiveDetail(url)&&!Object.hasOwn(LEGACY_REDIRECTS,url.replace(/\/$/,'')));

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
 '/archive':'/discover/',
 '/codex':'/discover/',
 '/interfaces':'/discover/',
 '/systems':'/discover/',
 '/armory':'/discover/'
});
// The old RPG pages are gone from the site. Every address below /codex/ goes where /codex/ goes.
export const legacyTarget=path=>Object.hasOwn(LEGACY_REDIRECTS,path)?LEGACY_REDIRECTS[path]:/^\/(archive|codex|interfaces)\//.test(path)?LEGACY_REDIRECTS['/codex']:null;
export const indexablePage=(url,listed,production)=>Boolean(production&&listed&&!Object.hasOwn(LEGACY_REDIRECTS,url.replace(/\/$/,'')));

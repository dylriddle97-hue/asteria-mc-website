import fs from 'node:fs';
const providers=Object.freeze({
 'minecraftservers-org':{name:'MinecraftServers.org',base:'https://minecraftservers.org/vote/'},
 'minecraft-server-list-com':{name:'Minecraft Server List',base:'https://minecraft-server-list.com/server/'}
});
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// Generate only exact listing destinations. No user-supplied URL, account identity or tracking query.
export function listingUrl(provider,id){
 if(!Object.hasOwn(providers,provider)||typeof id!=='string'||!/^[1-9][0-9]{0,11}$/.test(id))throw new Error('Unsupported provider or listing ID');
 return providers[provider].base+id+(provider==='minecraft-server-list-com'?'/#vote':'');
}
export function validateVotingState(state){
 if(!state||Object.keys(state).sort().join(',')!=='listings,mode,rewards_enabled'||state.mode!=='GUIDE_ONLY'||state.rewards_enabled!==false||!Array.isArray(state.listings)||state.listings.length!==Object.keys(providers).length)throw new Error('Voting release remains guide-only');
 const seen=new Set();
 for(const entry of state.listings){
  if(!entry||Object.keys(entry).sort().join(',')!=='id,listing_id,status'||!Object.hasOwn(providers,entry.id)||seen.has(entry.id)||entry.status!=='UNPUBLISHED'||entry.listing_id!==null)throw new Error('Unpublished listing required');
  seen.add(entry.id);
 }
 return state;
}
const current=validateVotingState(JSON.parse(fs.readFileSync(new URL('./voting-state.json',import.meta.url),'utf8')));
export function renderVotingGuide(state){
 validateVotingState(state);
 return `<div class="wrap voting-shell">
 <header class="voting-hero"><div><p class="eyebrow">ASTERIA SMP · COMMUNITY</p><h1>Raise Asteria’s banner.</h1><p class="lede">In time, your votes will help fellow survival players discover our realm. For now, official voting is being prepared for launch.</p><div class="actions"><a class="button secondary" href="#voting-status">Check voting status</a><a class="button secondary" href="/community/">Community</a></div></div><div class="voting-seal"><svg viewBox="0 0 240 200" width="240" height="200" aria-hidden="true" focusable="false"><path d="M120 8 211 40v103l-91 48-91-48V40Z" fill="#1e3427" stroke="#b69b5e" stroke-width="2"/><path d="M120 19 199 47v88l-79 43-79-43V47Z" fill="none" stroke="#718363"/><path d="M71 92h98l13 22v49H58v-49Z" fill="#57684b" stroke="#c6a96a" stroke-width="3"/><path d="M58 114h124M94 105h52" stroke="#ddc58b" stroke-width="3"/><path d="m93 35 59 15-16 65-59-15Z" fill="#ebd9a7" stroke="#332f24" stroke-width="3"/><path d="m95 75 10 14 26-30" fill="none" stroke="#3b654a" stroke-width="6"/><path d="M120 8v14m0 157v12M29 40l12 7m158 0 12-7" stroke="#e4c583" stroke-width="3"/></svg><span>THE COMMUNITY BALLOT</span></div></header>
 <section class="voting-status-panel" id="voting-status" aria-labelledby="voting-status-title"><div><p class="eyebrow">CURRENT STATUS</p><h2 id="voting-status-title">Voting is not open yet.</h2><p>No Asteria server listing is published. No votes, claims, weekly payouts or voting rewards can be earned right now. The in-game <code>/vote</code> command currently says that voting is closed.</p></div><div class="voting-state"><span class="status">Guide only</span><strong>Not accepting votes</strong><small>Closed beta · rewards disabled</small></div></section>
 <section class="section" aria-labelledby="voting-directories"><p class="eyebrow">OFFICIAL DIRECTORIES</p><h2 id="voting-directories">Where voting will take place</h2><p class="muted">Only verified Asteria-specific listings will appear as voting links. These first two directories are being prepared; neither is available for voting yet.</p><div class="voting-provider-grid">${state.listings.map((p,i)=>`<article class="voting-provider"><div class="voting-provider-number" aria-hidden="true">0${i+1}</div><div><p class="eyebrow">PREPARING LISTING</p><h3>${esc(providers[p.id].name)}</h3><p>Awaiting listing publication and a verified voting connection.</p><span class="voting-disabled">Not available</span></div></article>`).join('')}</div></section>
 <section class="section" aria-labelledby="voting-how"><p class="eyebrow">WHEN VOTING OPENS</p><h2 id="voting-how">How it will work</h2><div class="voting-steps"><article><span>01</span><h3>Open a verified listing</h3><p>Use the official link from this page or <code>/vote</code> inside Asteria, once enabled.</p></article><article><span>02</span><h3>Vote once, as yourself</h3><p>Enter your own Minecraft username directly on the directory. Follow its voting limits and complete its human verification yourself.</p></article><article><span>03</span><h3>Check your progress in game</h3><p>When verified vote tracking opens, <code>/vote</code> will show your recorded progress. We will announce any separately approved rewards.</p></article></div></section>
 <section class="section voting-fair"><h2>Keep voting fair</h2><p>Never buy votes, automate ballots, use alternate accounts to bypass limits, or vote for another server in exchange for votes. Never enter your Minecraft password on a server directory. Asteria's website does not send your username or linked account information to voting sites.</p><div class="actions"><a class="button secondary" href="/rules/">Read the rules</a><a class="button secondary" href="/updates/">Development updates</a></div></section></div>`;
}
export const votingGuide=renderVotingGuide(current);
export const votingTeaser='<section class="section voting-teaser"><div><p class="eyebrow">SUPPORT THE REALM</p><h2>Voting guide</h2><p>Official voting is being prepared. See the current status and learn how voting will work when it opens.</p></div><a class="button secondary" href="/vote/">View voting guide</a></section>';

import {discordUrl} from './community-pages.mjs';
// Temporary announcement at the top of the home page.
// To take it down, set enabled to false. To reuse it, change the text below.
export const announcement=Object.freeze({
 enabled:true,
 title:'Want to play on Asteria?',
 text:'We’re in closed beta. Join our Discord, react with ✅ in #rules, then apply for the whitelist in #beta-application.',
 link:Object.freeze({href:discordUrl,label:'Apply on Discord'}),
});
export const announcementBar=(a=announcement)=>a.enabled?'<aside class="home-announcement" aria-label="Announcement"><p><strong>'+a.title+'</strong> <span>'+a.text+'</span></p><a class="button primary" href="'+a.link.href+'" referrerpolicy="no-referrer" rel="noreferrer">'+a.link.label+'</a></aside>':'';

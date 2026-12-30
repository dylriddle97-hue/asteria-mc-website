import {homeGrid} from './home-grid.mjs';
import {contentSecurityPolicy} from './response-policy.mjs';
import {ACCOUNT_URL,ATLAS_URL,LEGACY_REDIRECTS,indexablePage} from './site-routes.mjs';
import {storePage} from './store-page.mjs';
import {earnedCratesPage,earnedCrateTeaser,verifyKeyAssets} from './earned-crates-page.mjs';
import {bountiesSection,crownTypes,liveMarketSection,marketplaceAccessHero,marketplaceTradingSection,merchantsSection,townServicesSection} from './marketplace-access-page.mjs';
import {statsPage} from './stats-page.mjs';
import {votingGuide} from './voting-page.mjs';
import {joinPage,rulesPage,discoverPage,accountSteps,discordUrl} from './community-pages.mjs';
import {guidePage} from './guide-page.mjs';
import {privacyPage} from './privacy-page.mjs';
import {currentReleaseDate,currentReleaseLabel,currentReleaseNotes,previousReleaseDate,previousReleaseLabel,previousReleaseNotes} from './release-notes.mjs';
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
const production=process.argv.includes('--production');
const origin='https://asteriamc.com';
const src='site',out='dist';
fs.rmSync(out,{force:true,recursive:true});fs.mkdirSync(out);
verifyKeyAssets(src+'/assets');
// Artwork of the old RPG stays in the repository and is not published.
const archivedAssets=new Set(JSON.parse(fs.readFileSync('modern/archived-assets.json')).map(f=>path.join(src,'assets',f)));
fs.cpSync(src+'/assets',out+'/assets',{recursive:true,filter:f=>!archivedAssets.has(path.normalize(f))});
execFileSync('python',['modern/assets.py'],{stdio:'inherit'});
const a=(s)=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const css=fs.readFileSync('modern/theme.css');
const js=fs.readFileSync('modern/browser.js');
fs.writeFileSync(out+'/realm.css',css);fs.writeFileSync(out+'/realm.js',js);fs.copyFileSync('modern/stats-browser.js',out+'/stats-browser.js');fs.copyFileSync('modern/navigation.mjs',out+'/navigation.mjs');fs.copyFileSync('modern/snowfall.mjs',out+'/snowfall.mjs');fs.copyFileSync('modern/stats-history.mjs',out+'/stats-history.mjs');fs.copyFileSync('modern/marketplace-browser.mjs',out+'/marketplace-browser.mjs');fs.copyFileSync('modern/market-items.mjs',out+'/market-items.mjs');fs.copyFileSync('modern/store-browser.js',out+'/store-browser.js');fs.copyFileSync('modern/earned-crates-browser.mjs',out+'/earned-crates-browser.mjs');fs.copyFileSync('modern/earned-crates.json',out+'/earned-crates.json');
const badge=(t)=>'<span class="status">'+a(t)+'</span>';
const title=(k,h,p)=>'<header class="intro"><p class="eyebrow">'+a(k)+'</p><h1>'+a(h)+'</h1><p class="lede">'+a(p)+'</p></header>';
const button=(href,text,kind='secondary')=>'<a class="button '+kind+'" href="'+a(href)+'">'+a(text)+'</a>';
// PayNow requires its merchant-of-record policies in the shared footer of
// every page of a self-hosted storefront. Keep Asteria's own rules separate.
const paymentPolicies = '<div class="payment-policies"><p>Store powered by <a href="https://paynow.gg/">PayNow</a>, the merchant of record.</p><nav aria-label="PayNow payment policies"><a href="https://paynow.gg/legal/terms-of-use">Terms of Use</a><a href="https://paynow.gg/legal/buyer-agreement">User Agreement</a><a href="https://paynow.gg/legal/privacy-policy">Privacy Policy</a></nav></div>';
// The header button. The mark is Discord's own logo.
const discordButton='<a class="button primary nav-discord" href="'+a(discordUrl)+'" referrerpolicy="no-referrer" rel="noreferrer" aria-label="Join Discord"><svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true" focusable="false"><path d="M20.317 4.3698a19.7913 19.7913 0 00-4.8851-1.5152.0741.0741 0 00-.0785.0371c-.211.3753-.4447.8648-.6083 1.2495-1.8447-.2762-3.68-.2762-5.4868 0-.1636-.3933-.4058-.8742-.6177-1.2495a.077.077 0 00-.0785-.037 19.7363 19.7363 0 00-4.8852 1.515.0699.0699 0 00-.0321.0277C.5334 9.0458-.319 13.5799.0992 18.0578a.0824.0824 0 00.0312.0561c2.0528 1.5076 4.0413 2.4228 5.9929 3.0294a.0777.0777 0 00.0842-.0276c.4616-.6304.8731-1.2952 1.226-1.9942a.076.076 0 00-.0416-.1057c-.6528-.2476-1.2743-.5495-1.8722-.8923a.077.077 0 01-.0076-.1277c.1258-.0943.2517-.1923.3718-.2914a.0743.0743 0 01.0776-.0105c3.9278 1.7933 8.18 1.7933 12.0614 0a.0739.0739 0 01.0785.0095c.1202.099.246.1981.3728.2924a.077.077 0 01-.0066.1276 12.2986 12.2986 0 01-1.873.8914.0766.0766 0 00-.0407.1067c.3604.698.7719 1.3628 1.225 1.9932a.076.076 0 00.0842.0286c1.961-.6067 3.9495-1.5219 6.0023-3.0294a.077.077 0 00.0313-.0552c.5004-5.177-.8382-9.6739-3.5485-13.6604a.061.061 0 00-.0312-.0286zM8.02 15.3312c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9555-2.4189 2.157-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.9555 2.4189-2.1569 2.4189zm7.9748 0c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9554-2.4189 2.1569-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.946 2.4189-2.1568 2.4189Z"/></svg><span><span class="nav-discord-join">Join </span>Discord</span></a>';
const pages=[];
const structured=JSON.stringify({'@context':'https://schema.org','@type':'WebSite',name:'Asteria MC',url:origin+'/',inLanguage:'en',description:'Independent 18+ Minecraft Java survival multiplayer server with a whitelist and a player-led Crown economy.'});
function emit(url,heading,desc,html,{banner=heading,listing=true,trail=[],layout=''}={}){
 const canon=origin+url;
 const nav=[['/','Home'],['/discover/','Discover'],['/marketplace/','Marketplace'],['/store/','Store']];
 const siteNav=nav.map(([u,t])=>'<a href="'+u+'"'+(u==='/'?url==='/'?' aria-current="page"':'':url.startsWith(u)?' aria-current="'+(url===u?'page':'location')+'"':'')+'>'+t+'</a>').join('');
 const breadcrumbs=trail.length?'<nav class="crumb" aria-label="Breadcrumb"><ol><li><a href="/">Home</a></li>'+trail.map(([u,t])=>'<li><a href="'+a(u)+'">'+a(t)+'</a></li>').join('')+'<li aria-current="page">'+a(banner)+'</li></ol></nav>':'';
 const seoIndex=indexablePage(url,listing,production);
 const documentTitle=url==='/'?'Asteria MC | 18+ Minecraft Java SMP':heading+' | Asteria MC';
 const dest=url==='/'?'index.html':url.endsWith('/')?url.slice(1)+'index.html':url.slice(1);fs.mkdirSync(path.dirname(out+'/'+dest),{recursive:true});
 fs.writeFileSync(out+'/'+dest,`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#111b17"><title>${a(documentTitle)}</title><meta name="description" content="${a(desc)}"><link rel="canonical" href="${a(canon)}">${!seoIndex?'<meta name="robots" content="noindex, follow">':''}<meta property="og:type" content="website"><meta property="og:site_name" content="Asteria MC"><meta property="og:title" content="${a(documentTitle)}"><meta property="og:description" content="${a(desc)}"><meta property="og:url" content="${a(canon)}"><meta property="og:image" content="${origin}/assets/asteria-square.png"><meta property="og:image:alt" content="Asteria compass emblem"><meta property="og:image:width" content="1024"><meta property="og:image:height" content="1024"><meta name="twitter:card" content="summary"><meta name="twitter:title" content="${a(documentTitle)}"><meta name="twitter:description" content="${a(desc)}"><meta name="twitter:image" content="${origin}/assets/asteria-square.png"><meta name="twitter:image:alt" content="Asteria compass emblem"><link rel="icon" href="/assets/asteria-favicon.png"><link rel="stylesheet" href="/realm.css"><script type="module" src="/realm.js"></script>${url==='/marketplace/'?'<link rel="stylesheet" href="/assets/merchant-model/viewer.css?v=2"><script type="module" src="/assets/merchant-model/viewer.js?v=3"></script><script type="module" src="/marketplace-browser.mjs"></script>':''}${url==='/store/'?'<script type="module" src="/store-browser.js"></script>':''}${url==='/crates/'?'<script type="module" src="/earned-crates-browser.mjs"></script>':''}${url==='/'?'<script type="application/ld+json">'+structured+'</script>':''}</head><body><a class="skip" href="#main">Skip to content</a><header class="header"><div class="wrap navwrap"><a class="word nav-monogram" href="/" aria-label="Asteria home"><img src="/assets/asteria-nav-monogram.webp" srcset="/assets/web/asteria-nav-monogram-64.webp 64w, /assets/web/asteria-nav-monogram-128.webp 128w, /assets/asteria-nav-monogram.webp 192w" sizes="(max-width: 580px) 3rem, 3.75rem" width="192" height="192" alt=""><img class="nav-lettering" src="/assets/asteria-nav-lettering.webp" srcset="/assets/web/asteria-nav-lettering-144.webp 144w, /assets/web/asteria-nav-lettering-288.webp 288w, /assets/asteria-nav-lettering.webp 480w" sizes="(max-width: 580px) clamp(6.6rem, 33vw, 9rem), (max-width: 1200px) 10.5rem, 12.5rem" width="480" height="100" alt=""></a><button type="button" class="nav-toggle" aria-expanded="false" aria-controls="main-nav" hidden>Menu</button><nav id="main-nav" aria-label="Main navigation">${siteNav}</nav>${discordButton}</div></header><main id="main" tabindex="-1" class="${a(layout)}">${breadcrumbs}${html}</main><footer><div class="wrap footgrid"><div><strong>Asteria MC</strong><p>An independent Minecraft survival multiplayer server.</p></div><nav aria-label="More from Asteria"><a href="${ACCOUNT_URL}">Player Hub</a><a href="/guide/">New player guide</a><a href="/updates/">Updates</a><a href="/rules/">Rules</a><a href="/privacy/">Privacy</a><a href="/account-help/">Account help</a><a href="/store/">Store</a><a href="/stats/">Stats</a><a href="/vote/">Voting guide</a></nav><p>Not an official Minecraft service. Not approved by or associated with Mojang or Microsoft.</p>${paymentPolicies}</div></footer></body></html>`);
 if(listing)pages.push({url,heading,desc,indexable:seoIndex});
}
const section=(head,body)=>'<section class="section"><h2>'+a(head)+'</h2>'+body+'</section>';
const heroStatus=`<div class="realm-connect" data-copy-scope><div class="server-address"><code>play.asteriamc.com</code><button type="button" data-copy="play.asteriamc.com">Copy address</button></div><div class="status-line"><span class="status-mark" aria-hidden="true"></span><strong data-realm-state>Server status unavailable</strong><span data-player-count></span><span data-game-version>Java Edition</span></div><span class="copy-feedback" role="status" aria-live="polite"></span></div>`;
const winterBackdrop='<div class="winter-air" aria-hidden="true"><span></span><span></span><span></span></div>';
const earlierSmpNotes=[
 ['smp-shops','Live','The first Crown merchants','Farmer, Fisher and Miner opened the market, each buying three items at a time.'],
 ['smp-coins','Live','Banking','Physical Crowns can be banked at the Banker.'],
 ['smp-atlas','Live','Your Player Hub','Link your Minecraft account once to open World Atlas and My Account in the same workspace.']
];
emit('/','Asteria SMP','Asteria is an independent 18+ Minecraft Java SMP with a private World Atlas and a player-led Crown economy. Access is currently whitelisted.',homeGrid(heroStatus,winterBackdrop),{layout:'portal-main'});
emit('/discover/','Discover Asteria','Explore the Asteria survival multiplayer realm, private map and Crown economy.',discoverPage(earnedCrateTeaser));
emit('/play/','How to join Asteria','How to connect to the 18+ Asteria Minecraft Java server.',joinPage(heroStatus));
emit('/guide/','New player guide','The complete step-by-step guide for new Asteria players: joining, first night, homes, Crowns, merchants, Auction House, Astralite, crates and every command.',guidePage(heroStatus));
const list=(values,fn)=>'<ul class="rows">'+values.map(v=>'<li>'+fn(v)+'</li>').join('')+'</ul>';
emit('/account-help/','Open your Player Hub','Learn how to open your private Asteria Player Hub after joining the server and control public statistics.',`<div class="wrap narrow">${title('PRIVATE PLAYER RECORD','Open your Player Hub','Join the server, press Escape and choose Server Links to open your private Player Hub. Your public gameplay rankings are separate from your private account.')}${accountSteps}<div class="actions">${button(ACCOUNT_URL,'Open My Account','primary')}${button(ATLAS_URL,'Open World Atlas')}</div><p class="notice">Your private bank and map location stay private. All trading happens in the game.</p>${button('/privacy/','Read our privacy information')}</div>`);
emit('/stats/','Server Statistics','Live public SMP gameplay statistics, rankings and player records.',statsPage,{listing:true});
emit('/marketplace/','Asteria Marketplace','Learn how Crowns, merchants, the Auction House and bounties work on the Asteria Minecraft server, and see live listings and offers.',`<div class="wrap marketplace-shell">${marketplaceAccessHero}<section class="section" id="crowns"><h2>Physical Crowns &amp; banking</h2>${badge('Live')}${crownTypes}</section>${merchantsSection(badge('Live'))}${marketplaceTradingSection(badge('Live'))}${liveMarketSection}${bountiesSection(badge('Not open yet'))}${townServicesSection}</div>`);
emit('/store/','Asteria Store','See the five Asteria crate keys, their prices and the chance of every reward.',storePage);
emit('/vote/','Asteria Voting Guide','Current voting availability and how to support the realm once official voting opens.',votingGuide,{listing:false});
emit('/crates/','Asteria Crates','The five Asteria crates: every reward, its chance, what it does and how to get keys.',earnedCratesPage,{listing:false,trail:[['/discover/','Discover']],banner:'Crates'});
const releaseNote=({id,status,title:h,summary,href,cta})=>'<article class="dispatch-entry" id="'+a(id)+'">'+badge(status)+'<h3>'+a(h)+'</h3><p>'+a(summary)+'</p>'+button(href,cta)+'</article>';
emit('/updates/','Asteria Updates','Read the latest news about the Asteria server and website.',`<div class="wrap narrow">${title('NEWS','Updates','What is new on the server and the website.')}<section class="section"><h2><time datetime="${currentReleaseDate}">${a(currentReleaseLabel)}</time> · SMP</h2><p class="muted">You need a place on the whitelist to join.</p>${list(currentReleaseNotes,releaseNote)}</section><section class="section"><h2><time datetime="${previousReleaseDate}">${a(previousReleaseLabel)}</time> · SMP</h2>${list(previousReleaseNotes,releaseNote)}</section>${section('December 21, 2026 · earlier SMP notes',list(earlierSmpNotes,([id,status,h,t])=>'<article class="dispatch-entry" id="'+id+'">'+badge(status)+'<h3>'+a(h)+'</h3><p>'+a(t)+'</p></article>'))}</div>`);
emit('/rules/','Asteria Rules','Community, fair-play, privacy, safety and gameplay rules for the 18+ Asteria Minecraft server.',rulesPage);
emit('/privacy/','Privacy Policy','How Asteria handles personal information on the website, the Player Hub, the Minecraft server, the PayNow store and Discord.',privacyPage);
emit('/404.html','Page not found','This Asteria page does not exist.',`<div class="wrap narrow">${title('404','Page not found','That address doesn’t point to an Asteria page. Start again from home, or see how to join the server.')}${button('/','Go home','primary')} ${button('/play/','How to join')}</div>`,{listing:false});
for(const [old,url] of Object.entries(LEGACY_REDIRECTS)){
 const dest=out+old;fs.mkdirSync(dest,{recursive:true});
 fs.writeFileSync(dest+'/index.html',`<!doctype html><html lang="en"><meta charset="utf-8"><title>Page moved | Asteria MC</title><meta name="robots" content="noindex"><link rel="canonical" href="${new URL(url,origin).href}"><p>This page has moved to <a href="${url}">${url}</a>.</p><footer>${paymentPolicies}</footer></html>`);
}
const write=(target,obj)=>{fs.mkdirSync(path.dirname(out+'/'+target),{recursive:true});fs.writeFileSync(out+'/'+target,JSON.stringify(obj));};
write('data/page-inventory.json',pages);
const sitemap=pages.filter(p=>p.indexable).map(p=>'<url><loc>'+a(origin+p.url)+'</loc></url>').join('\n');
fs.writeFileSync(out+'/sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+sitemap+'\n</urlset>\n');
fs.writeFileSync(out+'/robots.txt',production?'User-agent: *\nAllow: /\nSitemap: '+origin+'/sitemap.xml\n':'User-agent: *\nDisallow: /\n');
fs.writeFileSync(out+'/_headers',`/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=()
  X-Frame-Options: DENY
  Content-Security-Policy: ${contentSecurityPolicy}
${production?'':'  X-Robots-Tag: noindex, nofollow\n'}
/assets/web/*
  Cache-Control: public, max-age=86400
`);
console.log(`Built ${pages.length} accessible content routes (${pages.filter(p=>p.indexable).length} indexable).`);

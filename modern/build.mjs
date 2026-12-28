import {homeGrid} from './home-grid.mjs';
import {contentSecurityPolicy} from './response-policy.mjs';
import {ACCOUNT_URL,ATLAS_URL,LEGACY_REDIRECTS,archiveDetail,indexablePage} from './site-routes.mjs';
import {storePage} from './store-page.mjs';
import {earnedCratesPage,earnedCrateTeaser,verifyKeyAssets} from './earned-crates-page.mjs';
import {marketplaceAccessHero,marketplaceTradingSection} from './marketplace-access-page.mjs';
import {statsPage} from './stats-page.mjs';
import {votingGuide,votingTeaser} from './voting-page.mjs';
import {communityPage,joinPage,rulesPage,discoverPage,accountSteps} from './community-pages.mjs';
import {currentReleaseDate,currentReleaseLabel,currentReleaseNotes,previousReleaseDate,previousReleaseLabel,previousReleaseNotes,homeReleaseNotes} from './release-notes.mjs';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import {execFileSync} from 'node:child_process';
import {topics,guides,dungeons,rankingMetrics,storeCategories} from './design-data.mjs';
const production=process.argv.includes('--production');
const origin='https://asteriamc.com';
const src='site',out='dist';
fs.rmSync(out,{force:true,recursive:true});fs.mkdirSync(out);
verifyKeyAssets(src+'/assets');
fs.cpSync(src+'/assets',out+'/assets',{recursive:true});
execFileSync('python',['modern/assets.py'],{stdio:'inherit'});
const spritePath='/assets/sprites/';
const sprites=new Set();
fs.mkdirSync(out+spritePath,{recursive:true});
for (const kind of ['skills','mastery','magika','ui']) {
 for (const [f,b] of Object.entries(JSON.parse(fs.readFileSync('modern/sprites-'+kind+'.json')))) {
  if (!/^[a-z0-9_-]+\.png$/.test(f)) throw new Error('Invalid sprite filename');
  fs.writeFileSync(out+spritePath+f,Buffer.from(b,'base64'));
  sprites.add(f);
 }
}
const icon=f=>sprites.has(f)?'<img class="pixel-icon" src="'+spritePath+f+'" width="32" height="32" loading="lazy" alt="">':'';
const requiredIcon=f=>{
 const markup=icon(f);
 if(!markup)throw new Error('Missing required skill icon: '+f);
 return markup;
};
const assets=JSON.parse(fs.readFileSync(out+'/asset-inventory.json'));
const roomSource='modern/room-art';
const roomOutput='/assets/roomsets/';
const roomArt=new Set();
fs.mkdirSync(out+roomOutput,{recursive:true});
for(const file of fs.readdirSync(roomSource).sort()){
 for(const [id,encoded] of Object.entries(JSON.parse(fs.readFileSync(roomSource+'/'+file)))){
  if(!/^asteria_roomsets_[a-z0-9_]+-(front|back)$/.test(id)||roomArt.has(id))throw new Error('Invalid or duplicate room model '+id);
  const url=roomOutput+id+'.webp';
  const bytes=Buffer.from(encoded,'base64');
  fs.writeFileSync(out+url,bytes);
  assets[url]={width:370,height:300,bytes:bytes.length,mode:'RGB',variants:[]};
  roomArt.add(id);
 }
}
if(roomArt.size!==100)throw new Error('Room art is incomplete');
fs.writeFileSync(out+'/asset-inventory.json',JSON.stringify(assets,null,2)+'\n');
const data={window:{}};
for(const n of ['codex','rank','systems'])vm.runInNewContext(fs.readFileSync(src+'/'+n+'-data.js','utf8'),data);
const {ASTERIA_SKILLS:skills,ASTERIA_OVERALL_RANKS:ranks,ASTERIA_RUNE_RECIPES:runes,ASTERIA_RUNECRAFTING:runecrafting,ASTERIA_FURNITURE:furniture}=data.window;
const planned=JSON.parse(fs.readFileSync('modern/registry.json'));
const recipes=fs.readFileSync('modern/construction.tsv','utf8').trim().split('\n').slice(1).map(l=>{const[tier,category,id,name,craft,place,mat]=l.split('\t');return {tier:Number(tier),category,id,name,craft:Number(craft),place:Number(place),materials:mat.split(',').map(s=>s.split(':')),status:'Tested in staging'};});
const a=(s)=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const human=(s)=>String(s).replaceAll('—',';').replaceAll('–',' to ');
const key=(s)=>String(s).normalize('NFKD').toLowerCase().replace(/['’]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const cap=(s)=>String(s).toLowerCase().replaceAll('_',' ').replace(/^./,c=>c.toUpperCase());
const css=fs.readFileSync('modern/theme.css');
const js=fs.readFileSync('modern/browser.js');
fs.writeFileSync(out+'/realm.css',css);fs.writeFileSync(out+'/realm.js',js);fs.copyFileSync('modern/stats-browser.js',out+'/stats-browser.js');fs.copyFileSync('modern/navigation.mjs',out+'/navigation.mjs');fs.copyFileSync('modern/snowfall.mjs',out+'/snowfall.mjs');fs.copyFileSync('modern/stats-history.mjs',out+'/stats-history.mjs');fs.copyFileSync('modern/store-browser.js',out+'/store-browser.js');fs.copyFileSync('modern/earned-crates-browser.mjs',out+'/earned-crates-browser.mjs');fs.copyFileSync('modern/earned-crates.json',out+'/earned-crates.json');
const badge=(t)=>'<span class="status">'+a(t)+'</span>';
const title=(k,h,p)=>'<header class="intro"><p class="eyebrow">'+a(k)+'</p><h1>'+a(h)+'</h1><p class="lede">'+a(p)+'</p></header>';
const button=(href,text,kind='secondary')=>'<a class="button '+kind+'" href="'+a(href)+'">'+a(text)+'</a>';
const art=(url,alt,cls='plate',opts={})=>{
 const m=assets[url];if(!m)throw new Error('Unknown image '+url);
 const set=m.variants.map(v=>v.path+' '+v.width+'w').join(', ');
 return '<img class="'+cls+'" src="'+a(m.variants.at(1)?.path??url)+'" '+(set?'srcset="'+a(set)+'" sizes="'+a(opts.sizes??'(max-width: 650px) 92vw, (max-width: 1000px) 46vw, 520px')+'" ':'')+'width="'+m.width+'" height="'+m.height+'" alt="'+a(alt)+'" loading="'+(opts.eager?'eager':'lazy')+'" decoding="async">';
};
const figure=(url,alt,caption)=>'<figure class="exhibit"><a href="'+a(url)+'">'+art(url,alt,'plate',{sizes:'(max-width: 730px) 92vw, 720px'})+'</a><figcaption>'+a(caption)+' · <a href="'+a(url)+'">View full image</a></figcaption></figure>';
// PayNow requires its merchant-of-record policies in the shared footer of
// every page of a self-hosted storefront. Keep Asteria's own rules separate.
const paymentPolicies = '<div class="payment-policies"><p>Store powered by <a href="https://paynow.gg/">PayNow</a>, the merchant of record.</p><nav aria-label="PayNow payment policies"><a href="https://paynow.gg/legal/terms-of-use">Terms of Use</a><a href="https://paynow.gg/legal/buyer-agreement">User Agreement</a><a href="https://paynow.gg/legal/privacy-policy">Privacy Policy</a></nav></div>';
const pages=[];
const structured=JSON.stringify({'@context':'https://schema.org','@type':'WebSite',name:'Asteria MC',url:origin+'/',inLanguage:'en',description:'Independent 18+ Minecraft Java survival multiplayer server in a whitelisted closed beta with a player-led Crown economy.'});
function emit(url,heading,desc,html,{banner=heading,listing=true,trail=[],layout=''}={}){
 const canon=origin+url;
 const nav=[['/','Home'],['/discover/','Discover'],[ACCOUNT_URL,'Player Hub'],['/stats/','Stats'],['/marketplace/','Marketplace'],['/community/','Community'],['/store/','Store'],['/archive/','Codex archive']];
 const siteNav=nav.map(([u,t])=>'<a href="'+u+'"'+(u==='/'?url==='/'?' aria-current="page"':'':url.startsWith(u)?' aria-current="'+(url===u?'page':'location')+'"':'')+'>'+t+'</a>').join('');
 const breadcrumbs=trail.length?'<nav class="crumb" aria-label="Breadcrumb"><ol><li><a href="/">Home</a></li>'+trail.map(([u,t])=>'<li><a href="'+a(u)+'">'+a(t)+'</a></li>').join('')+'<li aria-current="page">'+a(banner)+'</li></ol></nav>':'';
 const archived=archiveDetail(url);
 const seoIndex=indexablePage(url,listing,production);
 const documentTitle=url==='/'?'Asteria MC | 18+ Minecraft Java SMP':archived?heading+' | Archived RPG | Asteria MC':heading+' | Asteria MC';
 const metadataDesc=archived?'Archived RPG reference, not current SMP. '+desc:desc;
 const archiveNotice=archived?'<aside class="archive-notice wrap" aria-label="Archived RPG reference"><strong>Archived RPG reference</strong> These designs and guides describe the earlier Asteria RPG project, not the current survival server. <a href="/discover/">Explore the SMP instead.</a></aside>':'';
 const dest=url==='/'?'index.html':url.endsWith('/')?url.slice(1)+'index.html':url.slice(1);fs.mkdirSync(path.dirname(out+'/'+dest),{recursive:true});
 fs.writeFileSync(out+'/'+dest,`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#111b17"><title>${a(documentTitle)}</title><meta name="description" content="${a(metadataDesc)}"><link rel="canonical" href="${a(canon)}">${!seoIndex?'<meta name="robots" content="noindex, follow">':''}<meta property="og:type" content="website"><meta property="og:site_name" content="Asteria MC"><meta property="og:title" content="${a(documentTitle)}"><meta property="og:description" content="${a(metadataDesc)}"><meta property="og:url" content="${a(canon)}"><meta property="og:image" content="${origin}/assets/asteria-square.png"><meta property="og:image:alt" content="Asteria compass emblem"><meta property="og:image:width" content="1024"><meta property="og:image:height" content="1024"><meta name="twitter:card" content="summary"><meta name="twitter:title" content="${a(documentTitle)}"><meta name="twitter:description" content="${a(metadataDesc)}"><meta name="twitter:image" content="${origin}/assets/asteria-square.png"><meta name="twitter:image:alt" content="Asteria compass emblem"><link rel="icon" href="/assets/asteria-favicon.png"><link rel="stylesheet" href="/realm.css"><script type="module" src="/realm.js"></script>${url==='/marketplace/'?'<link rel="stylesheet" href="/assets/merchant-model/viewer.css?v=2"><script type="module" src="/assets/merchant-model/viewer.js?v=2"></script>':''}${url==='/store/'?'<script type="module" src="/store-browser.js"></script>':''}${url==='/crates/'?'<script type="module" src="/earned-crates-browser.mjs"></script>':''}${url==='/'?'<script type="application/ld+json">'+structured+'</script>':''}</head><body><a class="skip" href="#main">Skip to content</a><header class="header"><div class="wrap navwrap"><a class="word nav-monogram" href="/" aria-label="Asteria home"><img src="/assets/asteria-nav-monogram.webp" srcset="/assets/web/asteria-nav-monogram-64.webp 64w, /assets/web/asteria-nav-monogram-128.webp 128w, /assets/asteria-nav-monogram.webp 192w" sizes="(max-width: 580px) 3rem, 3.75rem" width="192" height="192" alt=""><img class="nav-lettering" src="/assets/asteria-nav-lettering.webp" srcset="/assets/web/asteria-nav-lettering-144.webp 144w, /assets/web/asteria-nav-lettering-288.webp 288w, /assets/asteria-nav-lettering.webp 480w" sizes="(max-width: 360px) 4.5rem, (max-width: 580px) clamp(5.8rem, 27vw, 7.15rem), (max-width: 1060px) 7rem, 8.25rem" width="480" height="100" alt=""></a><button type="button" class="nav-toggle" aria-expanded="false" aria-controls="main-nav" hidden>Menu</button><nav id="main-nav" aria-label="Main navigation">${siteNav}</nav>${button('/play/','Play Now','primary nav-play')}</div></header><main id="main" tabindex="-1" class="${a(layout)}">${breadcrumbs}${archiveNotice}${html}</main><footer><div class="wrap footgrid"><div><strong>Asteria MC</strong><p>An independent Minecraft survival multiplayer server in closed beta.</p></div><nav aria-label="More from Asteria"><a href="/updates/">Updates</a><a href="/rules/">Rules</a><a href="/privacy/">Privacy</a><a href="/account-help/">Account help</a><a href="/store/">Store</a><a href="/stats/">Leaderboards</a><a href="/vote/">Voting guide</a><a href="/archive/">Codex archive</a></nav><p>Not affiliated with Mojang or Microsoft.</p>${paymentPolicies}</div></footer></body></html>`);
 if(listing)pages.push({url,heading,desc,indexable:seoIndex});
}
const section=(head,body,{headingIcon=''}={})=>'<section class="section"><h2'+(headingIcon?' class="mastery-heading"':'')+'>'+headingIcon+a(head)+'</h2>'+body+'</section>';
const heroStatus=`<div class="realm-connect" data-copy-scope><div class="server-address"><code>play.asteriamc.com</code><button type="button" data-copy="play.asteriamc.com">Copy address</button></div><div class="status-line"><span class="status-mark" aria-hidden="true"></span><strong data-realm-state>Server status unavailable</strong><span data-player-count></span><span data-game-version>Java Edition</span></div><span class="copy-feedback" role="status" aria-live="polite"></span></div>`;
// Decorative icons come from the approved Asteria Drive asset pack and Codex sheet.
const realmSymbols={
 "combat": "skills-combat.png",
 "dungeons": "skills-dungeoneering.png",
 "magika": "skills-magika.png",
 "construction": "skills-construction.png",
 "exploration": "skills-exploration.png",
 "progression": "mastery-mastery_tier_1.png",
 "codex": "skills-enchanting.png",
 "commerce": "skills-commerce.png",
 "store": "ui-vault_chest.png",
 "community": "ui-community_crest.png",
 "next": "ui-next_page.png"
};
const emblem=(id,cls='realm-emblem')=>{
 const file=realmSymbols[id];
 if(!sprites.has(file))throw new Error('Missing Asteria symbol: '+id);
 const [w,h]=id==='community'?[101,106]:[32,32];
 return '<img class="'+cls+'" src="'+spritePath+file+'" width="'+w+'" height="'+h+'" alt="">';
};
const gateway=[
 ['/codex/dungeons/','Explore Asteria','Browse the Atlas and find your next adventure.','dungeons','The world'],
 ['/codex/disciplines/','Character Progression','See what each discipline teaches and when new options unlock.','progression','Your character'],
 ['/codex/','The Codex','Find recipes, ranks, items, and guides in one searchable library.','codex','Reference'],
 ['/community/','Community','Find the development updates and community links.','community','The realm'],
 ['/marketplace/','Marketplace','Learn about the linked private market and in-game trading.','commerce','Player trade'],
 ['/store/','Store','Browse official offers and the current store status.','store','Support Asteria'],
];
function card([url,name,copy,id,label]){
 return '<article class="gateway-card"><a href="'+url+'"><span class="gateway-icon">'+emblem(id)+'</span><div><p class="eyebrow">'+a(label)+'</p><h3>'+a(name)+'</h3><p>'+a(copy)+'</p></div>'+emblem('next','gateway-arrow')+'</a></article>';
}
const winterBackdrop='<div class="winter-air" aria-hidden="true"><span></span><span></span><span></span></div>';
const paths=[
 ['dungeons','01','Dungeons','The Atlas','Below the old roads','Bring a party or go alone. In staged Atlas encounters, clearing a room opens the next iron gate.','/codex/dungeons/','Explore the Atlas'],
 ['magika','02','Magika','The Spellbook','Follow the spell tree','Learn how mana, runes, and spell unlocks fit together before choosing your next branch.','/codex/magika/','Open the Magika guide'],
 ['construction','03','Construction','The Mason’s Bench','Make it a home','Build a cottage piece by piece, then work up to the furnishings of a great hall. Pattern pages show the materials and level each piece needs.','/codex/furniture-and-decoration/','Browse furniture patterns'],
 ['exploration','04','Exploration','The Wayfarer','Find your next waystone','Discover the routes that link Asteria. The Exploration guide explains waystones, travel and personal caches.','/codex/exploration/','Read the Exploration guide'],
];
const plateDetails={
 dungeons:['Atlas encounters',dungeons.length+' dungeons','From Emberglass Warrens to Stormvault Catacombs','Tested in staging'],
 magika:['The spellbook','Mana and runes','Learn the costs before choosing your next spell.','Magika guide'],
 construction:['The pattern book',recipes.length+' patterns',new Set(recipes.map(r=>r.tier)).size+' milestones, from cottage furniture to masterworks','Tested in staging'],
 exploration:['The wayfarer’s guide','Roads and waystones','Learn how discovery, travel, and personal caches work.','Exploration guide']
};
function fieldPlate(id,num){
 const [k,h,p,status]=plateDetails[id];
 return '<div class="field-plate field-'+id+'"><div class="field-plate-top"><span>'+a(k)+'</span><span aria-hidden="true">'+num+'</span></div><div class="field-engraving">'+emblem(id)+'</div><div class="field-plate-copy"><p class="field-title">'+a(h)+'</p><p>'+a(p)+'</p>'+badge(status)+'</div></div>';
}
const realmExplorer='<section class="realm-explorer section" data-realm-explorer aria-labelledby="realm-explorer-title"><div class="realm-explorer-intro"><p class="eyebrow">FIELD GUIDE</p><h2 id="realm-explorer-title">Choose your path</h2><p>Find a first adventure, a new craft, or a reason to leave the road.</p></div><div class="realm-path-controls" role="group" aria-label="Choose a field guide preview" hidden>'+paths.map(([id,num,name],i)=>'<button type="button" data-path="'+id+'" aria-controls="path-'+id+'" aria-pressed="'+(i===0)+'"><span aria-hidden="true">'+num+'</span>'+a(name)+'</button>').join('')+'</div>'+paths.map(([id,num,name,k,h,p,url,link])=>'<article class="realm-path" id="path-'+id+'" data-path-panel><div class="realm-path-copy"><p class="eyebrow">'+a(k)+'</p><h3>'+a(h)+'</h3><p>'+a(p)+'</p>'+button(url,link)+'</div>'+fieldPlate(id,num)+'</article>').join('')+'</section>';
const earlierSmpNotes=[
 ['smp-shops','OP beta','Three Crown merchants','Farmer, Fisher and Miner offer three daily buy orders each. Merchant trading is enabled for operators in the main world; public trading remains closed.'],
 ['smp-coins','OP beta','Banking and bounty board','Physical Crowns can be banked at the Banker. The bounty board supports Crown-funded bounties, refunds and payout collection for operator testing.'],
 ['smp-atlas','Live','Your Player Hub','Link your Minecraft account once to open World Atlas and My Account in the same workspace.']
];
const fieldNotes=[
 ['winter-field-guide','Website','A winter field guide','Explore four ways to play from the homepage beneath the winter snowfall.'],
 ['construction-patterns','Tested in staging','A hundred ways to furnish a room','Ten Construction classes now have ten patterns each in staging.'],
 ['atlas-encounters','Tested in staging','Past the next iron gate','Private Atlas tests covered room gates, encounter access, and separate cache rewards.'],
 ['codex-browsing','Website','A Codex built for browsing','The web Codex separates tested features from planned unlocks and includes full-size artwork.']
];
const fieldDispatch='<section class="realm-dispatch section" aria-labelledby="dispatch-title"><div class="realm-dispatch-head"><div><p class="eyebrow">FROM THE REALM</p><h2 id="dispatch-title">Field Notes</h2><p class="muted">Latest update: <time datetime="'+currentReleaseDate+'">'+a(currentReleaseLabel)+'</time></p></div>'+button('/updates/','All updates')+'</div><ul>'+homeReleaseNotes.map(({id,status,title:h,summary})=>'<li>'+badge(status)+'<div><h3><a href="/updates/#'+a(id)+'">'+a(h)+'</a></h3><p>'+a(summary)+'</p></div></li>').join('')+'</ul></section>';
const quickJoin='<section class="realm-join section" aria-labelledby="realm-join-title"><div><p class="eyebrow">MINECRAFT JAVA</p><h2 id="realm-join-title">Enter Asteria</h2><p>Only whitelisted accounts can join the closed beta.</p><div data-copy-scope><div class="server-address"><code>play.asteriamc.com</code><button type="button" data-copy="play.asteriamc.com">Copy address</button></div><span class="copy-feedback" role="status" aria-live="polite"></span></div></div><div><ol><li>Open Multiplayer in Minecraft Java.</li><li>Choose Add Server and paste the address.</li><li>Join Asteria and accept the resource pack.</li></ol>'+button('/play/','Full join guide')+'</div></section>';
const features=[
 ['Skills and mastery','Learn a discipline, then check which milestone rewards are available.','/codex/mastery/'],
 ['Dungeons and exploration','Explore instanced encounters and discover destinations through waystones.','/codex/dungeons/'],
 ['Custom furniture','Furnish a cottage, workshop, chapel, or observatory as Construction progresses.','/codex/furniture-and-decoration/'],
 ['Weapons and equipment','See the gear taking shape and the recipes that have passed staging tests.','/codex/weapons-and-armor/'],
 ['Magika and Prayer','Follow the spell tree or learn how altar offerings support blessings.','/codex/magika/'],
 ['Player economy','Learn how Commerce and the in-game market fit together.','/codex/economy-and-commerce/'],
 ['Chapters and leagues','See the plan for seasonal competition and land stewardship.','/codex/leagues-and-chapters/'],
];
const homeSystemFeatures=[
 ['survival','construction','Closed beta','Make a life in Asteria','Build, gather, explore and choose how to play in our shared survival world.','/play/'],
 ['atlas','exploration','Live · private','Player Hub','Your private account comes first, with your exploration and activity. Your map of discovered terrain is one tab away.',ACCOUNT_URL],
 ['bank','commerce','OP beta','Crowns and the Banker','Carry physical Crowns or store them at the Banker. Deposited Crowns stay safe if you die.','/marketplace/#crowns'],
 ['merchants','store','OP beta','Village merchants','Farmers, fishers and miners buy a small rotating selection of resources each day.','/marketplace/#merchants'],
 ['bounties','combat','OP beta','Bounty board','Fund bounties with carried Crowns and collect eligible payouts in-game.','/marketplace/#bounties'],
 ['market','commerce','Linked beta preview','Player marketplace','Eligible linked accounts can browse the live server snapshot. Purchases and bids stay in Minecraft.','/marketplace/'],
];
const homeFeatures='<section class="section realm-features" aria-labelledby="realm-features-title">'+
 '<div class="realm-features-head"><div><p class="eyebrow">LIFE IN ASTERIA</p><h2 id="realm-features-title">Explore the realm</h2>'+
 '<p>Simple survival, a player-led economy, and a private map. The labels distinguish live features from operator testing and planned additions.</p></div>'+button('/discover/','Explore the SMP')+'</div>'+
 '<ul class="realm-feature-grid">'+homeSystemFeatures.map(([id,icon,category,h,p,u],i)=>'<li><a class="realm-feature'+(i===0?' featured':'')+'" href="'+a(u)+'">'+
 '<div class="realm-feature-top"><span class="realm-feature-seal">'+emblem(icon)+'</span>'+emblem('next','realm-feature-arrow')+'</div>'+
 '<div class="realm-feature-text"><p class="eyebrow">'+a(category)+'</p><h3 id="home-feature-'+id+'">'+a(h)+'</h3><p id="home-feature-copy-'+id+'">'+a(p)+'</p></div>'+
 '</a></li>').join('')+'</ul></section>';
const artGallery=[
 {id:'royal-hall',title:'Royal Hall',description:'A red velvet throne, candlelit banquet table, and embroidered screen on a stone platform.',href:'/codex/furniture-and-decoration/',action:'Browse furniture'},
 {id:'dungeon-and-shrine',title:'Dungeon and Shrine',description:'A candlelit stone altar, iron cage, blue rune pillar, and armor stand.',href:'/codex/dungeons/',action:'Explore the Dungeon Atlas'},
 {id:'market-plaza',title:'Market Plaza',description:'A striped market stall, lantern, fountain, and bench on a paved square.',href:'/codex/economy-and-commerce/',action:'Read about Commerce'},
];
const realmArt='<section class="realm-art section" aria-labelledby="realm-art-title"><div class="realm-art-heading"><div><p class="eyebrow">CONCEPT ART</p><h2 id="realm-art-title">Scenes from Asteria</h2></div><p>Concept art from the archived RPG project, not a promise of live SMP builds.</p></div><div class="realm-art-layout">'+artGallery.map(o=>'<figure class="realm-art-piece"><img src="/assets/realm-art/'+o.id+'-768.webp" srcset="/assets/realm-art/'+o.id+'-360.webp 360w, /assets/realm-art/'+o.id+'-768.webp 768w" sizes="(max-width: 580px) calc(100vw - 1.55rem), (max-width: 1260px) 30vw, 400px" alt="'+a(o.description)+'" width="768" height="432" loading="lazy" decoding="async"><figcaption><h3>'+a(o.title)+'</h3><a href="'+o.href+'">'+a(o.action)+'</a></figcaption></figure>').join('')+'</div></section>';
const marketConcept='<section class="section smp-market-art" aria-label="Market plaza design concept"><img src="/assets/realm-art/market-plaza-768.webp" srcset="/assets/realm-art/market-plaza-360.webp 360w, /assets/realm-art/market-plaza-768.webp 768w" sizes="(max-width: 580px) 92vw, 44vw" alt="Concept art of a lantern-lit medieval market plaza" width="768" height="432" loading="lazy" decoding="async"><div><p class="eyebrow">PLAYER ECONOMY · CONCEPT ART</p><h2>Trade with purpose</h2><p>NPCs buy a limited selection of gathered resources; the wider market is designed around trading with other players.</p>'+button('/marketplace/','How Crowns work')+'</div></section>';
emit('/','Asteria SMP','Asteria is an independent 18+ Minecraft Java SMP with a private World Atlas and a player-led Crown economy. Access is currently whitelisted.',homeGrid(heroStatus,fieldDispatch,winterBackdrop,homeFeatures,marketConcept,quickJoin),{layout:'portal-main'});
emit('/discover/','Discover Asteria','Explore the Asteria survival multiplayer realm, private map and Crown economy.',discoverPage(earnedCrateTeaser));
emit('/archive/','Asteria RPG Archive','Historical guides and designs from the earlier Asteria RPG project.',`<div class="wrap">${title('HISTORICAL REFERENCE','Asteria RPG archive','The earlier medieval RPG project has been archived. The active Asteria server is now survival multiplayer.')}${realmArt}${realmExplorer}${section('Archived reference library','<div class="gateways">'+gateway.map(card).join('')+'</div>')}${button('/codex/','Open searchable Codex','primary')} ${button('/discover/','Back to the current SMP')}</div>`);
emit('/play/','How to join Asteria','Closed-beta connection instructions for the 18+ Asteria Minecraft Java server.',joinPage(heroStatus));
emit('/community/','Asteria Community','Find Asteria development news, Discord, and the upcoming linked-member forum.',communityPage(votingTeaser));
const index=[], codexTrail=[['/codex/','Codex']];
const catalog=new Map(topics.map(([slug,name,description])=>[slug,{slug,name,description,href:'/codex/'+slug+'/'}]));
const entry=(url,title,summary,category,status='')=>index.push({url,title,summary,category,status});
const codexGroups=[
 ['first-steps','First steps','Find your bearings before your first login.','exploration',['getting-started','character-record','commands-and-help']],
 ['character-and-combat','Character and combat','Plan your levels, equipment, and abilities.','progression',['disciplines','standing-and-ranks','mastery','magika','prayer','equipment','weapons-and-armor']],
 ['craft-and-trade','Craft and trade','Find materials, make gear, or furnish a room.','construction',['crafting','resources-and-ores','furniture-and-decoration','economy-and-commerce']],
 ['world-and-story','World and story','Follow quests, find waystones, and take on the Atlas.','dungeons',['dungeons','exploration','quests-and-lore','leagues-and-chapters']],
].map(([id,title,summary,mark,slugs])=>({id,title,summary,mark,categories:slugs.map(slug=>catalog.get(slug))}));
const grouped=codexGroups.flatMap(g=>g.categories);
if(grouped.some(c=>!c)||new Set(grouped.map(c=>c.slug)).size!==catalog.size||grouped.length!==catalog.size)throw new Error('Codex group coverage must match the category catalog');
const menu=(active='')=>'<details class="contents"><summary>Codex categories</summary><nav aria-label="Codex categories"><a class="codex-sidebar-home" href="/codex/"'+(!active?' aria-current="page"':'')+'>Codex home</a>'+codexGroups.map(g=>'<div class="codex-sidebar-group"><p>'+a(g.title)+'</p>'+g.categories.map(c=>'<a href="'+c.href+'"'+(active===c.href?' aria-current="page"':active.startsWith(c.href)?' aria-current="location"':'')+'>'+a(c.name)+'</a>').join('')+'</div>').join('')+'</nav></details>';
const pageCodex=(body,active='')=>'<div class="wrap codex-layout">'+menu(active)+'<div class="codex-main">'+body+'</div></div>';
const table=(headers,rows)=>'<div class="tablewrap" tabindex="0" role="region" aria-label="'+a(headers[0]+' table')+'"><table><thead><tr>'+headers.map(x=>'<th scope="col">'+a(x)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map((x,i)=>i===0?'<th scope="row">'+x+'</th>':'<td>'+x+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
const list=(values,fn)=>'<ul class="rows">'+values.map(v=>'<li>'+fn(v)+'</li>').join('')+'</ul>';
const searchBox=`<form class="filter" id="codex-search" role="search" action="/codex/" method="get"><label>Search the Codex<input type="search" name="q" placeholder="Try Rune Foundry or Standing" maxlength="100"></label><label>Category<select name="category"><option value="">All categories</option>${[...catalog.values()].map(c=>'<option value="'+c.slug+'">'+a(c.name)+'</option>').join('')}<option value="proposals">Planned unlocks</option></select></label><button class="button primary">Search</button></form><div id="search-message" aria-live="polite"></div><div id="codex-results"></div><noscript><p>Search needs JavaScript. All categories and entries are also linked below.</p></noscript>`;
const codexShelf='<nav class="codex-shelf" aria-label="Jump to a Codex subject">'+codexGroups.map(g=>'<a href="#'+g.id+'">'+emblem(g.mark)+a(g.title)+'</a>').join('')+'</nav>';
const folderGrid='<div class="codex-shelves">'+codexGroups.map(g=>'<section class="codex-group" id="'+g.id+'"><div class="codex-group-head"><span class="codex-group-mark">'+emblem(g.mark)+'</span><div><h2>'+a(g.title)+'</h2><p>'+a(g.summary)+'</p></div></div><ul>'+g.categories.map(c=>'<li><a href="'+c.href+'"><span><strong>'+a(c.name)+'</strong><span class="codex-topic-desc">'+a(c.description)+'</span></span>'+emblem('next','codex-topic-arrow')+'</a></li>').join('')+'</ul></section>').join('')+'</div>';
emit('/codex/','Asteria Codex','Search Asteria’s Minecraft RPG encyclopedia, including skills, mastery, ranks, dungeons, furniture and recipes.',pageCodex(title('ASTERIA CODEX','The Codex','Find a recipe, look up a rank, or see what unlocks next. Entries show whether a feature has been tested or is still planned.')+searchBox+codexShelf+folderGrid));
const actualSkill=(s)=>'/codex/disciplines/'+key(s.name)+'/';
const milestoneHref=(track,lv)=>'/codex/mastery/'+key(track)+'-'+lv+'/';
const constructionHref=(id)=>'/codex/furniture-and-decoration/'+id+'/';
const rewardHref=(s,r)=>'/codex/mastery/'+key(s.name)+'-'+r.level+'-'+key(r.name)+'/';
const rewardStatus=s=>({'staging_verified':'Tested in staging','implemented':'Implemented in audited build','status_unmapped':'Live status not confirmed','partial':'Partially implemented','design_preview':'Planned'})[s]??'Live status not confirmed';
let byGroup={};for(const x of planned)(byGroup[x.track]??=[]).push(x);
function detail(c,url,n,desc,body,opts={}){
 emit(url,n,desc,pageCodex(title(c.name,n,desc)+body,url),{trail:[...codexTrail,[c.href,c.name]],listing:opts.listing??true,banner:n});
 entry(url,n,desc,c.slug,opts.status??'');
}
for(const c of catalog.values()){
 let body='';
 const g=guides[c.slug];if(g)body+='<div class="notice">'+badge(g[0])+'<p>'+a(g[1])+'</p>'+(g[3]?button(g[3],g[4]):'')+'</div>';
 if(c.slug==='disciplines'){
  body+=section('Audited disciplines',list(skills,s=>'<div class="entry-with-icon">'+icon('skills-'+key(s.name)+'.png')+'<div><a href="'+actualSkill(s)+'">'+a(s.name)+'</a><p>'+a(human(s.description))+'</p></div></div>'));
  body+=section('Supporting track','<p>'+a(human(runecrafting.description))+'</p>'+button('/codex/crafting/','Rune Foundry recipes'));
  for(const s of skills){
   let para=icon('skills-'+key(s.name)+'.png')+'<p>'+a(human(s.experience))+'</p><p class="muted">'+a(human(s.xpStatus))+'</p>';
   if(s.rewards.length)para+=section('Documented rewards',table(['Milestone','Level','Status'],s.rewards.map(r=>['<a href="'+rewardHref(s,r)+'">'+a(human(r.name))+'</a>',a(r.level),badge(rewardStatus(r.implementationStatus))])));
   const doc=Object.keys(byGroup).find(k=>key(k)===key(s.name));
   if(doc)para+=section('Design registry',list(byGroup[doc],m=>'<a href="'+milestoneHref(doc,m.level)+'">'+a(m.tier)+' · Level '+m.level+'</a>'));
   detail(c,actualSkill(s),s.name,human(s.description),para);
  }
 }
 if(c.slug==='mastery'){
  body+='<div class="notice"><p>The design registry lists 180 milestones and 1,020 proposed unlocks. Those numbers describe the design backlog. They are not the number of rewards active on the server.</p></div>';
  body+=Object.entries(byGroup).map(([track,ms])=>section(track,'<ul class="chips">'+ms.map(m=>'<li><a href="'+milestoneHref(track,m.level)+'">'+a(m.tier)+' · '+m.level+'</a></li>').join('')+'</ul>',{headingIcon:requiredIcon('skills-'+key(track)+'.png')})).join('');
  for(const m of planned){
   const matching=skills.find(s=>key(s.name)===key(m.track));
   const now=matching?.rewards.filter(r=>r.level===m.level)??[];
   const purl=milestoneHref(m.track,m.level);
   const options=m.options.map(o=>({name:o.name.replace(/\s*\([APCR]\)\s*$/,''),id:o.id}));
   detail(c,purl,m.track+' · '+m.tier,'This milestone is documented at '+m.track+' level '+m.level+'. The proposed unlocks below are planned.',
     '<p>'+badge('Design registry')+'</p>'+section('Proposed unlocks',list(options,o=>'<span>'+a(human(o.name))+'</span> '+badge('Planned')))+(now.length?section('Related documented rewards',list(now,r=>'<a href="'+rewardHref(matching,r)+'">'+a(human(r.name))+'</a>')):''),
     {status:'Planned'});
   for(const o of options)entry(purl,human(o.name),m.track+' level '+m.level+' · Planned design option.','proposals','Planned');
  }
  for(const s of skills)for(const r of s.rewards){
   detail(c,rewardHref(s,r),human(r.name),s.name+' level '+r.level+' · '+human(r.type),
    '<p>'+badge(rewardStatus(r.implementationStatus))+'</p><p>'+a(human(r.description))+'</p>'+section('Related discipline',button(actualSkill(s),'Browse '+s.name)),{status:rewardStatus(r.implementationStatus)});
  }
 }
 if(c.slug==='standing-and-ranks')body+=table(['Standing','Minimum character level'],ranks.map(r=>[a(r.name),a(r.level)]));
 if(c.slug==='crafting'){
  body+='<details class="collection codex-reference"><summary>View the Rune Foundry interface reference</summary>'+figure('/assets/gui/11-rune-foundry.jpg','Rune Foundry interface design reference','Use the full view to inspect the slot layout')+'</details>';
  body+=section('Rune Foundry recipes',list(runes,r=>'<a href="'+c.href+key(r.name)+'/">'+a(r.name)+'</a><p>Requires level '+r.level+'</p>'));
  for(const r of runes)detail(c,c.href+key(r.name)+'/',r.name,'Runecrafting level '+r.level+' · Recipe verified in staging.',icon('magika-'+key(r.tier).replaceAll('-','_')+'.png')+'<p>'+badge(rewardStatus(r.implementationStatus))+'</p><p>'+a(human(r.description))+'</p>'+section('Related guides',button('/codex/magika/','Magika')));
  body+=section('Construction recipes',button('/codex/furniture-and-decoration/','Browse furniture patterns'));
 }
 if(c.slug==='furniture-and-decoration'){
  body+=section('Collection previews',furniture.map(f=>'<details class="collection"><summary>'+a(f.name)+' <span>· '+f.count+' pieces</span></summary>'+(f.image&&f.image!=='/assets/compass-monument.png'?figure(f.image,f.name+' collection with complete furniture models','Resource-pack model render'):'')+list(f.items,a)+'</details>').join(''));
  body+=section('Construction patterns','<p>These 100 patterns were loaded in staging. The last tier is cosmetic and earns no crafting or placement XP.</p>'+[...new Set(recipes.map(r=>r.tier))].map(t=>'<details class="collection"><summary>Level '+t+' · '+a(recipes.find(r=>r.tier===t).category)+'</summary>'+list(recipes.filter(r=>r.tier===t),r=>'<a href="'+constructionHref(r.id)+'">'+a(r.name)+'</a>')+'</details>').join(''));
  for(const r of recipes){
   const views=roomArt.has(r.id+'-front')?'<div class="model-views">'+['front','back'].map(v=>figure(roomOutput+r.id+'-'+v+'.webp',r.name+', '+v+' three-quarter render',v==='front'?'Front view · model render':'Back view · model render')).join('')+'</div>':'';
   detail(c,constructionHref(r.id),r.name,'Construction level '+r.tier+' · '+r.category,
   '<p>'+badge(r.status)+'</p>'+views+section('Materials',table(['Material','Quantity'],r.materials.map(([item,quantity])=>[a(cap(item)),a(quantity)])))+section('Construction XP','<p>'+ (r.tier===100?'Cosmetic unlock. No crafting or placement XP.':a(r.craft)+' XP for crafting. '+a(r.place)+' XP the first time the original maker successfully places it.')+'</p>')+section('Related entry',button('/codex/disciplines/construction/','Construction discipline')),{status:r.status});
  }
 }
 if(c.slug==='dungeons'){
  body+=section('Atlas dungeons',list(dungeons,(e)=>'<a href="'+c.href+key(e)+'/">'+a(e)+'</a>'));
  for(const [i,n] of dungeons.entries())detail(c,c.href+key(n)+'/',n,'Atlas dungeon · Tier '+(i+2),' <p>'+badge('Tested in staging')+'</p><p>Use the normal entrance to choose Solo or Party. The encounter gates and personal cache path are in staging. Final drops and public availability are not confirmed.</p>'+section('Related guide',button('/codex/exploration/','Exploration')),{status:'Tested in staging'});
 }
 const related={
   prayer:['disciplines','magika'],magika:['crafting','equipment'],equipment:['weapons-and-armor','crafting'],
   'weapons-and-armor':['equipment','resources-and-ores'],'quests-and-lore':['getting-started','exploration'],
   'leagues-and-chapters':['economy-and-commerce','exploration']
 }[c.slug];
 if(related)body+=section('Related entries',list(related,k=>'<a href="'+catalog.get(k).href+'">'+a(catalog.get(k).name)+'</a>'));
 if(g?.[2])body+='<details class="collection codex-reference"><summary>View '+(c.slug==='weapons-and-armor'?'equipment model art':'the design reference')+'</summary>'+figure(g[2],c.name+' in Asteria',c.slug==='weapons-and-armor'?'Equipment model preview':'Project art reference; not an in-game capture')+'</details>';
 emit(c.href,c.name,c.description,pageCodex(title('CODEX',c.name,c.description)+body,c.href),{trail:codexTrail});
 entry(c.href,c.name,c.description,c.slug,g?.[0]??'');
}
emit('/account-help/','Open your Player Hub','Learn how to open your private Asteria Player Hub after joining the server and control public statistics.',`<div class="wrap narrow">${title('PRIVATE PLAYER RECORD','Open your Player Hub','Join the server, then click your personal link to open your private Player Hub. Your public gameplay rankings are separate from your private account.')}${accountSteps}<div class="actions">${button(ACCOUNT_URL,'Open My Account','primary')}${button(ATLAS_URL,'Open World Atlas')}</div><p class="notice">Your private bank and map location stay private. Marketplace web trading is not enabled.</p>${button('/privacy/','Read our privacy information')}</div>`);
emit('/stats/','Server Statistics','Live public SMP gameplay statistics, rankings and player records.',statsPage,{listing:true});
emit('/marketplace/','Asteria Marketplace','Open the private linked auction view, learn about Crowns, merchant orders and player-led trading.',`<div class="wrap marketplace-shell">${marketplaceAccessHero}<section class="section" id="crowns"><h2>Physical Crowns &amp; banking</h2>${badge('OP beta')}<p>Crowns are physical in-game currency. Visit the Banker to deposit or withdraw them. You may lose carried Crowns if you die; banked Crowns remain in your account.</p></section><section class="section" id="merchants"><h2>Village merchants</h2>${badge('OP beta')}<p>Farmer, Fisher and Miner each offer three rotating commodity buy orders. The beta uses a shared daily limit of 30 Crowns per player across the three merchants. NPC merchants do not supply ordinary survival items for sale.</p><nav class="merchant-gallery-nav" aria-label="Merchant roster"><a href="#active-merchants">Active merchants (3)</a><a href="#planned-merchants">Upcoming merchants (5)</a><a href="#town-services">Town services (5)</a></nav><div class="merchant-roster-heading" id="active-merchants"><h3>Active merchants</h3><p>Currently on the server</p></div><div class="merchant-ident-grid"><article><h4>Farmer</h4><span class="merchant-status">Live · OP beta</span><div class="merchant-preview" data-merchant-model="farmer"><p class="merchant-portrait-unavailable">Appearance preview requires JavaScript.</p></div></article><article><h4>Fisher</h4><span class="merchant-status">Live · OP beta</span><div class="merchant-preview" data-merchant-model="fisher"><p class="merchant-portrait-unavailable">Appearance preview requires JavaScript.</p></div></article><article><h4>Miner</h4><span class="merchant-status">Live · OP beta</span><div class="merchant-preview" data-merchant-model="miner"><p class="merchant-portrait-unavailable">Appearance preview requires JavaScript.</p></div></article></div><div class="merchant-roster-heading" id="planned-merchants"><h3>Upcoming merchants</h3><p>Not yet available for trade</p></div><p class="merchant-roster-note">Preview the planned NPC designs. These merchants have not been placed on the server; their orders and availability are not live.</p><div class="merchant-ident-grid"><article><h4>Florist</h4><span class="merchant-status planned">Planned · Not in-game</span><div class="merchant-preview" data-merchant-model="florist"><p class="merchant-portrait-unavailable">Appearance preview requires JavaScript.</p></div></article><article><h4>Dyer</h4><span class="merchant-status planned">Planned · Not in-game</span><div class="merchant-preview" data-merchant-model="dyer"><p class="merchant-portrait-unavailable">Appearance preview requires JavaScript.</p></div></article><article><h4>Baker</h4><span class="merchant-status planned">Planned · Not in-game</span><div class="merchant-preview" data-merchant-model="baker"><p class="merchant-portrait-unavailable">Appearance preview requires JavaScript.</p></div></article><article><h4>Blacksmith</h4><span class="merchant-status planned">Planned · Not in-game</span><div class="merchant-preview" data-merchant-model="blacksmith"><p class="merchant-portrait-unavailable">Appearance preview requires JavaScript.</p></div></article><article><h4>Alchemist</h4><span class="merchant-status planned">Planned · Not in-game</span><div class="merchant-preview" data-merchant-model="alchemist"><p class="merchant-portrait-unavailable">Appearance preview requires JavaScript.</p></div></article></div><div class="merchant-roster-heading" id="town-services"><h3>Town services</h3><p>Banking, auctions and assistance</p></div><p class="merchant-roster-note">The Banker is active. The other service NPCs are planned; their skins are previews, not live NPCs.</p><div class="merchant-ident-grid"><article><h4>Banker</h4><span class="merchant-status">Live · OP beta</span><div class="merchant-preview" data-merchant-model="banker"><p class="merchant-portrait-unavailable">Appearance preview requires JavaScript.</p></div></article><article><h4>Auctioneer</h4><span class="merchant-status planned">Planned · Not in-game</span><div class="merchant-preview" data-merchant-model="auctioneer"><p class="merchant-portrait-unavailable">Appearance preview requires JavaScript.</p></div></article><article><h4>Broker</h4><span class="merchant-status planned">Planned · Not in-game</span><div class="merchant-preview" data-merchant-model="broker"><p class="merchant-portrait-unavailable">Appearance preview requires JavaScript.</p></div></article><article><h4>Courier</h4><span class="merchant-status planned">Planned · Not in-game</span><div class="merchant-preview" data-merchant-model="courier"><p class="merchant-portrait-unavailable">Appearance preview requires JavaScript.</p></div></article><article><h4>Guide</h4><span class="merchant-status planned">Planned · Not in-game</span><div class="merchant-preview" data-merchant-model="guide"><p class="merchant-portrait-unavailable">Appearance preview requires JavaScript.</p></div></article></div></section><section class="section" id="bounties"><h2>Player bounties</h2>${badge('OP beta')}<p>Use <code>/bounty</code> in game to explore the board. Eligible bounties are funded with carried Crowns, not bank balances. Unclaimed payments and refunds remain in escrow.</p></section>${marketplaceTradingSection}</div>`);
emit('/store/','Asteria Store','Preview planned Asteria store offers; checkout is currently closed pending verification.',storePage.replace('<section class="section store-help">',earnedCrateTeaser+'<section class="section store-help">'));
emit('/vote/','Asteria Voting Guide','Current voting availability and how to support the realm once official voting opens.',votingGuide,{listing:false,trail:[['/community/','Community']],banner:'Voting guide'});
emit('/crates/','Earned Crates Preview','Preview five staged earned Astralite crate tiers and their planned rewards; not live or available for real-money purchase.',earnedCratesPage,{listing:false,trail:[['/discover/','Discover']],banner:'Earned crates'});
const releaseNote=({id,status,title:h,summary,href,cta})=>'<article class="dispatch-entry" id="'+a(id)+'">'+badge(status)+'<h3>'+a(h)+'</h3><p>'+a(summary)+'</p>'+button(href,cta)+'</article>';
emit('/updates/','Asteria Updates','Read the latest Asteria development notes, with staging work clearly separated from live availability.',`<div class="wrap narrow">${title('DEVELOPMENT LOG','Updates','What’s been built, what’s been tested, and what still needs a check in Minecraft.')}<section class="section"><h2><time datetime="${currentReleaseDate}">${a(currentReleaseLabel)}</time> · SMP</h2><p class="muted">Access remains whitelisted. Installed does not mean a feature is open to players.</p>${list(currentReleaseNotes,releaseNote)}</section><section class="section"><h2><time datetime="${previousReleaseDate}">${a(previousReleaseLabel)}</time> · SMP</h2>${list(previousReleaseNotes,releaseNote)}</section>${section('December 21, 2026 · earlier SMP notes',list(earlierSmpNotes,([id,status,h,t])=>'<article class="dispatch-entry" id="'+id+'">'+badge(status)+'<h3>'+a(h)+'</h3><p>'+a(t)+'</p></article>'))}${section('December 16, 2026 · archived RPG',list(fieldNotes,([id,status,h,t])=>'<article class="dispatch-entry" id="'+id+'">'+badge(status)+'<h3>'+a(h)+'</h3><p>'+a(t)+'</p></article>'))}${button('/archive/','Explore the RPG archive')}</div>`);
emit('/interfaces/','Interface Atlas','View complete Asteria interface design references without cropped menus or labels.',`<div class="wrap">${title('ART LIBRARY','Interface Atlas','These are design references. Some features have server-side staging evidence, but this gallery isn’t a collection of live screenshots.')}<div class="gateways">${Object.keys(assets).filter(k=>k.startsWith('/assets/gui/')).map(x=>figure(x,cap(x.split('/').at(-1).replace(/^\d+-|\.jpg$/g,'').replaceAll('-','_'))+' interface artwork','Design reference')).join('')}</div></div>`);
emit('/rules/','Asteria Rules','Community, fair-play, privacy, safety and gameplay rules for the 18+ Minecraft closed beta.',rulesPage);
emit('/privacy/','Asteria Privacy','How the Asteria website and your private Atlas handle server status and personal account information.',`<div class="wrap narrow">${title('YOUR DATA','Privacy','The public website does not expose private player records. The Player Hub combines your World Atlas and My Account and opens with a personal link that only you receive in Minecraft.')}<h2>Server status</h2><p>The public Minecraft ping is not a list of players, a whitelist check, or proof that you can join.</p><h2>World Atlas</h2><p>Your ordinary linked Atlas shows the terrain you have explored, which is saved as you play. It also keeps your last known overworld location for up to 180 days, so that Find Me works while you are offline. The Atlas shows that saved location only to you. Your linked session is private. Operators may use a separate access-controlled admin map for server administration.</p><h2>My Account</h2><p>Your private record of playtime, player kills and deaths starts when you join the server; eligible beta operators may also see their bank balance and recent entries. It is shown only to you, and no private account records or coordinates are published.</p><p>A browser that opens your personal link stays signed in for 30 days after each time you join. Use <code>/atlas revoke</code> in Minecraft to sign out every browser, stop the private record and delete its copy on the website. It also deletes your saved location, which is saved again as you keep playing, and hides your public statistics. It does not delete the map areas you have explored. Use <code>/atlas profile</code> to turn the private record on again, and <code>/atlas statson</code> for public statistics.</p><h2>Public gameplay statistics</h2><p>Your Minecraft username, playtime, player and mob kills, deaths, blocks mined and blocks placed are published automatically after you join. Plan Player Analytics on the Asteria server supplies them, except blocks placed, which Asteria counts itself. Plan also keeps its own records for running the server. The website receives only the numbers listed here, never your private bank, inventory, location or connection details. To hide your public record and its history, use the public statistics button in My Account or <code>/atlas statsoff</code> in the game. To show it again, use the same button, or type <code>/atlas statson</code> if you hid it in the game.</p><h2>Planned community forum</h2><p>The forum is not open yet. The planned linked-member forum uses a separate alias, not a public Minecraft profile. Posts would be visible to enrolled members and moderators and remain visible after you sign out. The age declaration is self-attested, not identity verification. Forum access, moderation and data retention will be reviewed before opening.</p><h2>Payments</h2><p>PayNow processes checkout and payment. When the official store on asteriamc.com checks its catalogue, our server sends your connection IP address and, when available, your country code to PayNow to estimate regional prices and taxes. Preview versions do not contact PayNow for catalogue checks or checkout. When checkout is available and you choose to proceed, your supplied Minecraft username and selected products are sent to PayNow to start checkout and arrange delivery. Payment details are handled by PayNow, not Asteria. <a href="https://paynow.gg/legal/privacy-policy">PayNow’s privacy policy</a>.</p>${button('/account-help/','Player Hub sign-in guide')}</div>`);
emit('/404.html','Page not found','This Asteria page does not exist.',`<div class="wrap narrow">${title('404','Page not found','That address doesn’t point to an Asteria page. Start again from home, or see how to join the server.')}${button('/','Go home','primary')} ${button('/play/','How to join')}</div>`,{listing:false});
for(const [old,url] of Object.entries(LEGACY_REDIRECTS)){
 const dest=out+old;fs.mkdirSync(dest,{recursive:true});
 fs.writeFileSync(dest+'/index.html',`<!doctype html><html lang="en"><meta charset="utf-8"><title>Page moved | Asteria MC</title><meta name="robots" content="noindex"><link rel="canonical" href="${new URL(url,origin).href}"><p>This page has moved to <a href="${url}">${url}</a>.</p><footer>${paymentPolicies}</footer></html>`);
}
const write=(target,obj)=>{fs.mkdirSync(path.dirname(out+'/'+target),{recursive:true});fs.writeFileSync(out+'/'+target,JSON.stringify(obj));};
write('data/search.json',index);write('data/skills.json',{status:'reference',source:'Asteria Codex source snapshot',skills:skills.map(s=>({name:s.name,description:human(s.description),url:actualSkill(s)}))});
write('data/items.json',{status:'reference',items:recipes.map(r=>({...r,url:constructionHref(r.id)}))});
write('data/dungeons.json',{status:'reference',dungeons:dungeons.map((name,i)=>({name,tier:i+2,status:'staging_verified',url:'/codex/dungeons/'+key(name)+'/'}))});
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
console.log(`Built ${pages.length} accessible content routes (${pages.filter(p=>p.indexable).length} indexable), ${index.length} indexed records, ${planned.length} milestone pages, ${recipes.length} furniture recipes.`);

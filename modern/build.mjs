import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import {execFileSync} from 'node:child_process';
import {topics,guides,dungeons,rankingMetrics,storeCategories} from './design-data.mjs';
const production=process.argv.includes('--production');
const origin='https://asteriamc.com';
const src='site',out='dist';
fs.rmSync(out,{force:true,recursive:true});fs.mkdirSync(out);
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
fs.writeFileSync(out+'/realm.css',css);fs.writeFileSync(out+'/realm.js',js);
const badge=(t)=>'<span class="status">'+a(t)+'</span>';
const title=(k,h,p)=>'<header class="intro"><p class="eyebrow">'+a(k)+'</p><h1>'+a(h)+'</h1><p class="lede">'+a(p)+'</p></header>';
const button=(href,text,kind='secondary')=>'<a class="button '+kind+'" href="'+a(href)+'">'+a(text)+'</a>';
const art=(url,alt,cls='plate',opts={})=>{
 const m=assets[url];if(!m)throw new Error('Unknown image '+url);
 const set=m.variants.map(v=>v.path+' '+v.width+'w').join(', ');
 return '<img class="'+cls+'" src="'+a(m.variants.at(1)?.path??url)+'" '+(set?'srcset="'+a(set)+'" sizes="'+a(opts.sizes??'(max-width: 650px) 92vw, (max-width: 1000px) 46vw, 520px')+'" ':'')+'width="'+m.width+'" height="'+m.height+'" alt="'+a(alt)+'" loading="'+(opts.eager?'eager':'lazy')+'" decoding="async">';
};
const figure=(url,alt,caption)=>'<figure class="exhibit"><a href="'+a(url)+'">'+art(url,alt,'plate',{sizes:'(max-width: 730px) 92vw, 720px'})+'</a><figcaption>'+a(caption)+' · <a href="'+a(url)+'">View full image</a></figcaption></figure>';
const pages=[];
const structured=JSON.stringify({'@context':'https://schema.org','@type':'WebSite',name:'Asteria MC',url:origin+'/',inLanguage:'en',description:'Independent medieval fantasy Minecraft Java server.'});
function emit(url,heading,desc,html,{banner=heading,listing=true,trail=[],layout=''}={}){
 const canon=origin+url;
 const nav=[['/','Home'],['/discover/','Discover'],['/codex/','Codex'],['/leaderboards/','Leaderboards'],['/marketplace/','Marketplace'],['/store/','Store'],['/community/','Discord']];
 const siteNav=nav.map(([u,t])=>'<a href="'+u+'"'+(u==='/'?url==='/'?' aria-current="page"':'':url.startsWith(u)?' aria-current="'+(url===u?'page':'location')+'"':'')+'>'+t+'</a>').join('');
 const breadcrumbs=trail.length?'<nav class="crumb" aria-label="Breadcrumb"><ol><li><a href="/">Home</a></li>'+trail.map(([u,t])=>'<li><a href="'+a(u)+'">'+a(t)+'</a></li>').join('')+'<li aria-current="page">'+a(banner)+'</li></ol></nav>':'';
 const dest=url==='/'?'index.html':url.endsWith('/')?url.slice(1)+'index.html':url.slice(1);fs.mkdirSync(path.dirname(out+'/'+dest),{recursive:true});
 fs.writeFileSync(out+'/'+dest,`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#111b17"><title>${a(heading)} | Asteria MC</title><meta name="description" content="${a(desc)}"><link rel="canonical" href="${a(canon)}">${!production||!listing?'<meta name="robots" content="noindex, follow">':''}<meta property="og:type" content="website"><meta property="og:title" content="${a(heading)} | Asteria MC"><meta property="og:description" content="${a(desc)}"><meta property="og:url" content="${a(canon)}"><meta property="og:image" content="${origin}/assets/asteria-square.png"><meta property="og:image:alt" content="Asteria compass emblem"><meta name="twitter:card" content="summary_large_image"><link rel="icon" href="/assets/asteria-favicon.png"><link rel="stylesheet" href="/realm.css"><script type="module" src="/realm.js"></script>${url==='/'?'<script type="application/ld+json">'+structured+'</script>':''}</head><body><a class="skip" href="#main">Skip to content</a><header class="header"><div class="wrap navwrap"><a class="word nav-monogram" href="/" aria-label="Asteria home"><img src="/assets/asteria-nav-monogram.webp" width="192" height="192" alt=""><img class="nav-lettering" src="/assets/asteria-nav-lettering.webp" width="480" height="100" alt=""></a><button class="nav-toggle" aria-expanded="false" aria-controls="main-nav" hidden>Menu</button><nav id="main-nav" aria-label="Main navigation">${siteNav}</nav>${button('/play/','Play Now','primary nav-play')}</div></header><main id="main" tabindex="-1" class="${a(layout)}">${breadcrumbs}${html}</main><footer><div class="wrap footgrid"><div><strong>Asteria MC</strong><p>An independent Minecraft Java server in closed beta.</p></div><nav aria-label="More from Asteria"><a href="/updates/">Updates</a><a href="/rules/">Rules</a><a href="/privacy/">Privacy</a><a href="/players/">Character profiles</a><a href="/codex/commands-and-help/">Help</a></nav><p>Not affiliated with Mojang or Microsoft.</p></div></footer></body></html>`);
 if(listing)pages.push({url,heading,desc});
}
const section=(head,body,{headingIcon=''}={})=>'<section class="section"><h2'+(headingIcon?' class="mastery-heading"':'')+'>'+headingIcon+a(head)+'</h2>'+body+'</section>';
const heroStatus=`<div class="realm-connect" data-copy-scope><div class="server-address"><code>play.asteriamc.com</code><button type="button" data-copy="play.asteriamc.com">Copy address</button></div><div class="status-line"><span class="status-mark" aria-hidden="true"></span><strong data-realm-state>Server status unavailable</strong><span data-player-count></span><span data-game-version>Java Edition</span></div><span class="copy-feedback" role="status" aria-live="polite"></span></div>`;
// Decorative icons come from the approved Asteria Drive asset pack and Codex sheet.
const realmSymbols={
 "dungeons": "skills-dungeoneering.png",
 "combat": "skills-combat.png",
 "mining": "skills-mining.png",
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
 ['/discover/','Explore Asteria','Find guides to adventuring, crafting, progression, and trade.','exploration','The world'],
 ['/codex/disciplines/','Character Progression','See what each discipline teaches and when new options unlock.','progression','Your character'],
 ['/codex/','The Codex','Find recipes, ranks, items, and guides in one searchable library.','codex','Reference'],
 ['/community/','Community','Find the development updates and community links.','community','The realm'],
 ['/marketplace/','Marketplace','Learn how player listings work. The live feed is not connected.','commerce','Player trade'],
 ['/store/','Store','Preview the planned cosmetic categories. The store is not open.','store','Support Asteria'],
];
function card([url,name,copy,id,label]){
 return '<article class="gateway-card"><a href="'+url+'"><span class="gateway-icon">'+emblem(id)+'</span><div><p class="eyebrow">'+a(label)+'</p><h3>'+a(name)+'</h3><p>'+a(copy)+'</p></div>'+emblem('next','gateway-arrow')+'</a></article>';
}
const winterBackdrop='<div class="winter-air" aria-hidden="true"><span></span><span></span><span></span></div>';
const paths=[
 ['dungeons','01','Dungeons','The Atlas','Below the old roads','Bring a party or go alone. In staged Atlas encounters, clearing a room opens the next iron gate.','/codex/dungeons/','Explore the Atlas'],
 ['magika','02','Magika','The Spellbook','Follow the spell tree','Learn how mana, runes, and spell unlocks fit together before choosing your next branch.','/codex/magika/','Open the Magika guide'],
];
const plateDetails={
 dungeons:['Atlas encounters',dungeons.length+' dungeons','From Emberglass Warrens to Stormvault Catacombs','Tested in staging'],
 magika:['The spellbook','Mana and runes','Learn the costs before choosing your next spell.','Magika guide'],
};
function fieldPlate(id,num){
 const [k,h,p,status]=plateDetails[id];
 return '<div class="field-plate field-'+id+'"><div class="field-plate-top"><span>'+a(k)+'</span><span aria-hidden="true">'+num+'</span></div><div class="field-engraving">'+emblem(id)+'</div><div class="field-plate-copy"><p class="field-title">'+a(h)+'</p><p>'+a(p)+'</p>'+badge(status)+'</div></div>';
}
const fieldRoutes=[
 ['exploration','Adventure and discovery','Read how solo and party dungeons work, or look up waystones and local quests.',['Dungeon Atlas','/codex/dungeons/','Exploration','/codex/exploration/','Quests and lore','/codex/quests-and-lore/']],
 ['magika','Magika, Prayer and Runecrafting','Follow the spell tree, read about altar offerings, or look up rune ingredients.',['Magika','/codex/magika/','Prayer','/codex/prayer/','Rune Foundry','/codex/crafting/#rune-foundry-recipes']],
 ['combat','Combat and equipment','Plan a loadout, compare weapons and armor, or see what mastery unlocks are documented.',['Weapons and armor','/codex/weapons-and-armor/','Equipment','/codex/equipment/','Mastery','/codex/mastery/']],
 ['mining','Gathering and crafting','Look up ores and crafting recipes, or check how Alchemy experience is earned.',['Resources and ores','/codex/resources-and-ores/','Crafting','/codex/crafting/','Alchemy','/codex/disciplines/alchemy/']],
 ['construction','Building and furnishing','Look up Construction levels and materials for cottages, workshops, and great halls.',['Furniture patterns','/codex/furniture-and-decoration/','Construction','/codex/disciplines/construction/']],
 ['commerce','Trade and Commerce','Read the Commerce guide and check what’s planned for player listings and timed auctions.',['Economy guide','/codex/economy-and-commerce/','Commerce','/codex/disciplines/commerce/','Marketplace','/marketplace/']],
];
const fieldRouteList='<div class="field-route-index"><h3>Browse by interest</h3><ul>'+fieldRoutes.map(([mark,name,description,items])=>'<li>'+emblem(mark)+'<div><h4>'+a(name)+'</h4><p>'+a(description)+'</p><ul class="field-route-links">'+items.filter((_,i)=>i%2===0).map((label,i)=>'<li><a href="'+a(items[2*i+1])+'">'+a(label)+'</a></li>').join('')+'</ul></div></li>').join('')+'</ul><p class="field-route-all">'+button('/codex/disciplines/','See all disciplines')+'</p></div>';
const realmExplorer='<section class="realm-explorer section" data-realm-explorer aria-labelledby="realm-explorer-title"><div class="realm-explorer-intro"><p class="eyebrow">FIELD GUIDE</p><h2 id="realm-explorer-title">Choose your path</h2><p>Start with a spotlight or browse the guides below.</p></div><div class="realm-path-controls" role="group" aria-label="Featured guides" hidden>'+paths.map(([id,num,name],i)=>'<button type="button" data-path="'+id+'" aria-controls="path-'+id+'" aria-pressed="'+(i===0)+'"><span aria-hidden="true">'+num+'</span>'+a(name)+'</button>').join('')+'</div>'+paths.map(([id,num,name,k,h,p,url,link])=>'<article class="realm-path" id="path-'+id+'" data-path-panel><div class="realm-path-copy"><p class="eyebrow">'+a(k)+'</p><h3>'+a(h)+'</h3><p>'+a(p)+'</p>'+button(url,link)+'</div>'+fieldPlate(id,num)+'</article>').join('')+fieldRouteList+'</section>';
const fieldNotes=[
 ['winter-field-guide','Website','A winter field guide','Browse guides for combat, crafting, trade, and more alongside the dungeon and Magika spotlights.'],
 ['construction-patterns','Tested in staging','A hundred ways to furnish a room','Ten Construction classes now have ten patterns each in staging.'],
 ['atlas-encounters','Tested in staging','Past the next iron gate','Private Atlas tests covered room gates, encounter access, and separate cache rewards.'],
 ['codex-browsing','Website','A Codex built for browsing','The web Codex separates tested features from planned unlocks and includes full-size artwork.']
];
const fieldDispatch='<section class="realm-dispatch section" aria-labelledby="dispatch-title"><div class="realm-dispatch-head"><div><p class="eyebrow">FROM THE REALM</p><h2 id="dispatch-title">Field Notes</h2></div>'+button('/updates/','All updates')+'</div><ul>'+fieldNotes.slice(0,3).map(([id,status,h,summary])=>'<li>'+badge(status)+'<div><h3><a href="/updates/#'+id+'">'+a(h)+'</a></h3><p>'+a(summary)+'</p></div></li>').join('')+'</ul></section>';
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
const artGallery=[
 {id:'royal-hall',title:'Royal Hall',description:'A red velvet throne, candlelit banquet table, and embroidered screen on a stone platform.',href:'/codex/furniture-and-decoration/',action:'Browse furniture'},
 {id:'dungeon-and-shrine',title:'Dungeon and Shrine',description:'A candlelit stone altar, iron cage, blue rune pillar, and armor stand.',href:'/codex/dungeons/',action:'Explore the Dungeon Atlas'},
 {id:'market-plaza',title:'Market Plaza',description:'A striped market stall, lantern, fountain, and bench on a paved square.',href:'/codex/economy-and-commerce/',action:'Read about Commerce'},
];
const realmArt='<section class="realm-art section" aria-labelledby="realm-art-title"><div class="realm-art-heading"><div><p class="eyebrow">CONCEPT ART</p><h2 id="realm-art-title">Scenes from Asteria</h2></div><p>Design previews for the places and furnishings taking shape.</p></div><div class="realm-art-layout">'+artGallery.map(o=>'<figure class="realm-art-piece"><img src="/assets/realm-art/'+o.id+'-768.webp" srcset="/assets/realm-art/'+o.id+'-360.webp 360w, /assets/realm-art/'+o.id+'-768.webp 768w" sizes="(max-width: 580px) calc(100vw - 1.55rem), (max-width: 1260px) 30vw, 400px" alt="'+a(o.description)+'" width="768" height="432" loading="lazy" decoding="async"><figcaption><h3>'+a(o.title)+'</h3><a href="'+o.href+'">'+a(o.action)+'</a></figcaption></figure>').join('')+'</div></section>';
emit('/','The World Beyond the Stars','Asteria is a medieval fantasy Minecraft Java server with custom skills, dungeons, and furniture. Explore the Codex and read the closed-beta join guide.',`<div class="winter-page"><div class="wrap"><section class="hero winter-hero"><p class="eyebrow">MINECRAFT JAVA · MEDIEVAL FANTASY RPG</p><picture class="hero-mark"><source media="(max-width: 650px)" srcset="/assets/web/asteria-wordmark-400.webp 400w, /assets/web/asteria-wordmark-600.webp 600w" sizes="90vw"><img class="hero-logo" src="/assets/web/asteria-wordmark-800.webp" srcset="/assets/web/asteria-wordmark-400.webp 400w, /assets/web/asteria-wordmark-600.webp 600w, /assets/web/asteria-wordmark-800.webp 800w, /assets/web/asteria-wordmark-1200.webp 1200w" sizes="(max-width: 650px) 90vw, 610px" alt="Asteria" fetchpriority="high" width="800" height="522"></picture><h1>The World Beyond the Stars</h1><p class="lede">Build a home, learn a craft, or bring friends into the next dungeon. Asteria is in closed beta for Minecraft Java.</p><div class="actions">${button('/play/','Play Now','primary')}${button('/community/','Discord & community')}</div>${heroStatus}</section>${realmArt}${realmExplorer}${section('Find your way','<div class="gateways">'+gateway.map(card).join('')+'</div>')}${section('What we’re building','<div class="feature-list">'+features.map(([h,p,u])=>'<article><div><h3><a href="'+u+'">'+a(h)+'</a></h3><p>'+a(p)+'</p></div>'+emblem('next','feature-arrow')+'</article>').join('')+'</div>')}${fieldDispatch}${quickJoin}</div>${winterBackdrop}</div>`);
emit('/discover/','Discover Asteria','Find Asteria guides for disciplines, dungeons, magic, crafting, trade, and more.',`<div class="winter-page winter-discover"><div class="wrap">${title('THE REALM','Discover Asteria','Find a guide for whatever you want to do next, from brewing your first potion to running a dungeon with friends.')}${realmExplorer}${section('Places to start','<div class="gateways">'+gateway.filter(([url])=>!['/discover/','/codex/disciplines/','/marketplace/'].includes(url)).map(card).join('')+card(['/play/','Getting into the beta','Check the whitelist and resource pack instructions.','progression','Getting started'])+'</div>')}</div>${winterBackdrop}</div>`);
emit('/play/','How to join Asteria','Closed-beta connection instructions for the Asteria Minecraft Java server.',`<div class="wrap narrow">${title('CLOSED BETA','How to join Asteria','Joining is restricted to whitelisted accounts during testing. A server ping can be online even when public access is closed.')}${heroStatus}<ol class="steps"><li><strong>Open Minecraft Java Edition.</strong> The current public ping version appears above when available. Confirm your client version with the beta team.</li><li><strong>Open Multiplayer, then Add Server.</strong> Use Asteria as the name and paste <code>play.asteriamc.com</code> as the address.</li><li><strong>Select Join Server.</strong> Accept the server resource pack to see custom models and menus.</li><li><strong>If a whitelist notice appears, stop there.</strong> It means your account is not on the beta list.</li></ol><div class="actions">${button('/community/','Community & help')}${button('/codex/getting-started/','Getting started')}</div></div>`);
emit('/community/','Asteria Community','Find Asteria development news and the status of its official community invite.',`<div class="wrap narrow">${title('COMMUNITY','Asteria Community','Follow the project as the beta takes shape.')}${section('Discord','<p>The official public invite isn’t listed yet. We’ll link it here when it’s ready.</p>'+button('/updates/','Read development updates'))}</div>`);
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
  body+='<div id="rune-foundry-recipes"></div>'+section('Rune Foundry recipes',list(runes,r=>'<a href="'+c.href+key(r.name)+'/">'+a(r.name)+'</a><p>Requires level '+r.level+'</p>'));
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
  const dungeonSkill=skills.find(s=>key(s.name)==='dungeoneering');
  body+=section('How dungeons work','<p>In staged Atlas runs, a dungeon is a private adventure for you or your group. Clear rooms, open iron gates, and defeat the boss. You do not share an instance with strangers.</p><ol><li>Find a dungeon entrance and check its entry requirements.</li><li>Choose <strong>Solo</strong> to start on your own, or <strong>Party</strong> to invite nearby players. The leader starts after people accept.</li><li>Defeat the enemies in a room to open the next gate. If you need to leave, use an exit station between rooms.</li><li>Claim your personal rewards from the caches or boss vault. Other party members have their own claims.</li></ol>');
  body+=section('Dungeoneering and progression','<p>Dungeoneering is the skill tied to dungeon runs. The five encounters listed below cover tiers II through VI. Different dungeons can have different entry levels, enemies and rewards. Tier is a difficulty label, not a minimum level. We’ll list exact requirements once they’re confirmed.</p><p>New dungeons and updates will appear here as they’re verified. Staging-tested entries are not a promise of public beta access or final loot.</p>'+(dungeonSkill?button(actualSkill(dungeonSkill),'See the Dungeoneering skill'):button('/codex/disciplines/','Browse the Codex disciplines')));
  body+=section('Pick a dungeon',table(['Dungeon','Tier','Minimum level','Status'],dungeons.map((e,i)=>['<a href="'+c.href+key(e)+'/">'+a(e)+'</a>',a(i+2),'Not confirmed',badge('Tested in staging')])));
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
const profiles=`<form class="filter" method="get" action="/players/profile/"><label>Minecraft username<input name="username" autocomplete="off" minlength="3" maxlength="16" pattern="[A-Za-z0-9_]{3,16}" required></label><button class="button primary">Find profile</button></form>`;
emit('/players/','Public Character Profiles','Search for a Minecraft username. Public character syncing is unavailable during closed beta.',`<div class="wrap narrow">${title('CHARACTER RECORD','Public character profiles','Profile search only applies to players who opt into sharing their game record. The public character feed isn’t connected yet.')}${profiles}${button('/privacy/','How public profiles work')}</div>`,{listing:false});
emit('/players/profile/','Public Player Record','Asteria public character record. No game server data is available before public profile sync is connected.',`<div class="wrap narrow">${title('CHARACTER RECORD','Public player record','Look up an opted-in character by their Minecraft Java username.')}${profiles}<div class="notice" id="profile-state" role="status">Character data is unavailable. No public profile feed is connected.</div><dl class="record-list">${['Minecraft skin','Overall level','Standing and rank','Discipline levels','Mastery','Prayer','Magika','Equipment and accessories','Achievements','Playtime','Dungeon statistics','Exploration','Public economy'].map(t=>'<div><dt>'+t+'</dt><dd>Not available</dd></div>').join('')}</dl></div>`,{listing:false});
emit('/leaderboards/','Asteria Leaderboards','See which Asteria leaderboards are planned and whether the live rankings feed is available.',`<div class="wrap">${title('PLAYER RECORDS','Leaderboards','Compare public records when the rankings feed opens. Only players who choose to share their records will appear.')}<form class="filter" data-data-filter method="get"><label>Ranking<select name="metric">${rankingMetrics.map(([id,label])=>'<option value="'+id+'">'+a(label)+'</option>').join('')}</select></label><label>Period<select name="period"><option value="all">All time</option><option value="chapter">Current chapter</option><option value="30d">Last 30 days</option></select></label><label>Minecraft username<input type="search" name="username" maxlength="16" autocomplete="off"></label><button class="button primary">Apply filters</button></form><div class="notice" role="status" data-feed="leaderboards">Live rankings are unavailable. There are no verified results to display.</div><div class="actions">${button('/players/','Look up a player')}${button('/codex/standing-and-ranks/','See rank requirements')}</div></div>`,{listing:false});
emit('/marketplace/','Asteria Marketplace','Browse the planned read-only market for player listings. Live listings are not available on the website yet.',`<div class="wrap">${title('PLAYER COMMERCE','Marketplace','Buy and sell in the game. The website will only display public listings and won’t handle purchases or balances.')}<form class="filter" data-data-filter method="get"><label>Search items<input type="search" name="q" maxlength="80"></label><label>Category<select name="category"><option value="">All categories</option><option value="resources">Resources</option><option value="gear">Equipment</option><option value="furniture">Furniture</option><option value="other">Other</option></select></label><label>Sort<select name="sort"><option value="recent">Newest</option><option value="low-price">Lowest price</option><option value="ending">Ending soon</option></select></label><button class="button primary">Apply filters</button></form><div class="notice" role="status" data-feed="marketplace">Live listings and historical prices are unavailable. No public marketplace feed is connected.</div>${button('/codex/economy-and-commerce/','Read the Commerce guide')}</div>`,{listing:false});
emit('/store/','Asteria Store','Check the Asteria cosmetic store status. The official Tebex storefront is not open yet.',`<div class="wrap">${title('SUPPORT ASTERIA','Store','The official Tebex storefront is not open yet. There is nothing to buy on this page.')}<div class="notice">${badge('Store unavailable')}<p>We’ll link the official storefront when it’s approved. No payment, login, or checkout is enabled here.</p></div>${section('Planned categories','<div class="category-grid">'+storeCategories.map(x=>'<article><h3>'+a(x)+'</h3>'+badge('Planned')+'</article>').join('')+'</div>')}</div>`);
emit('/updates/','Asteria Updates','Read the latest Asteria development notes, with staging work clearly separated from live availability.',`<div class="wrap narrow">${title('DEVELOPMENT LOG','Updates','What’s been built, what’s been tested, and what still needs a check in Minecraft.')}${section('December 16, 2026',list(fieldNotes,([id,status,h,t])=>'<article class="dispatch-entry" id="'+id+'">'+badge(status)+'<h3>'+a(h)+'</h3><p>'+a(t)+'</p></article>'))}${button('/codex/','Explore the Codex')}</div>`);
emit('/interfaces/','Interface Atlas','View complete Asteria interface design references without cropped menus or labels.',`<div class="wrap">${title('ART LIBRARY','Interface Atlas','These are design references. Some features have server-side staging evidence, but this gallery isn’t a collection of live screenshots.')}<div class="gateways">${Object.keys(assets).filter(k=>k.startsWith('/assets/gui/')).map(x=>figure(x,cap(x.split('/').at(-1).replace(/^\d+-|\.jpg$/g,'').replaceAll('-','_'))+' interface artwork','Design reference')).join('')}</div></div>`);
emit('/rules/','Asteria Rules','Basic community and gameplay rules for Asteria’s Minecraft closed beta.',`<div class="wrap narrow">${title('PLAY FAIR','Asteria rules','These basics apply while we test the server with a small group.')}${list(['Treat other players with respect.','Do not use cheats or automation to gain a gameplay advantage.','Do not grief other builds or exploit accidental access. Report duplication, access, and reward bugs instead of using them.','Only share information that another player has agreed to make public.'],a)}${button('/community/','Community information')}</div>`);
emit('/privacy/','Asteria Privacy','Learn what this Asteria website currently reads from the game and what information never belongs in a public profile.',`<div class="wrap narrow">${title('YOUR DATA','Privacy','This website doesn’t currently connect to the Minecraft player database or offer account linking.')}<h2>Server status</h2><p>The site can read a public ping for the Minecraft server. A ping is not a list of players, a whitelist check, or proof that you can join.</p><h2>Character profiles</h2><p>If public profiles are enabled later, they’ll require player opt-in. Coordinates, private inventories, hidden bases, credentials, and administrative records won’t be published. Public pages won’t have direct access to the game database.</p><h2>Payments</h2><p>Store purchases aren’t available here. If the Tebex storefront opens, it will have its own checkout and privacy notices.</p></div>`);
emit('/404.html','Page not found','This Asteria page does not exist.',`<div class="wrap narrow">${title('404','Page not found','That address doesn’t point to an Asteria page. Try the Codex or start again from home.')}${button('/','Go home','primary')} ${button('/codex/','Open Codex')}</div>`,{listing:false});
for(const [old,url] of Object.entries({world:'/discover/',rankings:'/leaderboards/',treasury:'/store/',account:'/players/',systems:'/codex/crafting/',armory:'/codex/weapons-and-armor/'})){
 const dest=out+'/'+old;fs.mkdirSync(dest,{recursive:true});
 fs.writeFileSync(dest+'/index.html',`<!doctype html><html lang="en"><meta charset="utf-8"><title>Page moved | Asteria MC</title><meta name="robots" content="noindex"><link rel="canonical" href="${origin+url}"><p>This page has moved to <a href="${url}">${url}</a>.</p></html>`);
}
const write=(target,obj)=>{fs.mkdirSync(path.dirname(out+'/'+target),{recursive:true});fs.writeFileSync(out+'/'+target,JSON.stringify(obj));};
write('data/search.json',index);write('data/skills.json',{status:'reference',source:'Asteria Codex source snapshot',skills:skills.map(s=>({name:s.name,description:human(s.description),url:actualSkill(s)}))});
write('data/items.json',{status:'reference',items:recipes.map(r=>({...r,url:constructionHref(r.id)}))});
write('data/dungeons.json',{status:'reference',dungeons:dungeons.map((name,i)=>({name,tier:i+2,status:'staging_verified',url:'/codex/dungeons/'+key(name)+'/'}))});
write('data/page-inventory.json',pages);
const sitemap=pages.filter(p=>!p.url.endsWith('404.html')).map(p=>'<url><loc>'+a(origin+p.url)+'</loc></url>').join('\n');
fs.writeFileSync(out+'/sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+sitemap+'\n</urlset>\n');
fs.writeFileSync(out+'/robots.txt',production?'User-agent: *\nAllow: /\nSitemap: '+origin+'/sitemap.xml\n':'User-agent: *\nDisallow: /\n');
fs.writeFileSync(out+'/_headers',`/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=()
  Content-Security-Policy: default-src 'self'; base-uri 'none'; object-src 'none'; frame-ancestors 'none'; script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src 'self'; form-action 'self';
${production?'':'  X-Robots-Tag: noindex, nofollow\n'}
/assets/web/*
  Cache-Control: public, max-age=86400
`);
console.log(`Built ${pages.length} crawlable production routes, ${index.length} indexed records, ${planned.length} milestone pages, ${recipes.length} furniture recipes.`);

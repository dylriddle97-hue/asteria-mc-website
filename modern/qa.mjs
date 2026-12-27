import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const load=createRequire(import.meta.url);
const {chromium}=load(process.env.PLAYWRIGHT_PATH||'playwright');
const base=process.env.STAGING_URL??'http://127.0.0.1:8457';
fs.mkdirSync('qa-output',{recursive:true});
const actualRoutes=JSON.parse(fs.readFileSync('dist/data/page-inventory.json','utf8'));
const urls=['/','/discover/','/archive/','/account-help/','/play/','/codex/','/codex/standing-and-ranks/','/codex/magika/','/codex/furniture-and-decoration/','/codex/furniture-and-decoration/asteria_roomsets_basket/','/codex/crafting/','/codex/mastery/archery-5/','/interfaces/','/stats/','/marketplace/','/players/profile/?username=StealthKash','/store/','/privacy/','/community/','/vote/'];
const summary={checks:[],layouts:[],errors:[],lcp:[],axe:[],crawled:0};
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
const failures=[];
const check=(condition,detail)=>{if(!condition)failures.push(detail);};
for(const [label,width,height] of [['desktop',1440,980],['tablet',820,1180],['mobile',390,844]]){
 const context=await b.newContext({viewport:{width,height},reducedMotion:'reduce',permissions:['clipboard-read','clipboard-write']});
 await context.addInitScript(()=>{window.__metrics={lcp:0,cls:0};new PerformanceObserver((list)=>{for(const e of list.getEntries())window.__metrics.lcp=e.startTime;}).observe({type:'largest-contentful-paint',buffered:true});new PerformanceObserver(list=>{for(const e of list.getEntries())if(!e.hadRecentInput)window.__metrics.cls+=e.value;}).observe({type:'layout-shift',buffered:true});});
 const p=await context.newPage();p.on('pageerror',e=>failures.push(label+' JS '+e.message));
 for(const u of urls){
  const r=await p.goto(base+u,{waitUntil:'load'});check(r.status()===200,label+' '+u+' '+r.status());
  if(u==='/codex/furniture-and-decoration/')await p.locator('details.collection').evaluateAll(items=>items.forEach(n=>n.open=true));
  await p.evaluate(async()=>{const images=[...document.images];if(images.some(im=>im.loading==='lazy'))for(const im of images)im.loading='eager';await Promise.all(images.map(im=>im.decode().catch(()=>{})));});
  const report=await p.evaluate(()=>({width:document.documentElement.scrollWidth,page:innerWidth,h1:document.querySelectorAll('h1').length,imgs:[...document.images].map(i=>({url:i.getAttribute('src'),loaded:i.naturalWidth>0,fit:getComputedStyle(i).objectFit,container:i.closest('.card-visual')?.getBoundingClientRect().height??null,h:i.getBoundingClientRect().height,alt:i.hasAttribute('alt')})),metrics:window.__metrics}));
  check(report.width<=report.page+1,label+' '+u+' overflow '+JSON.stringify(report));check(report.h1===1,label+' '+u+' H1 count');for(const i of report.imgs){check(i.loaded,label+' '+u+' missing '+i.url);check(i.alt,label+' '+u+' missing alt '+i.url);if(i.container!==null)check(i.fit==='contain'&&i.h<=i.container+1,label+' '+u+' art frame '+JSON.stringify(i));}
  summary.layouts.push({label,u,images:report.imgs.length});if(u==='/')summary.lcp.push({label,...report.metrics});
  if(['/','/codex/','/codex/furniture-and-decoration/','/marketplace/','/vote/'].includes(u)&&(label!=='tablet'))await p.screenshot({path:'qa-output/'+label+(u==='/'?'-home':u.replaceAll('/','-'))+'.png',fullPage:u!=='/codex/furniture-and-decoration/'});
  if(process.env.AXE_PATH&&['/','/codex/','/play/','/marketplace/','/players/profile/?username=StealthKash'].includes(u)&&label!=='tablet'){
   await p.evaluate(fs.readFileSync(process.env.AXE_PATH,'utf8'));
   const ax=await p.evaluate(async()=>await axe.run({runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}}));
   const results=ax.violations.map(v=>({id:v.id,impact:v.impact,targets:v.nodes.map(n=>n.target)}));summary.axe.push({label,u,results});check(!results.length,label+' '+u+' Axe '+JSON.stringify(results));
  }
 }
 await p.goto(base+'/');
 if(label==='mobile'){
  await p.getByRole('button',{name:'Menu',exact:true}).click();
  await p.locator('#main-nav').getByRole('link',{name:'Codex archive',exact:true}).waitFor();
  await p.keyboard.press('Escape');
  check(await p.locator('.nav-toggle').getAttribute('aria-expanded')==='false','Mobile menu does not close on Escape');
 }
 await p.locator('.hero').getByRole('button',{name:'Copy address'}).click();
 const copied=await p.evaluate(()=>navigator.clipboard.readText());check(copied==='play.asteriamc.com',label+' copy address');
 await p.getByRole('region',{name:'Enter Asteria'}).getByRole('button',{name:'Copy address'}).click();
 check(await p.evaluate(()=>navigator.clipboard.readText())==='play.asteriamc.com',label+' second copy address');
 check(await p.locator('#main-nav a[href="https://atlas.asteriamc.com/"]').count()===1,label+' Atlas link');
 check(await p.locator('#main-nav a[href="https://atlas.asteriamc.com/player.html"]').count()===1,label+' My Account link');
 check(await p.locator('main .realm-feature-grid > li').count()===7,label+' SMP feature list');
 await p.goto(base+'/codex/');
 await p.getByRole('searchbox').fill('Rush Basket');await p.getByRole('button',{name:'Search',exact:true}).click();
 await p.locator('#codex-results').getByRole('link',{name:'Emberbank Rush Basket'}).waitFor();
 await p.locator('#codex-results').getByRole('link',{name:'Emberbank Rush Basket'}).click();
 check(await p.getByRole('heading',{name:'Emberbank Rush Basket',exact:true}).isVisible(),label+' recipe navigation');
 await p.goto(base+'/codex/?q=wont-match-123');await p.getByText('No matching entries.',{exact:false}).waitFor();
 await p.goto(base+'/marketplace/');
 check(await p.getByText('Live Minecraft snapshot is private.', {exact:false}).isVisible(),label+' market privacy status missing');
 check(await p.getByRole('link',{name:'Open linked marketplace',exact:true}).getAttribute('href')==='https://atlas.asteriamc.com/market',label+' canonical private market link');
 check(await p.locator('input[type=search]').count()===0,label+' misleading marketplace search');
 await p.goto(base+'/account-help/');check(await p.getByRole('link',{name:'Open My Account'}).getAttribute('href')==='https://atlas.asteriamc.com/?view=account',label+' wrong private account link');
 await p.goto(base+'/#rankings');await p.waitForURL('**/stats/');
 await context.close();
}
await b.close();
const verify=actualRoutes.map(x=>x.url).concat(['/404.html','/api/v1/health','/api/v1/skills','/api/v1/items','/api/v1/dungeons','/sitemap.xml','/robots.txt']);
while(verify.length)await Promise.all(verify.splice(0,22).map(async u=>{const r=await fetch(base+u);const text=await r.text();check(r.status===200||u==='/404.html','HTTP '+u+' '+r.status);if(!u.startsWith('/api/')&&!u.endsWith('.txt')&&!u.endsWith('.xml')&&u!=='/404.html')check(text.includes('rel="canonical"')&&text.includes('noindex'),u+' missing canonical/staging noindex');summary.crawled++;}));
for(const [u,status] of [['/api/v1/leaderboards',503],['/api/v1/marketplace',503],['/api/v1/players/StealthKash',503],['/api/v1/players/%20',400],['/api/v1/unknown',404]]){
 const r=await fetch(base+u);check(r.status===status,u+' expected '+status+' got '+r.status);
}
check((await fetch(base+'/api/v1/marketplace',{method:'POST'})).status===405,'Public write was not denied');
for(const file of Object.keys(JSON.parse(fs.readFileSync('dist/asset-inventory.json','utf8')))){
 check(fs.existsSync('dist'+file),'missing source image '+file);
}
summary.errors=failures;fs.writeFileSync('qa-output/browser-report.json',JSON.stringify(summary,null,2));
console.log(JSON.stringify({viewports:3,layoutChecks:summary.layouts.length,crawled:summary.crawled,lcp:summary.lcp,axe:summary.axe.length,errors:failures},null,2));
assert.deepEqual(failures,[]);

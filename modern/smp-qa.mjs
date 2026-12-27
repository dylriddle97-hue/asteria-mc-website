import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const base=process.env.STAGING_URL||'http://127.0.0.1:8457';
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
const routes=['/','/discover/','/play/','/marketplace/','/crates/','/vote/','/community/','/rules/','/account-help/','/privacy/','/archive/','/codex/','/stats/'];
const results=[]; const errors=[];
for(const width of [320,360,390,768,1080,1081,1280,1440,1920]){
 const p=await b.newPage({viewport:{width,height:900},reducedMotion:'reduce'});
 for(const u of routes){const r=await p.goto(base+u,{waitUntil:'load'});const state=await p.evaluate(()=>({width:document.documentElement.scrollWidth, viewport:innerWidth,heading:document.querySelectorAll('h1').length,headerOk:document.querySelector('.nav-play').getBoundingClientRect().right<=innerWidth,
 menuVisible:!document.querySelector('.nav-toggle').hidden&&getComputedStyle(document.querySelector('.nav-toggle')).display!=='none'}));
 if(r.status()!==200||state.width>width+1||state.heading!==1||!state.headerOk)errors.push({width,u,state,status:r.status()});
 if(width===320&&u==='/'){await p.getByRole('button',{name:'Menu',exact:true}).click();for (const link of ['Player Hub','Stats','Marketplace','Codex archive'])if(!await p.locator('#main-nav').getByRole('link',{name:link,exact:true}).isVisible())errors.push({width,u,link});await p.keyboard.press('Escape');}
 if(u==='/vote/'){if(await p.locator('.voting-provider').count()!==2||await p.locator('.voting-disabled').count()!==2||await p.locator('.voting-shell a[href^="http"],.voting-shell form,.voting-shell input').count()!==0||await p.locator('meta[name="robots"]').getAttribute('content')!=='noindex, follow')errors.push({width,u,issue:'Voting safety/guide state'});}
 if(u==='/community/'){if(await p.locator('.community-panel').count()!==4||await p.locator('.community-shell a[href^="https://discord.com/channels/1581830417487495301"]').count()!==2||await p.locator('.community-shell a[href*="forum.html"]').count()!==0)errors.push({width,u,issue:'community access state'});}
 if(u==='/rules/' && await p.locator('.community-rule').count()!==9)errors.push({width,u,issue:'charter completeness'});
 if(u==='/discover/' && await p.locator('.community-way-top').count()!==6)errors.push({width,u,issue:'SMP paths'});
 if(u==='/codex/' && !await p.getByRole('complementary',{name:'Archived RPG reference'}).isVisible())errors.push({width,u,issue:'archive notice missing'});
 results.push({width,u,...state});
 }
 await p.close();
}
let axe=[];
if(process.env.AXE_PATH){
 const p=await b.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});
 for(const u of routes){await p.goto(base+u,{waitUntil:'load'}); await p.evaluate(fs.readFileSync(process.env.AXE_PATH,'utf8'));const report=await p.evaluate(()=>axe.run({runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}}));const v=report.violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)}));axe.push({u,violations:v}); if(v.length)errors.push({u,v});}
 await p.close();
}
await b.close();fs.writeFileSync('qa-output/smp-report.json',JSON.stringify({results,axe,errors},null,2));console.log(JSON.stringify({layouts:results.length,axe:axe.length,errors},null,2));assert.deepEqual(errors,[]);

// Local-only real Chromium QA. Set PLAYWRIGHT_PATH & CHROMIUM_PATH.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const base=process.env.STAGING_URL||'http://127.0.0.1:8457';
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--no-zygote','--single-process','--use-gl=angle','--use-angle=swiftshader']});
let count=0;const result=[];
const ok=(value,message)=>{assert.ok(value,message);count++;result.push(message);};
const p=await b.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});
await p.route('**/*',r=>new URL(r.request().url()).origin===new URL(base).origin?r.continue():r.abort());
const active=()=>p.evaluate(()=>document.activeElement.className||document.activeElement.textContent.trim());
const state=()=>p.evaluate(()=>({order:[...document.querySelector('.navwrap').children].map(e=>e.id||e.className), expanded:document.querySelector('.nav-toggle').getAttribute('aria-expanded'), navVisible:getComputedStyle(document.querySelector('#main-nav')).display!=='none',width:document.documentElement.scrollWidth,vp:innerWidth,playVisible:document.querySelector('.nav-discord').getBoundingClientRect().width>0,heading:document.querySelectorAll('h1').length}));
const routes=['/','/discover/','/play/','/marketplace/','/crates/','/vote/','/community/','/rules/','/account-help/','/privacy/','/archive/','/codex/','/stats/','/store/'];
try{
 await p.goto(base+'/');await p.waitForFunction(()=>!document.querySelector('.nav-toggle').hidden);
 ok((await state()).order.at(-1)==='main-nav','mobile DOM order: menu, play, links');
 await p.keyboard.press('Tab'); ok((await active())==='skip','skip link first');
 await p.keyboard.press('Enter');ok(await p.evaluate(()=>document.activeElement.id==='main'),'skip actually focuses main');
 await p.locator('.nav-toggle').focus();await p.keyboard.press('Enter');ok((await state()).navVisible,'keyboard opens nav');
 await p.keyboard.press('Tab');ok((await active()).includes('nav-discord'),'mobile Join Discord precedes menu links in focus order');
 await p.keyboard.press('Tab');ok(await p.evaluate(()=>document.activeElement===document.querySelector('#main-nav a')),'first link follows Join Discord');
 await p.keyboard.press('Escape');ok(!(await state()).navVisible&&(await active())==='nav-toggle','Escape returns focus and hides menu');
 await p.keyboard.press('Space');ok((await state()).navVisible,'space opens disclosure');
 await p.locator('#main-nav a').last().focus();await p.keyboard.press('Tab');ok(!(await state()).navVisible,'tab out closes without focus trap');
 ok(await p.evaluate(()=>!document.querySelector('.navwrap').contains(document.activeElement)),'tab focus not stolen');
 await p.locator('.nav-toggle').focus();await p.keyboard.press('Enter');
 await p.locator('main h1').click();ok(!(await state()).navVisible,'outside pointer closes disclosure');
 await p.setViewportSize({width:1440,height:900});await p.waitForFunction(()=>document.querySelector('.nav-toggle').hidden);ok(await p.evaluate(()=>!document.querySelector('.navwrap').contains(document.activeElement)),'outside pointer does not restore stale header focus');
 await p.setViewportSize({width:390,height:844});await p.waitForFunction(()=>!document.querySelector('.nav-toggle').hidden);
 await p.locator('.nav-toggle').focus();await p.keyboard.press('Enter');
 await p.locator('#main-nav a').nth(2).focus();await p.setViewportSize({width:1440,height:900});await p.waitForFunction(()=>document.querySelector('.nav-toggle').hidden);
 ok((await state()).order.at(-1).includes('nav-discord'),'desktop DOM order nav then Play');
 ok(await p.evaluate(()=>document.activeElement===document.querySelectorAll('#main-nav a')[2]),'menu link focus retained on expand');
 await p.setViewportSize({width:390,height:844});await p.waitForFunction(()=>!document.querySelector('.nav-toggle').hidden);
 ok((await state()).navVisible&&await p.evaluate(()=>document.activeElement===document.querySelectorAll('#main-nav a')[2]),'desktop focused nav link kept visible on shrink');
 await p.locator('.nav-discord').focus();await p.setViewportSize({width:1440,height:900});await p.waitForFunction(()=>document.querySelector('.nav-toggle').hidden);
 ok((await active()).includes('nav-discord'),'CTA focus retained on resize');
 await p.setViewportSize({width:390,height:844});await p.waitForFunction(()=>!document.querySelector('.nav-toggle').hidden);
 ok((await active()).includes('nav-discord')&&!(await state()).navVisible,'CTA retained on shrink, disclosure closed');
 await p.locator('.nav-toggle').focus();await p.setViewportSize({width:1440,height:900});await p.waitForFunction(()=>document.querySelector('.nav-toggle').hidden);
 ok(await p.evaluate(()=>document.activeElement===document.querySelector('#main-nav a')),'hidden toggle hands focus to first desktop link');
 for(const width of [320,390,768,1080,1081,1440]){
  await p.setViewportSize({width,height:900});
  for(const path of routes){
   await p.goto(base+path,{waitUntil:'domcontentloaded'});
   await p.waitForFunction(()=>{const t=document.querySelector('.nav-toggle');return t.hidden===!matchMedia('(max-width: 1080px)').matches&&document.querySelector('.navwrap').lastElementChild===(matchMedia('(max-width: 1080px)').matches?document.querySelector('#main-nav'):document.querySelector('.nav-discord'));});
   const s=await state();ok(s.width<=s.vp+1&&s.playVisible&&s.heading===1&&s.navVisible===(width>1080),width+' '+path+' header/layout/visibility');
  }
 }
 // Same actual HTML with scripts blocked: every primary link remains accessible.
 await p.route('**/realm.js',r=>r.abort());await p.setViewportSize({width:320,height:844});await p.goto(base+'/community/');
 ok((await state()).navVisible&&(await state()).order.at(-1).includes('nav-discord'),'no-script navigation visible and DOM-order CTA');
 await p.unroute('**/realm.js');
 console.log(JSON.stringify({checks:count,results:result},null,2));
}finally{
 await b.close();
 fs.mkdirSync('qa-output',{recursive:true});fs.writeFileSync('qa-output/navigation-browser.json',JSON.stringify({checks:count,results:result},null,2));
}

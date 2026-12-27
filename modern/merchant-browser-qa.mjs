// Actual production Worker route + exact authorized local Atlas PNG fixture,
// rendered with real Chromium. No real Atlas access, location data or writes.
import fs from 'node:fs';
import {readFile,stat} from 'node:fs/promises';
import {createServer} from 'node:http';
import {resolve,extname,sep} from 'node:path';
import {createHash} from 'node:crypto';
import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
import worker from './production-worker.mjs';
const require=createRequire(import.meta.url),{chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const root=resolve('dist'),skinRoot=resolve(process.env.ATLAS_SKIN_DIR||'');
const manifest=JSON.parse(fs.readFileSync(root+'/assets/merchant-model/skins.json','utf8'));
const roles=Object.keys(manifest),updatedRoles=new Set(['banker','farmer','fisher','miner']),filename=role=>role+(updatedRoles.has(role)?'-r11':'')+'.png',types={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.json':'application/json','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml','.ico':'image/x-icon'};
const csp=fs.readFileSync(root+'/_headers','utf8').match(/Content-Security-Policy: (.+)/)?.[1]||'';
let checks=0,skinCalls=[],fixtureBad='',base;
const results=[];const check=(v,m)=>{assert.ok(v,m);checks++;results.push(m)};
const blobs=new Map();
for(const [role,info] of Object.entries(manifest)){
 const bytes=fs.readFileSync(skinRoot+'/'+filename(role));
 check(createHash('sha256').update(bytes).digest('hex')===info.sha256,'exact authorized asset '+role);
 check(bytes.readUInt32BE(16)===64&&bytes.readUInt32BE(20)===64,'64x64 '+role);
 blobs.set(filename(role),bytes);
}
const assets={fetch:async request=>{let name=resolve(root,'.'+new URL(request.url).pathname);if(name!==root&&!name.startsWith(root+sep))return new Response('',{status:404});try{if((await stat(name)).isDirectory())name=resolve(name,'index.html');return new Response(request.method==='HEAD'?null:await readFile(name),{headers:{'Content-Type':types[extname(name)]||'application/octet-stream','Content-Security-Policy':csp,'X-Content-Type-Options':'nosniff'}});}catch{return new Response(null,{status:404});}}};
const ATLAS_STATS={fetch:async request=>{
 const u=new URL(request.url),name=u.pathname.split('/').at(-1);
 check(u.origin==='https://atlas.asteriamc.com'&&u.pathname==='/merchant-model/'+name&&blobs.has(name)&&!u.search&&!u.hash,'exact public artwork route only');
 check(!request.headers.has('cookie')&&!request.headers.has('authorization')&&request.headers.get('accept')==='image/png','no credentials forwarded');skinCalls.push(name);
 if(name===fixtureBad)return new Response(Buffer.from('corrupt synthetic bytes'),{headers:{'Content-Type':'image/png'}});
 return new Response(blobs.get(name),{headers:{'Content-Type':'image/png'}});
}};
const server=createServer(async(req,res)=>{try{
 if(!['GET','HEAD'].includes(req.method)){res.writeHead(405);res.end();return;}
 if(req.url.startsWith('/api/')){res.writeHead(503,{'Content-Type':'application/json'});res.end(JSON.stringify({status:'unavailable'}));return;}
 const response=await worker.fetch(new Request(base+req.url,{method:req.method,headers:req.headers}),{ASSETS:assets,ATLAS_STATS});
 res.writeHead(response.status,Object.fromEntries(response.headers));res.end(Buffer.from(await response.arrayBuffer()));
}catch(e){console.error('fixture request failure',e.name);res.writeHead(500);res.end();}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));base='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
const out=resolve('qa-output/merchant');fs.mkdirSync(out,{recursive:true});
try{
 for(const width of [320,390,768,1440]){
  const p=await browser.newPage({viewport:{width,height:900},reducedMotion:'reduce'});
  await p.route('**/*',r=>new URL(r.request().url()).origin===base?r.continue():r.abort());
  let errors=[];p.on('pageerror',e=>errors.push(e.name));skinCalls=[];
  await p.goto(base+'/marketplace/');await p.waitForFunction(()=>document.querySelector('canvas.merchant-portrait-canvas')||document.querySelector('[data-merchant-model]').dataset.merchantMounted);
  await p.waitForTimeout(350);
  const initial=skinCalls.length;check(initial<13,width+' deferred offscreen artwork');
  const reservedHeight=await p.locator('[data-merchant-model=farmer]').evaluate(e=>e.getBoundingClientRect().height);
  for(const role of roles){
   const host=p.locator('[data-merchant-model="'+role+'"]');await host.scrollIntoViewIfNeeded();
   await host.locator('canvas').waitFor({state:'visible',timeout:8000});
   check((await host.locator('canvas').getAttribute('aria-label')).includes(manifest[role].status==='planned'?'planned skin, not installed':'in-game appearance'),width+' status '+role);
  }
  const canvas=p.locator('[data-merchant-model=farmer] canvas');await canvas.scrollIntoViewIfNeeded();
  const finalHeight=await p.locator('[data-merchant-model=farmer]').evaluate(e=>e.getBoundingClientRect().height);
  check(Math.abs(reservedHeight-finalHeight)<=20,width+' reserved portrait height, shift <=20px');
  const signature=()=>canvas.evaluate(c=>c.toDataURL());
  const baseline=await signature();
  check(await canvas.evaluate(c=>{const p=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let n=0;for(let i=3;i<p.length;i+=4)if(p[i])n++;return n>5000;}),width+' nonempty authentic model');
  await p.getByRole('button',{name:'Rotate Farmer right'}).click();await p.waitForFunction(b=>document.querySelector('[data-merchant-model=farmer] canvas').toDataURL()!==b,baseline);
  check(await signature()!==baseline,width+' rotate button changes pixels');
  await p.getByRole('button',{name:'Reset Farmer view'}).click();await p.waitForFunction(b=>document.querySelector('[data-merchant-model=farmer] canvas').toDataURL()===b,baseline);
  check(await signature()===baseline,width+' reset exact pixels');
  await canvas.focus();await p.keyboard.press('ArrowLeft');await p.waitForFunction(b=>document.querySelector('[data-merchant-model=farmer] canvas').toDataURL()!==b,baseline);
  check(await signature()!==baseline,width+' keyboard rotation');
  await p.keyboard.press('Home');await p.waitForFunction(b=>document.querySelector('[data-merchant-model=farmer] canvas').toDataURL()===b,baseline);
  check(await signature()===baseline,width+' keyboard reset');
  const rect=await canvas.boundingBox();await p.mouse.move(rect.x+rect.width/2,rect.y+rect.height/2);await p.mouse.down();await p.mouse.move(rect.x+rect.width/2+Math.min(30,rect.width/4),rect.y+rect.height/2,{steps:4});await p.mouse.up();
  await p.waitForFunction(b=>document.querySelector('[data-merchant-model=farmer] canvas').toDataURL()!==b,baseline);
  check(await signature()!==baseline,width+' mouse drag rotation');
  await p.getByRole('button',{name:'Reset Farmer view'}).click();await p.waitForFunction(b=>document.querySelector('[data-merchant-model=farmer] canvas').toDataURL()===b,baseline);
  const signatures=await p.locator('canvas.merchant-portrait-canvas').evaluateAll(cs=>cs.map(c=>c.toDataURL()));
  check(signatures.length===13&&new Set(signatures).size===13,width+' 13 distinct renders');
  check(new Set(skinCalls).size===13&&skinCalls.length===13,width+' one exact request per model');
  check(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),width+' viewport no overflow');
  check(errors.length===0,width+' no page errors');
  if(width===390||width===1440){await p.locator('#active-merchants').scrollIntoViewIfNeeded();await p.screenshot({path:out+'/active-merchants-'+width+'.png'});}
  if(width===1440){for(const [index,name] of [[0,'active'],[1,'planned'],[2,'services']])await p.locator('.merchant-ident-grid').nth(index).screenshot({path:out+'/roster-'+name+'-1440.png'});}
  console.log('WIDTH',width,'initial skin requests',initial,'total',skinCalls.length);
  await p.close();
 }
 fixtureBad='farmer-r11.png';skinCalls=[];const p=await browser.newPage({viewport:{width:390,height:844}});
 await p.route('**/*',r=>new URL(r.request().url()).origin===base?r.continue():r.abort());await p.goto(base+'/marketplace/');
 await p.locator('[data-merchant-model=farmer]').scrollIntoViewIfNeeded();await p.locator('[data-merchant-model=farmer] .merchant-portrait-unavailable').waitFor({state:'visible'});
 await p.waitForFunction(()=>document.querySelector('[data-merchant-model=farmer]').textContent.includes('Appearance preview unavailable'));
 check(await p.locator('[data-merchant-model=farmer] canvas').count()===0,'hash mismatch no false model');
 await p.locator('[data-merchant-model=fisher]').scrollIntoViewIfNeeded();await p.locator('[data-merchant-model=fisher] canvas').waitFor({state:'visible'});
 check(await p.locator('[data-merchant-model=fisher] canvas').count()===1,'other authentic model remains available');
 fixtureBad='';const retry=p.getByRole('button',{name:'Retry Farmer appearance'});await retry.scrollIntoViewIfNeeded();await retry.focus();await p.keyboard.press('Enter');await p.locator('[data-merchant-model=farmer] canvas').waitFor({state:'visible'});
 check(await p.evaluate(()=>document.activeElement===document.querySelector('[data-merchant-model=farmer] canvas')),'explicit retry restores keyboard focus to authentic canvas');
 const q=await browser.newPage({viewport:{width:390,height:844}});
 await q.route('**/*',r=>{const u=new URL(r.request().url());if(u.origin!==base)return r.abort();if(u.pathname.endsWith('/merchant-model/skins.json'))return r.fulfill({json:{...manifest,farmer:{...manifest.farmer,sha256:'0'.repeat(64)}}});return r.continue();});
 await q.goto(base+'/marketplace/#active-merchants');await q.locator('[data-merchant-model=farmer]').scrollIntoViewIfNeeded();await q.waitForFunction(()=>document.querySelector('[data-merchant-model=farmer]').textContent.includes('Appearance preview unavailable'));
 check(await q.locator('[data-merchant-model=farmer] canvas').count()===0,'browser digest mismatch denied despite authentic Worker bytes');
 await q.locator('[data-merchant-model=fisher] canvas').waitFor({state:'visible'});
 check(await q.locator('[data-merchant-model=fisher] canvas').count()===1,'neighbor remains valid under mismatched one-role manifest');
 await q.unroute('**/*');await q.route('**/*',r=>new URL(r.request().url()).origin===base?r.continue():r.abort());
 await q.getByRole('button',{name:'Retry Farmer appearance'}).click();await q.locator('[data-merchant-model=farmer] canvas').waitFor({state:'visible'});
 check(await q.locator('[data-merchant-model=farmer] canvas').count()===1,'explicit retry refreshes corrected manifest');
 await q.close();
 const legacy=await browser.newPage({viewport:{width:390,height:844}});
 await legacy.addInitScript(()=>{Object.defineProperty(window,'IntersectionObserver',{value:undefined,configurable:true});});
 await legacy.route('**/*',r=>new URL(r.request().url()).origin===base?r.continue():r.abort());skinCalls=[];await legacy.goto(base+'/marketplace/');
 await legacy.waitForFunction(()=>document.querySelectorAll('canvas.merchant-portrait-canvas').length===13);
 check(new Set(skinCalls).size===13,'no IntersectionObserver fallback still loads 13 authentic portraits');
 await legacy.close();
 const noScript=await browser.newPage({viewport:{width:390,height:844},javaScriptEnabled:false});
 await noScript.route('**/*',r=>new URL(r.request().url()).origin===base?r.continue():r.abort());skinCalls=[];await noScript.goto(base+'/marketplace/');
 check(await noScript.locator('[data-merchant-model]').count()===13&&await noScript.locator('canvas.merchant-portrait-canvas').count()===0&&skinCalls.length===0,'no JavaScript fallback names/status retained, no assets requested');
 await noScript.close();
 console.log('MERCHANT_BROWSER_PASS',checks);
}finally{await browser.close();await new Promise(r=>server.close(r));fs.writeFileSync(out+'/assertions.json',JSON.stringify({checks,results},null,2));}

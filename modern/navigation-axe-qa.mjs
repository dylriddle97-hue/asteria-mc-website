// Actual Chromium audit using local axe-core script. No network or production data.
import fs from 'node:fs';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const base=process.env.STAGING_URL||'http://127.0.0.1:8457';
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--no-zygote','--single-process','--use-gl=angle','--use-angle=swiftshader']});
const p=await b.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});
await p.route('**/*',r=>new URL(r.request().url()).origin===new URL(base).origin?r.continue():r.abort());
const results=[];
const tags=['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa'];
async function audit(label,context){
 const a=await p.evaluate(async({context,tags})=>{const r=await axe.run(context,{runOnly:{type:'tag',values:tags}});return {passes:r.passes.length,incomplete:r.incomplete.map(x=>x.id),violations:r.violations.map(x=>({id:x.id,impact:x.impact,nodes:x.nodes.map(n=>({target:n.target,summary:n.failureSummary}))}))};},{context,tags});
 results.push({label,...a});
}
try{
 for(const path of ['/','/discover/','/play/','/marketplace/','/crates/','/vote/','/community/','/rules/','/account-help/','/privacy/','/archive/','/codex/','/stats/','/store/']){
  await p.goto(base+path);await p.waitForFunction(()=>!document.querySelector('.nav-toggle').hidden);await p.evaluate(fs.readFileSync(process.env.AXE_PATH,'utf8'));
  await audit('390 '+path+' full document','html');
  if(path==='/community/'){await audit('390 closed header','.header');await p.locator('.nav-toggle').click();await audit('390 expanded header','.header');await p.screenshot({path:'qa-output/community-mobile-menu.png'});}
 }
 await p.setViewportSize({width:1440,height:900});await p.goto(base+'/community/');await p.evaluate(fs.readFileSync(process.env.AXE_PATH,'utf8'));await audit('1440 desktop header','.header');await p.screenshot({path:'qa-output/community-desktop.png'});
}finally{await b.close();fs.writeFileSync('qa-output/navigation-axe.json',JSON.stringify(results,null,2));console.log(JSON.stringify(results.map(r=>({label:r.label,passes:r.passes,incomplete:r.incomplete,violations:r.violations.map(v=>({id:v.id,nodes:v.nodes.length}))})),null,2));}

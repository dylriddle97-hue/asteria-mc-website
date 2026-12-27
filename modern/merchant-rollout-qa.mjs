// Local exact old/new Worker and authoritative Atlas asset directories.
// No network or publish calls; proves deployment ordering.
import fs from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import worker from './production-worker.mjs';
const oldRoot=resolve(process.env.OLD_SITE_SOURCE||''),oldAtlas=resolve(process.env.ATLAS_OLD_SKIN_DIR||''),newAtlas=resolve(process.env.ATLAS_SKIN_DIR||'');
const old=(await import(pathToFileURL(oldRoot+'/modern/production-worker.mjs'))).default;
const oldManifest=JSON.parse(fs.readFileSync(oldRoot+'/site/assets/merchant-model/skins.json','utf8'));
const newManifest=JSON.parse(fs.readFileSync('site/assets/merchant-model/skins.json','utf8'));
const updated=new Set(['banker','farmer','fisher','miner']);let count=0;
const hash=d=>createHash('sha256').update(Buffer.from(d)).digest('hex');
function check(v,msg){assert.ok(v,msg);count++;}
function binding(root,expected){return {ATLAS_STATS:{async fetch(r){
 const u=new URL(r.url);check(u.origin==='https://atlas.asteriamc.com'&&u.pathname==='/merchant-model/'+expected&&!u.search,'exact path');
 check(!r.headers.get('Cookie')&&!r.headers.get('Authorization')&&r.headers.get('accept')==='image/png','only public artwork request');
 try{return new Response(fs.readFileSync(root+'/'+expected),{headers:{'Content-Type':'image/png'}});}catch{return new Response(null,{status:404});}
}}};}
for(const role of Object.keys(newManifest)){
 const original=role+'.png',versioned=updated.has(role)?role+'-r11.png':original;
 check(hash(fs.readFileSync(newAtlas+'/'+original))===oldManifest[role].sha256,'legacy path remains exact '+role);
 check(hash(fs.readFileSync(newAtlas+'/'+versioned))===newManifest[role].sha256,'new path exact '+role);
 check((oldManifest[role].sha256!==newManifest[role].sha256)===updated.has(role),'only four placed roles change');
 const req=new Request('https://asteriamc.com/assets/merchant-model/'+original+'?fixture=ignored',{headers:{Cookie:'fixture',Authorization:'Bearer fixture'}});
 const before=await old.fetch(req,binding(newAtlas,original));
 check(before.status===200&&hash(await before.arrayBuffer())===oldManifest[role].sha256,'old site works after Atlas-first additive deploy '+role);
 const after=await worker.fetch(req,binding(newAtlas,versioned));
 check(after.status===200&&hash(await after.arrayBuffer())===newManifest[role].sha256,'new site receives verified new asset '+role);
 const head=await worker.fetch(new Request(req.url,{method:'HEAD'}),binding(newAtlas,versioned));
 check(head.status===200&&(await head.arrayBuffer()).byteLength===0,'HEAD verified no body');
 const reversed=await worker.fetch(req,binding(oldAtlas,versioned));
 check(reversed.status===(updated.has(role)?503:200),'wrong order fails closed for changed artwork only');
}
console.log('MERCHANT_ROLLOUT_PASS',count);

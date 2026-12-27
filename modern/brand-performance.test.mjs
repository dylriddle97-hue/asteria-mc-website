import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
test('brand variants are aspect-preserving lossless derivatives of the current originals',()=>{
 const result=execFileSync('python',['-c',`
from PIL import Image,ImageChops
from pathlib import Path
import hashlib
root=Path('dist/assets')
brands={'asteria-nav-monogram.webp':('asteria-nav-monogram',[64,128]),'asteria-nav-lettering.webp':('asteria-nav-lettering',[144,288]),'asteria-square.png':('asteria-store-emblem',[256,512,768])}
for original,(stem,sizes) in brands.items():
 p=root/original
 assert p.read_bytes()==(Path('site/assets')/original).read_bytes()
 for width in sizes:
  f=root/'web'/f'{stem}-{width}.webp'
  with Image.open(p) as src,Image.open(f) as target:
   expected=src.convert('RGBA')
   expected.thumbnail((width,10000),Image.Resampling.LANCZOS)
   actual=target.convert('RGBA')
   assert expected.size==actual.size,(f,expected.size,actual.size)
   assert expected.tobytes()==actual.tobytes(),f
   assert f.stat().st_size<p.stat().st_size,f
print('BRAND_ASSET_PASS 7 lossless variants, 3 unchanged original masters')
`],{encoding:'utf8'});
 assert.match(result,/BRAND_ASSET_PASS/);console.log(result.trim());
 const bytes=names=>names.reduce((sum,n)=>sum+fs.statSync('dist/assets/web/'+n+'.webp').size,0);
 assert(bytes(['asteria-nav-monogram-64','asteria-nav-lettering-144'])<=25000);
 assert(bytes(['asteria-nav-monogram-128','asteria-nav-lettering-288'])<=60000);
 assert(bytes(['asteria-nav-monogram-64','asteria-nav-lettering-144','asteria-store-emblem-256'])<=75000);
 assert(bytes(['asteria-nav-monogram-128','asteria-nav-lettering-288','asteria-store-emblem-512'])<=200000);

});
test('all real pages use responsive header masters and preserve canonical social card; hidden store logo is lazy',()=>{
 const inventory=JSON.parse(fs.readFileSync('dist/data/page-inventory.json','utf8'));
 const paths=inventory.map(x=>x.url).concat(['/404.html','/vote/','/crates/']);
 let count=0;
 for(const url of new Set(paths)){
  const f=path.join('dist',url.endsWith('/')?url+'index.html':url);
  const html=fs.readFileSync(f,'utf8');
  assert.match(html,/<img src="\/assets\/asteria-nav-monogram\.webp" srcset="\/assets\/web\/asteria-nav-monogram-64\.webp 64w, \/assets\/web\/asteria-nav-monogram-128\.webp 128w, \/assets\/asteria-nav-monogram\.webp 192w" sizes="\(max-width: 580px\) 3rem, 3\.75rem" width="192" height="192" alt="">/);
  assert.match(html,/<img class="nav-lettering" src="\/assets\/asteria-nav-lettering\.webp" srcset="\/assets\/web\/asteria-nav-lettering-144\.webp 144w, \/assets\/web\/asteria-nav-lettering-288\.webp 288w, \/assets\/asteria-nav-lettering\.webp 480w" sizes="[^"]+" width="480" height="100" alt="">/);
  assert.match(html,/<meta property="og:image" content="https:\/\/asteriamc\.com\/assets\/asteria-square\.png">/);
  assert.match(html,/<meta name="twitter:image" content="https:\/\/asteriamc\.com\/assets\/asteria-square\.png">/);
  if(url==='/store/')assert.match(html,/<img src="\/assets\/asteria-square\.png" srcset="\/assets\/web\/asteria-store-emblem-256\.webp 256w, \/assets\/web\/asteria-store-emblem-512\.webp 512w, \/assets\/web\/asteria-store-emblem-768\.webp 768w, \/assets\/asteria-square\.png 1024w" sizes="[^"]+" loading="lazy" width="210" height="210" alt="Asteria compass emblem">/);
  ++count;
 }
 assert(count>=494);console.log('BRAND_LAYOUT_PASS',count,'authored pages, original metadata retained');
});

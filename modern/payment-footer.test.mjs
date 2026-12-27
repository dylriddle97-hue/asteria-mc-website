import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
const official = [
 ['https://paynow.gg/','PayNow'],
 ['https://paynow.gg/legal/terms-of-use','Terms of Use'],
 ['https://paynow.gg/legal/buyer-agreement','User Agreement'],
 ['https://paynow.gg/legal/privacy-policy','Privacy Policy'],
];
function* files(dir){
 for(const entry of fs.readdirSync(dir,{withFileTypes:true})){
  const file=path.join(dir,entry.name);
  if(entry.isDirectory())yield* files(file);
  else if(entry.isFile()&&file.endsWith('.html'))yield file;
 }
}
test('all built pages, even archive, 404 and static redirects, have exact PayNow footer policy links and attribution',()=>{
 const pages=[...files('dist')]; assert.ok(pages.length>=500);
 for(const page of pages){
  const html=fs.readFileSync(page,'utf8');
  const footers=[...html.matchAll(/<footer(?: [^>]*)?>[\s\S]*?<\/footer>/gi)];
  assert.equal(footers.length,1,page);
  const footer=footers[0][0];
  const blocks=[...footer.matchAll(/<div class="payment-policies">[\s\S]*?<\/div>/g)];
  assert.equal(blocks.length,1,page);
  const block=blocks[0][0];
  assert.match(block,/Store powered by .*merchant of record/);
  assert.match(block,/<nav aria-label="PayNow payment policies">/);
  assert.deepEqual([...block.matchAll(/<a href="([^"]+)">([^<]+)<\/a>/g)].map(m=>m.slice(1)),official,page);
  assert.doesNotMatch(block,/<(?:script|img|iframe|form|input)\b|\bon\w+=|\btarget=|\bdata-/,page);
  assert.doesNotMatch(block,/checkout|purchase now|buy now/i,page);
  if(!html.includes('<title>Page moved | Asteria MC</title>')){
   assert.ok(footer.includes('href="/privacy/"'),page);
   assert.ok(footer.includes('href="/rules/"'),page);
  }
 }
});
test('store body retains Asteria support but not duplicated provider legal navigation; checkout remains closed by default',()=>{
 const html=fs.readFileSync('dist/store/index.html','utf8');
 const storeBody=html.match(/<main\b[\s\S]*?<\/main>/)[0];
 assert.match(storeBody,/PayNow handles payments as the merchant of record/);
 for(const [href] of official)assert.ok(!storeBody.includes('href="'+href+'"'));
 assert.match(storeBody,/aria-label="Asteria store support"/);
 assert.match(storeBody,/href="\/privacy\/"/);
 assert.match(storeBody,/href="\/rules\/"/);
 assert.match(storeBody,/href="mailto:Asteriaadministrator@gmail.com"/);
 assert.match(storeBody,/id="paynow-checkout" disabled/);
 assert.match(storeBody,/Checkout by PayNow \(currently closed\)/);
});

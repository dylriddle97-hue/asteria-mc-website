import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {catalog,chance,earnedCratesPage} from './earned-crates-page.mjs';
import {crateItems,customLines,rewardArt} from './crate-items.mjs';
import {storePage} from './store-page.mjs';

test('each key opens a preview with every reward and its chance',()=>{
 for(const t of catalog.tiers){
  const box=storePage.match(new RegExp('<dialog class="crate-preview key-'+t.id+'".*?</dialog>','s'))[0];
  assert.equal((box.match(/class="crate-slot"/g)||[]).length,t.rewards.length);
  assert.equal((box.match(/class="crate-item"/g)||[]).length,t.rewards.length);
  for(const r of t.rewards)assert.ok(box.includes('<strong>'+chance(r)+'%</strong> chance'));
  assert.equal((storePage.match(new RegExp('data-preview="'+t.id+'"','g'))||[]).length,2);
  assert.ok(storePage.includes('href="/crates/#crate-'+t.id+'"'));
 }
});
test('every reward has a picture',()=>{
 for(const r of catalog.tiers.flatMap(t=>t.rewards)){const src=rewardArt(r);assert.ok(src,r.title);assert.ok(fs.existsSync('site'+src),src);}
 assert.equal(rewardArt({id:'unknown',material:'unknown'}),null);
});
test('the crate page shows a picture and the item text for every reward',()=>{
 const rows=earnedCratesPage.match(/<li class="earned-reward">.*?<\/li>/gs);
 assert.equal(rows.length,65);
 for(const row of rows)assert.match(row,/<img src="\/assets\/(crate|market)-items\//);
 assert.ok(earnedCratesPage.includes('Efficiency III · Sharpness I · Unbreaking II'));
});
test('every special item is a crate reward and has its in-game text',()=>{
 const ids=new Set(catalog.tiers.flatMap(t=>t.rewards.map(r=>r.id)));
 assert.equal(Object.keys(crateItems).length,50);
 for(const [id,item] of Object.entries(crateItems)){
  assert.ok(ids.has(id));assert.ok(item.set&&item.flavor&&item.effects.length);
  assert.doesNotMatch(JSON.stringify(item),/[&§]/);
 }
});
test('the preview and the crate page show the enchantments installed on the server',()=>{
 const items=Object.values(crateItems);
 assert.equal(items.flatMap(x=>x.enchantments).length,126);
 assert.equal(items.flatMap(customLines).length,60);
 for(const page of [storePage,earnedCratesPage])for(const item of items)for(const e of customLines(item)){assert.ok(page.includes(e.name));assert.ok(page.includes(e.text));}
 const helmet=storePage.match(/<h3>Hearthkeeper Helmet<\/h3>.*?<\/ul>/s)[0];
 for(const line of ['Protection II','Respiration I','Unbreaking I','Asteria Ward I','0.5% less damage'])assert.ok(helmet.includes(line),line);
});

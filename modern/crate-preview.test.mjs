import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {catalog,chance,earnedCratesPage} from './earned-crates-page.mjs';
import {crateItems,rewardArt} from './crate-items.mjs';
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
 assert.ok(earnedCratesPage.includes('Efficiency III · Unbreaking II'));
});
test('every special item is a crate reward and has its in-game text',()=>{
 const ids=new Set(catalog.tiers.flatMap(t=>t.rewards.map(r=>r.id)));
 assert.equal(Object.keys(crateItems).length,50);
 for(const [id,item] of Object.entries(crateItems)){
  assert.ok(ids.has(id));assert.ok(item.set&&item.flavor&&item.effects.length);
  assert.doesNotMatch(JSON.stringify(item),/[&§]/);
 }
});
test('candidate enchantments are explicitly separated from current crate stats',()=>{
 const snapshot=JSON.parse(fs.readFileSync(new URL('./enchant-preview.json',import.meta.url)));
 assert.equal(Object.keys(snapshot.items).length,50);
 assert.ok(Object.values(snapshot.items).every(row=>!('mending' in row.vanilla)));
 for(const kind of ['custom','vanilla']){
  const count=Object.values(snapshot.items).reduce((n,x)=>n+Object.keys(x[kind]).length,0);
  assert.equal(count,kind==='custom'?60:126);
 }
 assert.equal((storePage.match(/Reward quantity:/g)||[]).length,65);
 assert.equal((storePage.match(/Enchantment preview \(not live\)/g)||[]).length,50);
 assert.equal((storePage.match(/No new custom enchantments/g)||[]).length,9);
 for(const tier of catalog.tiers){
  assert.equal(tier.rewards.length,13);
  assert.equal(tier.rewards.reduce((n,r)=>n+r.weight,0),200);
  for(const r of tier.rewards.filter(x=>crateItems[x.id]))assert.ok(snapshot.items[r.id]);
 }
});

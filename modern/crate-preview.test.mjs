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
test('preview art exists and unknown art falls back to a letter',()=>{
 const missing=[];
 for(const r of catalog.tiers.flatMap(t=>t.rewards)){
  const src=rewardArt(r);
  if(src)assert.ok(fs.existsSync('site'+src),src);else missing.push(r.material);
 }
 assert.deepEqual([...new Set(missing)].sort(),['coast_armor_trim_smithing_template','netherite_scrap','netherite_upgrade_smithing_template','quartz_block']);
});
test('the crate page shows a picture and the item text for every reward',()=>{
 const rows=earnedCratesPage.match(/<li class="earned-reward">.*?<\/li>/gs);
 assert.equal(rows.length,65);
 for(const row of rows)assert.match(row,/<img src="\/assets\/(crate|market)-items\/|class="crate-letter"/);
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

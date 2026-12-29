import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {catalog,chance,earnedCratesPage} from './earned-crates-page.mjs';
import {crateItems,customLines,describe,rewardArt} from './crate-items.mjs';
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
 for(const text of ['<dt>Efficiency III</dt>','Uses','64 trees, then it breaks'])assert.ok(earnedCratesPage.includes(text),text);
});
test('every special item is a crate reward and says what it does',()=>{
 const ids=new Set(catalog.tiers.flatMap(t=>t.rewards.map(r=>r.id)));
 assert.equal(Object.keys(crateItems).length,50);
 for(const [id,item] of Object.entries(crateItems)){
  assert.ok(ids.has(id));assert.ok(item.set&&item.does&&item.facts);
  assert.doesNotMatch(JSON.stringify(item),/[&§]/);
 }
});
test('every reward has a plain explanation, and every enchantment says what it gives',()=>{
 for(const r of catalog.tiers.flatMap(t=>t.rewards)){
  const d=describe(r);assert.match(d.does??'',/^[A-Z0-9].{15,}\.$/,r.title);assert.ok(d.kind);
  for(const e of d.gives)assert.ok(e.text&&!/undefined|NaN/.test(e.text),r.title+' '+e.name);
  if(/^(Helmet|Chestplate|Leggings|Boots)$/.test(r.title.split(' ').at(-1)))assert.ok(d.set.text,r.title);
  else if(crateItems[r.id])assert.ok(d.facts.length,r.title);
 }
 assert.deepEqual(describe({id:'hearthkeeper_boots',title:'Hearthkeeper Boots',material:'iron_boots'}).gives.map(e=>e.text),['8% less damage from almost everything','24% less fall damage','0.5% less damage from monster melee hits. Every piece you wear adds to it','Lasts about 25% longer']);
});
test('the preview and the crate page show the enchantments installed on the server',()=>{
 const items=Object.values(crateItems);
 assert.equal(items.flatMap(x=>x.enchantments).length,126);
 assert.equal(items.flatMap(customLines).length,60);
 for(const page of [storePage,earnedCratesPage])for(const item of items)for(const e of customLines(item)){assert.ok(page.includes(e.name));assert.ok(page.includes(e.text));}
 const helmet=storePage.match(/<h3>Hearthkeeper Helmet<\/h3>.*?<\/article>/s)[0];
 for(const line of ['Protection II','Respiration I','Unbreaking I','Asteria Ward I','0.5% less damage'])assert.ok(helmet.includes(line),line);
});

test('panels give the strength of an Asteria item in numbers and never name a Minecraft material',()=>{
 const gear=catalog.tiers.flatMap(t=>t.rewards).filter(r=>crateItems[r.id]);
 assert.equal(gear.length,50);
 for(const r of gear){
  const d=describe(r);
  assert.doesNotMatch(d.kind+' '+d.does.replace('Smelts iron, gold and copper',''),/\b(iron|diamond|netherite|vanilla)\b/i,r.id);
  if(/ (Helmet|Chestplate|Leggings|Boots)$/.test(r.title))assert.deepEqual(d.facts.map(f=>f[0]).filter(n=>n!=='Extra'),['Armor','Durability'],r.id);
  if(/_(sword|axe)$|^(mace|trident)$/.test(r.material))assert.equal(d.facts[0][0],'Damage',r.id);
 }
 const boots=gear.find(r=>r.id==='voidwalker_boots');
 assert.equal(describe(boots).facts[0][1],'+3 armor and +3 toughness, which helps against hard hits');
 const life=id=>describe(gear.find(r=>r.id===id)).facts.find(f=>f[0]==='Durability')[1];
 assert.deepEqual(['hearthkeeper_helmet','meteor_shard_blade','dawnbreaker','voidwing','aurora_longbow'].map(id=>life(id).split(',').slice(0,-1).join(',').replace(' more than a standard one','')),['182, 10%','1,873, 20%','2,029, 30%','605, 40%','576, 50%']);
});

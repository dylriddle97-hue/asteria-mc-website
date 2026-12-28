import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {currentReleaseDate,currentReleaseLabel,currentReleaseNotes,previousReleaseDate,previousReleaseNotes} from './release-notes.mjs';
import {earnedCratesPage,earnedCrateTeaser,catalog} from './earned-crates-page.mjs';
const home=()=>fs.readFileSync('dist/index.html','utf8');
const updates=()=>fs.readFileSync('dist/updates/index.html','utf8');
const allNotes=[...currentReleaseNotes,...previousReleaseNotes];
const note=id=>allNotes.find(n=>n.id===id);
test('verified release dates and eight distinct player-facing entries',()=>{
 assert.equal(currentReleaseDate,'2026-12-28');assert.match(currentReleaseLabel,/December 28, 2026/);assert.equal(previousReleaseDate,'2026-12-26');
 assert.equal(allNotes.length,8);assert.equal(new Set(allNotes.map(n=>n.id)).size,8);
 assert.deepEqual(currentReleaseNotes.map(n=>n.status),['Live · private','Operator testing','Closed beta','Installed · closed','In development']);
 assert.deepEqual(previousReleaseNotes.map(n=>n.status),['Installed · closed','Operator testing','Checkout closed']);
 assert.ok(allNotes.every(n=>Object.isFrozen(n)&&/^\/[a-z-]+\/$/.test(n.href)));
});
test('no availability or paid crate claim is introduced',()=>{
 assert.match(note('smp-earned-crates').summary,/Redemption and crate openings remain disabled/);
 assert.match(note('smp-earned-crates').summary,/not real-money purchases/);
 assert.match(note('smp-store-status').summary,/Purchases and delivery are not enabled/);
 assert.match(note('smp-store-status').summary,/paid crate keys are not offered/);
 assert.match(note('smp-player-hub-update').summary,/web buying remains disabled/);
 assert.match(note('smp-live-marketplace').summary,/still made in the game, by operators only/);
 assert.match(note('smp-voting-update').summary,/votes and rewards remain disabled/);
 assert.match(note('smp-first-join').summary,/still testing/);
 assert.match(note('smp-community-forum').summary,/not available yet/);
 assert.equal(catalog.status,'STAGED_NOT_LIVE');assert.equal(catalog.paid_keys_enabled,false);
 assert.match(earnedCrateTeaser,/opening and key redemption remain disabled/);
 assert.match(earnedCratesPage,/merchant key redemption are disabled/);
});
test('home page has only the info boxes, with How to join first and in the large box',()=>{
 const h=home(),main=h.slice(h.indexOf('<main'),h.indexOf('</main>'));
 const boxes=[...main.matchAll(/class="portal-tile tile-([a-z]+)"/g)].map(m=>m[1]);
 assert.deepEqual(boxes,['join','stats','market','atlas','store','community','discover']);
 assert.match(main,/<h2>How to join<\/h2><p>Make the most of your experience with these few steps\.<\/p>/);
 assert.equal((main.match(/<section/g)||[]).length,2);
 assert.doesNotMatch(main,/Field Notes|Explore the realm|Trade with purpose|Enter Asteria|Life in Asteria/);
});
test('current update timeline retains older anchors and explicit status distinctions',()=>{
 const u=updates();
 assert.ok(u.indexOf('December 28, 2026</time> · SMP')<u.indexOf('December 26, 2026</time> · SMP'));
 assert.ok(u.indexOf('December 26, 2026</time> · SMP')<u.indexOf('December 21, 2026 · earlier SMP notes'));
 for(const n of allNotes){
  assert.ok(u.includes('id="'+n.id+'"'));assert.ok(u.includes('href="'+n.href+'"'));assert.ok(u.includes(n.status));
 }
 for(const id of ['smp-shops','smp-coins','smp-atlas','winter-field-guide']) assert.ok(u.includes('id="'+id+'"'));
 assert.match(u,/Access remains whitelisted/);
 assert.match(u,/Installed does not mean a feature is open to players/);
 assert.doesNotMatch(u,/\/lp |\/ecrates |\/astralite give|Paper build|R18|provider token/i);
});

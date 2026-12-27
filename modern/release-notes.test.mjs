import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {currentReleaseDate,currentReleaseLabel,currentReleaseNotes,homeReleaseNotes} from './release-notes.mjs';
import {earnedCratesPage,earnedCrateTeaser,catalog} from './earned-crates-page.mjs';
const home=()=>fs.readFileSync('dist/index.html','utf8');
const updates=()=>fs.readFileSync('dist/updates/index.html','utf8');
test('verified current release date and five distinct player-facing entries',()=>{
 assert.equal(currentReleaseDate,'2026-12-26');assert.match(currentReleaseLabel,/December 26, 2026/);
 assert.equal(currentReleaseNotes.length,5);assert.equal(new Set(currentReleaseNotes.map(n=>n.id)).size,5);
 assert.deepEqual(currentReleaseNotes.map(n=>n.status),['Installed · closed','Operator testing','Checkout closed','Live · private','In development']);
 assert.deepEqual(homeReleaseNotes,currentReleaseNotes.slice(0,3));
 assert.ok(currentReleaseNotes.every(n=>Object.isFrozen(n)&&/^\/[a-z-]+\/$/.test(n.href)));
});
test('no availability or paid crate claim is introduced',()=>{
 assert.match(currentReleaseNotes[0].summary,/Redemption and crate openings remain disabled/);
 assert.match(currentReleaseNotes[0].summary,/not real-money purchases/);
 assert.match(currentReleaseNotes[2].summary,/Purchases and delivery are not enabled/);
 assert.match(currentReleaseNotes[2].summary,/paid crate keys are not offered/);
 assert.match(currentReleaseNotes[3].summary,/web buying remains disabled/);
 assert.match(currentReleaseNotes[4].summary,/not available yet/);
 assert.equal(catalog.status,'STAGED_NOT_LIVE');assert.equal(catalog.paid_keys_enabled,false);
 assert.match(earnedCrateTeaser,/opening and key redemption remain disabled/);
 assert.match(earnedCratesPage,/merchant key redemption are disabled/);
});
test('home links to the same release entries instead of stale notes',()=>{
 const h=home(),u=updates();
 assert.match(h,/<time datetime="2026-12-26">December 26, 2026<\/time>/);
 for(const n of homeReleaseNotes){
  assert.ok(h.includes('href="/updates/#'+n.id+'"'));assert.ok(u.includes('id="'+n.id+'"'));
 }
 assert.ok(!h.includes('href="/updates/#smp-shops"'));
});
test('current update timeline retains older anchors and explicit status distinctions',()=>{
 const u=updates();
 assert.ok(u.indexOf('December 26, 2026</time> · SMP')<u.indexOf('December 21, 2026 · earlier SMP notes'));
 for(const n of currentReleaseNotes){
  assert.ok(u.includes('id="'+n.id+'"'));assert.ok(u.includes('href="'+n.href+'"'));assert.ok(u.includes(n.status));
 }
 for(const id of ['smp-shops','smp-coins','smp-atlas','winter-field-guide']) assert.ok(u.includes('id="'+id+'"'));
 assert.match(u,/Access remains whitelisted/);
 assert.match(u,/Installed does not mean a feature is open to players/);
 assert.doesNotMatch(u,/\/lp |\/ecrates |\/astralite give|Paper build|R18|provider token/i);
});

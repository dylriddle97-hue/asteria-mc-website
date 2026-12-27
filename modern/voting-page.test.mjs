import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {listingUrl,validateVotingState,renderVotingGuide,votingGuide,votingTeaser} from './voting-page.mjs';
const state=()=>JSON.parse(fs.readFileSync(new URL('./voting-state.json',import.meta.url)));
test('exact provider listing generation: no usernames, arbitrary host or query',()=>{
 assert.equal(listingUrl('minecraftservers-org','123456'),'https://minecraftservers.org/vote/123456');
 assert.equal(listingUrl('minecraft-server-list-com','123456'),'https://minecraft-server-list.com/server/123456/#vote');
 for(const id of ['0','01','1/2','1?username=test','https://evil.example','1#abc','1%2f2','1234567890123','1\n','١',' 1',1,null,undefined,''])assert.throws(()=>listingUrl('minecraftservers-org',id));
 for(const p of ['minecraft-serverlist-com','__proto__','constructor','evil.example','minecraftservers-org.evil.example',null])assert.throws(()=>listingUrl(p,'123456'));
});
test('guide-only configuration rejects any activation, IDs, duplicates, secrets or rewards',()=>{
 assert.equal(validateVotingState(state()).listings.length,2);
 for(const mut of [s=>s.mode='ACTIVE',s=>s.rewards_enabled=true,s=>s.listings[0].listing_id='123456',s=>s.listings[0].status='PUBLISHED',s=>s.listings[0].id='__proto__',s=>s.listings[1].id=s.listings[0].id,s=>s.listings.pop(),s=>s.listings[0].token='secret',s=>s.owner_email='fake@example.invalid',s=>s.listings.push({id:'other'}),s=>s.listings=[null,null]]){
  const s=state();mut(s);assert.throws(()=>renderVotingGuide(s));
 }
});
test('real guide has truthful beta copy, no external links, no inputs and no reward affordance',()=>{
 assert.match(votingGuide,/No Asteria server listing is published/);
 assert.match(votingGuide,/No votes, claims, weekly payouts or voting rewards/);
 assert.match(votingGuide,/<code>\/vote<\/code>/);
 assert.equal((votingGuide.match(/class="voting-provider"/g)||[]).length,2);
 assert.equal((votingGuide.match(/class="voting-disabled">Not available/g)||[]).length,2);
 assert.doesNotMatch(votingGuide,/href="https?:|<form|<input|<button|<script|<iframe|<img src="https?:/i);
 assert.match(votingTeaser,/href="\/vote\/"/);
 const hrefs=[...votingGuide.matchAll(/href="([^"]+)"/g)].map(x=>x[1]);
 assert.deepEqual(hrefs,['#voting-status','/community/','/rules/','/updates/']);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {discordUrl,discordCard,accountSteps,communityPage,joinPage,rulesPage,discoverPage} from './community-pages.mjs';
import {votingTeaser} from './voting-page.mjs';
import {earnedCrateTeaser} from './earned-crates-page.mjs';
const pages=[communityPage(votingTeaser),joinPage('<div data-test-status>Current server status</div>'),rulesPage,discoverPage(earnedCrateTeaser)];
const links=s=>[...s.matchAll(/href="([^"]+)"/g)].map(m=>m[1]);
test('Discord exact named server link, no fabricated invite or silent data forwarding',()=>{
 assert.equal(discordUrl,'https://discord.com/channels/1581830417487495301');
 for(const html of pages.slice(0,2)){
  assert.equal(links(html).filter(x=>x===discordUrl).length,2);
  assert.match(html,/direct server link opens Discord; it is not an invitation/);
  assert.match(html,/access depends on the server’s settings/);
  assert.doesNotMatch(html,/discord\.gg|discord\.com\/invite|discord\.com\/channels\/[^"]+[?#]|<iframe|<form|<script/i);
  assert.match(html,/referrerpolicy="no-referrer" rel="noreferrer"/);
 }
});
test('forum remains closed, categories accurate, no active or speculative forum endpoint',()=>{
 const html=pages[0];
 assert.match(html,/In development/);
 assert.match(html,/It is not open yet/);
 for(const category of ['General','Builds','Trading','Suggestions','Help'])assert.match(html,new RegExp('>'+category+'<'));
 assert.match(html,/independent alias/);
 assert.ok(links(html).includes('/account-help/'));
 assert.ok(links(html).includes('/vote/'));
 assert.ok(links(html).includes('/rules/#reporting'));
 assert.ok(!links(html).some(x=>/forum\.html|\/api\/forum|\/forum\//.test(x)));
});
test('join and account instructions accurately separate whitelist, private profile and public stats',()=>{
 const html=pages[1];
 for(const phrase of ['whitelisted accounts','18+ survival community','Minecraft Java Edition','Paper 26.4','accept the resource pack','wait for staff authorization'])assert.ok(html.includes(phrase),phrase);
 for(const cmd of ['/atlas link','/atlas statsoff','/atlas statson'])assert.ok(accountSteps.includes('<code>'+cmd+'</code>'));
 assert.match(accountSteps,/single-use and expires/);
 assert.match(accountSteps,/No command or password is needed/);assert.match(accountSteps,/Server Links/);assert.match(accountSteps,/signed in for 30 days/);
 assert.doesNotMatch(accountSteps,/\/atlas profile/);
 assert.match(accountSteps,/Never send it to anyone else/);
 assert.match(accountSteps,/Gameplay rankings report automatically/);
 assert.match(accountSteps,/bank balance and map location stay private/);
 assert.match(html,/data-test-status/);
});
test('nine charter sections with exact unique anchors, adult eligibility not adult content, fair trade and private reports',()=>{
 const ids=[...rulesPage.matchAll(/<section class="community-rule" id="([^"]+)"/g)].map(x=>x[1]);
 assert.equal(ids.length,9);assert.equal(new Set(ids).size,9);
 assert.deepEqual(links(rulesPage).filter(x=>x.startsWith('#')),['#eligibility',...ids.map(x=>'#'+x)]);
 for(const phrase of ['aged 18 or older','does not make explicit sexual content','No harassment','hidden coordinates','No hacked clients','during the closed beta','counterfeit currency','store is currently closed to checkout','contact staff privately','request a review'])assert.ok(rulesPage.includes(phrase),phrase);
 assert.ok(links(rulesPage).includes('https://www.minecraft.net/en-us/usage-guidelines'));
});
test('six SMP activity cards, accurate feature state and archived RPG boundary',()=>{
 const html=pages[3];
 assert.equal((html.match(/class="community-way-top"/g)||[]).length,6);
 for(const phrase of ['Live · closed beta','Live · private','Operator testing','Linked beta preview','web buying is not enabled','Live statistics','More ways to play','not active SMP features'])assert.ok(html.includes(phrase));
 assert.doesNotMatch(html,/market-plaza|home-feature-/);
 assert.ok(links(html).includes('/archive/'));
});
test('four unique first-party decorative vector artworks, no duplicate hero assets or active embeds, one heading each',()=>{
 const artwork=pages.map(h=>h.match(/<svg viewBox="0 0 240 192"[\s\S]+?<\/svg>/)?.[0]);
 assert.equal(new Set(artwork).size,4);assert.ok(artwork.every(x=>x.includes('aria-hidden="true" focusable="false"')));
 for(const page of pages){assert.equal((page.match(/<h1>/g)||[]).length,1);assert.doesNotMatch(page,/<iframe|<object|<script|<form|<input/i);assert.doesNotMatch(page,/href="javascript:/i)}
 const css=fs.readFileSync(new URL('./theme.css',import.meta.url),'utf8');
 assert.match(css,/@media\(max-width:650px\)\{\.community-hero,\.community-grid,\.discover-ways\{grid-template-columns:minmax\(0,1fr\)\}/);
});

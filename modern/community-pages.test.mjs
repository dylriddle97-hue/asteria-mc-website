import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {discordUrl,discordCard,accountSteps,joinPage,rulesPage,discoverPage} from './community-pages.mjs';
import {earnedCrateTeaser} from './earned-crates-page.mjs';
const pages=[joinPage('<div data-test-status>Current server status</div>'),rulesPage,discoverPage(earnedCrateTeaser)];
const links=s=>[...s.matchAll(/href="([^"]+)"/g)].map(m=>m[1]);
test('Discord uses only the owner’s permanent invite, no other link or silent data forwarding',()=>{
 assert.equal(discordUrl,'https://discord.gg/7rNe927YH5');
 assert.match(pages[0],/Joining Discord does not add you to the Minecraft whitelist/);
 for(const [i,count] of [2,2,1].entries()){
  const html=pages[i];
  assert.equal(links(html).filter(x=>x===discordUrl).length,count);
  assert.doesNotMatch(html,/discord\.gg\/(?!7rNe927YH5")|discord\.com\/(?:invite|channels)|<iframe|<form|<script/i);
  assert.match(html,/referrerpolicy="no-referrer" rel="noreferrer"/);
 }
});
test('join and account instructions accurately separate whitelist, private profile and public stats',()=>{
 const html=pages[0];
 for(const phrase of ['whitelisted accounts','18+ survival community','Minecraft Java Edition','Paper 26.4','accept the resource pack','wait for staff authorization'])assert.ok(html.includes(phrase),phrase);
 for(const cmd of ['/atlas statsoff','/atlas statson'])assert.ok(accountSteps.includes('<code>'+cmd+'</code>'));
 assert.match(accountSteps,/personal and works once/);
 assert.match(accountSteps,/Press Escape and click Server Links/);assert.doesNotMatch(accountSteps,/chat/i);
 assert.match(accountSteps,/No command or password is needed/);assert.match(accountSteps,/Server Links/);assert.match(accountSteps,/signed in for 30 days/);
 assert.doesNotMatch(accountSteps,/\/atlas (profile|link)/);
 assert.match(accountSteps,/Never send it to anyone else/);
 assert.match(accountSteps,/Gameplay rankings report automatically/);
 assert.match(accountSteps,/bank balance and map location stay private/);
 assert.match(html,/data-test-status/);
});
test('the join guide explains every sidebar line and how to hide it',()=>{
 const html=pages[0].slice(pages[0].indexOf('id="stats-sidebar"'));
 for(const line of ['Crowns','Astralite','Kills','Deaths','Playtime','Location'])assert.ok(html.includes('<strong>'+line+'</strong>'),line);
 assert.ok(html.includes('<code>/sidebar</code>'));
});
test('nine charter sections with exact unique anchors, adult eligibility not adult content, fair trade and private reports',()=>{
 const ids=[...rulesPage.matchAll(/<section class="community-rule" id="([^"]+)"/g)].map(x=>x[1]);
 assert.equal(ids.length,9);assert.equal(new Set(ids).size,9);
 assert.deepEqual(links(rulesPage).filter(x=>x.startsWith('#')),['#eligibility',...ids.map(x=>'#'+x)]);
 for(const phrase of ['aged 18 or older','does not make explicit sexual content','No harassment','hidden coordinates','No hacked clients','subject to staff guidance','counterfeit currency','only official place to buy','contact staff privately','request a review'])assert.ok(rulesPage.includes(phrase),phrase);
 assert.ok(links(rulesPage).includes('https://www.minecraft.net/en-us/usage-guidelines'));
});
test('six SMP activity cards, accurate feature state and no old RPG guides',()=>{
 const html=pages[2];
 assert.equal((html.match(/class="community-way-top"/g)||[]).length,6);
 for(const phrase of ['Not open yet','web buying is not enabled','More ways to play'])assert.ok(html.includes(phrase));
 assert.doesNotMatch(html,/market-plaza|home-feature-/);
 assert.doesNotMatch(html,/RPG|\/archive\//);
});
test('three unique first-party decorative scenes, no duplicate hero assets or active embeds, one heading each',()=>{
 const artwork=pages.map(h=>h.match(/<img class="scene-art" src="(\/assets\/scenes\/[a-z]+-1200\.webp)"[^>]*alt=""/)?.[1]);
 assert.equal(new Set(artwork).size,3);assert.ok(artwork.every(x=>x&&fs.existsSync(new URL('../site'+x,import.meta.url))));
 for(const page of pages){assert.equal((page.match(/<h1>/g)||[]).length,1);assert.doesNotMatch(page,/<iframe|<object|<script|<form|<input/i);assert.doesNotMatch(page,/href="javascript:/i)}
 const css=fs.readFileSync(new URL('./theme.css',import.meta.url),'utf8');
 assert.match(css,/@media\(max-width:650px\)\{\.community-hero,\.community-grid,\.discover-ways\{grid-template-columns:minmax\(0,1fr\)\}/);
});

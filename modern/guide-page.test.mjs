import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {guidePage,guideSteps,commandGroups} from './guide-page.mjs';
import {discordUrl} from './community-pages.mjs';
const html=guidePage('<div data-test-status></div>');
const at=id=>{const i=html.indexOf('<section class="guide-step" id="'+id+'"');assert.ok(i>0,id);return i;};
test('the guide follows the order a new player needs, with Crowns before other money matters',()=>{
 const order=['can-you-play','whitelist','add-server','resource-pack','first-landing','sidebar','player-hub','economy','market','crowns','merchants','auction-house','first-night','set-home','protect','astralite','keys','crates','gear','commands','not-open','help','links'];
 order.map(at).reduce((a,b)=>{assert.ok(a<b);return b;});
 assert.match(html,/data-test-status/);
});
test('ids are unique and every jump link has a target',()=>{
 const ids=[...html.matchAll(/ id="([^"]+)"/g)].map(m=>m[1]);
 assert.equal(new Set(ids).size,ids.length);
 for(const [,id] of html.matchAll(/href="#([^"]+)"/g))assert.ok(ids.includes(id),id);
 for(const [id] of guideSteps)assert.ok(html.includes('<li><a href="#'+id+'">'),id);
 assert.equal((html.match(/<h1>/g)||[]).length,1);
});
test('only commands that ordinary players have are taught',()=>{
 const allowed=['/guide','/warp market','/sethome','/home','/tpa','/tpaccept','/tpdeny','/msg','/r','/sidebar','/astraliteplaytime','/asteriaitem refresh','/atlas profile','/atlas statsoff','/atlas statson','/atlas revoke'];
 const used=[...html.matchAll(/<code>(\/[^<]*)<\/code>/g)].map(m=>m[1]);
 assert.ok(used.length>30);
 for(const c of used)assert.ok(allowed.some(a=>c===a||c.startsWith(a+' ')),c);
 for(const c of allowed)assert.ok(commandGroups.flatMap(([,rows])=>rows).some(([x])=>x===c||x.startsWith(c+' ')),c+' is missing from the command list');
 assert.doesNotMatch(html,/atlas link|\/spawn|\/rtp|\/bounty|\/back|\/tpahere/);
});
test('features that are closed are not presented as open',()=>{
 const closed=html.slice(at('not-open'),at('help'));
 for(const x of ['Player bounties','Voting rewards','Trading on the website'])assert.ok(closed.includes(x),x);
 assert.match(html,/There are no land claims/);
 assert.doesNotMatch(html,/30 Crowns|Still in testing|\/delhome/);
});
test('pictures exist, and links use only Asteria’s own invite',()=>{
 for(const [,src] of html.matchAll(/(?:src="|, )(\/assets\/[^" ]+)/g))assert.ok(fs.existsSync(new URL('../site'+src,import.meta.url)),src);
 for(const [img] of html.matchAll(/<img [^>]+>/g))assert.match(img,/alt="[^"]*"/);
 assert.ok(html.includes(discordUrl));
 assert.doesNotMatch(html,/discord\.gg\/(?!7rNe927YH5")|<iframe|<form|<script/);
});
test('Astralite is shown with its in-game pictures, menus and how to use them',()=>{
 const astralite=html.slice(at('astralite'),at('keys')),keys=html.slice(at('keys'),at('crates'));
 assert.match(astralite,/custom currency made for this server/);
 for(const x of ['raw','refined','ore','npcs','refiner','exact','vault'])assert.ok(astralite.includes('/assets/guide/astralite-'+x+'-'),x);
 for(const x of ['merchant','confirm'])assert.ok(keys.includes('/assets/guide/astralite-'+x+'-'),x);
 for(const x of ['Use the Refiner','Use the Custodian Vault'])assert.ok(astralite.includes(x),x);
 assert.ok(keys.includes('Use the Astral Merchant'));
});
test('the welcome message promises only the guide and Discord',()=>{
 const landing=html.slice(at('first-landing'),at('sidebar'));
 assert.doesNotMatch(landing,/private map|your account/);
});
test('no beta or operator labels, apart from the name of the Discord channel',()=>{
 assert.doesNotMatch(html.replaceAll('#beta-application',''),/\bbeta\b|operator|testing|\bOP\b/i);
});

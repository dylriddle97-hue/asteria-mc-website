import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {guidePage,guideSteps,commandGroups,earnedItemCatalogue} from './guide-page.mjs';
import {discordUrl} from './community-pages.mjs';
const html=guidePage('<div data-test-status></div>');
const at=id=>{const i=html.indexOf('<section class="guide-step" id="'+id+'"');assert.ok(i>0,id);return i;};
test('the guide follows the order a new player needs, with Crowns before other money matters',()=>{
 const order=['can-you-play','whitelist','add-server','resource-pack','first-landing','sidebar','player-hub','economy','market','crowns','merchants','auction-house','first-night','set-home','protect','astralite','keys','earned-items','crates','gear','commands','not-open','help','links'];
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
 const allowed=['/guide','/warp market','/sethome','/home','/delhome legacy-name','/tpa','/tpaccept','/tpdeny','/msg','/r','/sidebar','/astraliteplaytime','/asteriaitem refresh','/atlas profile','/atlas statsoff','/atlas statson','/atlas revoke'];
 const used=[...html.matchAll(/<code>(\/[^<]*)<\/code>/g)].map(m=>m[1]);
 assert.ok(used.length>30);
 for(const c of used)assert.ok(allowed.some(a=>c===a||c.startsWith(a+' ')),c);
 for(const c of allowed)assert.ok(commandGroups.flatMap(([,rows])=>rows).some(([x])=>x===c||x.startsWith(c+' ')),c+' is missing from the command list');
 assert.doesNotMatch(html,/atlas link|\/spawn|\/rtp|\/bounty|\/back|\/tpahere/);
});
test('features that are closed are not presented as open',()=>{
 const closed=html.slice(at('not-open'),at('help'));
 for(const x of ['Player bounties','Voting rewards','Trading on the website','Earned crate keys','Held Mythic abilities and gear extras'])assert.ok(closed.includes(x),x);
 assert.match(html,/There are no land claims/);
 assert.doesNotMatch(html,/30 Crowns|Still in testing/);
});
test('pictures exist, and links use only Asteria’s own invite',()=>{
 for(const [,src] of html.matchAll(/(?:src="|, )(\/assets\/[^" ]+)/g))assert.ok(fs.existsSync(new URL('../site'+src,import.meta.url)),src);
 for(const [img] of html.matchAll(/<img [^>]+>/g))assert.match(img,/alt="[^"]*"/);
 assert.ok(html.includes(discordUrl));
 assert.doesNotMatch(html,/discord\.gg\/(?!7rNe927YH5")|<iframe|<form|<script/);
});
test('Astralite is shown with its in-game pictures, menus and how to use them',()=>{
 const astralite=html.slice(at('astralite'),at('keys')),keys=html.slice(at('keys'),at('earned-items'));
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

test('legacy virtual home deletion is exact-name confirmation only; physical homes remain break-and-confirm',()=>{
 const homes=html.slice(at('set-home'),at('protect'));
 assert.match(homes,/three homes<\/strong> total, including any older virtual homes/);
 assert.match(homes,/remove a physical home, break its Home Bed yourself and confirm/);
 assert.match(homes,/older virtual home with no Home Bed, type <code>\/delhome legacy-name<\/code> using its exact name, then confirm/);
 assert.match(homes,/Cancel keeps the old home. Do not use this command for physical Home Beds/);
 const commands=commandGroups.flatMap(([,rows])=>rows).filter(([command])=>command.startsWith('/delhome'));
 assert.deepEqual(commands,[['/delhome legacy-name','For an older named home with no physical Home Bed only. Type its exact name, then confirm. Cancel keeps the home. For a Home Bed, break it yourself and confirm instead.']]);
 assert.ok([...html.matchAll(/<code>(\/delhome[^<]*)<\/code>/g)].every(([,command])=>command==='/delhome legacy-name'));
});
test('earned item catalogue has all exact 16 terms and distinguishes server-side availability from unverified player use',()=>{
 const expected={
  socketable_chestplate:[750,2],gem_aegis_core:[1500,1],gem_zephyr_stride:[1250,1],gem_solar_flare:[1500,1],
  gem_void_siphon:[2000,1],gem_frostbite_ward:[1750,1],gem_arcane_magnet:[2000,1],elixir_titan_blood:[500,3],
  hourglass_chronos:[500,3],scroll_phoenix_rebirth:[600,2],tonic_shadow_veil:[350,3],crystal_stormcaller:[400,3],
  evolving_blade:[1250,1],evolving_pickaxe:[1250,1],evolving_axe:[1250,1],evolving_bow:[1250,1]
 };
 assert.equal(earnedItemCatalogue.length,16);
 assert.deepEqual(Object.fromEntries(earnedItemCatalogue.map(([id,,,price,limit])=>[id,[price,limit]])),expected);
 const preview=html.slice(at('earned-items'),at('crates'));
 assert.match(preview,/Available in the game.*16 guaranteed item offers have been enabled and checked on the server. Real-player purchase and visual checks are still pending/);
 assert.match(preview,/Gems and consumables or Evolving gear/);
 assert.match(preview,/00:00 UTC on Monday/);
 assert.match(preview,/Tunnel Surge.*Speed III and Haste V for 15 seconds, with a 30-second cooldown/);
 assert.match(preview,/not Crowns, real money or crate keys/);
 assert.match(preview,/No random roll is involved/);
 assert.match(preview,/Each listed weekly quota applies separately to its own item/);
 assert.match(preview,/bound to the buyer/);
 assert.match(preview,/Earned key redemption and paid checkout remain closed/);
 assert.equal((preview.match(/<tbody>.*?<\/tbody>/s)[0].match(/<tr>/g)||[]).length,16);
 for(const [id,title,type,cost,limit] of earnedItemCatalogue){
  const menu=id.split('_').map(word=>word[0].toUpperCase()+word.slice(1)).join(' ');
  assert.ok(preview.includes('<th scope="row">'+title+'<br><small>Menu: '+menu+'</small></th><td>'+type+'</td><td>'+cost.toLocaleString('en-US')+'</td><td>'+limit+'</td>'),title);
 }
 assert.doesNotMatch(preview,/<th scope="row">[^<]*(?:Ascension|Sovereign|Mythic|Worldender|Worldshaper|Cosmos|Reality Shatter|Singularity)/i);
});
test('earned key menu previews do not instruct redemption; ordinary crate and paid store states unchanged',()=>{
 const keys=html.slice(at('keys'),at('earned-items'));
 assert.match(keys,/Earned key redemption is not open/);
 assert.match(keys,/planned redemption interface/);
 assert.match(keys,/not instructions to acquire a key/);
 assert.match(keys,/Paid key checkout.*is also closed/);
 assert.doesNotMatch(keys,/Click Redeem\.|then click Redeem|key goes straight into your inventory|Trade Refined Astralite for them/);
 assert.doesNotMatch(html,/Trade it for crate keys|it buys crate keys|Store<\/a> also sells keys/);
 assert.match(html.slice(at('crates'),at('gear')),/Five crates stand in the market. Each holds 13 possible rewards/);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {policySections,privacyPage,contactEmail} from './privacy-page.mjs';
import {discordUrl} from './community-pages.mjs';
const html=fs.readFileSync('dist/privacy/index.html','utf8'),text=id=>policySections.find(s=>s[0]===id)[2];
test('the policy covers the website, server, Minecraft, PayNow, Discord, retention, rights and contact, each linked from the top',()=>{
 const ids=policySections.map(s=>s[0]);
 assert.deepEqual(ids,['about','minecraft','collect','use','public','cookies','payments','discord','sharing','retention','choices','security','age','changes','contact']);
 for(const id of ids){assert.ok(privacyPage.includes('href="#'+id+'"'));assert.equal(html.split('id="'+id+'"').length,2,id);}
 assert.equal((privacyPage.match(/<h1>/g)||[]).length,1);
});
test('it states that Asteria is not affiliated with Mojang or Microsoft and who handles payments',()=>{
 assert.match(text('minecraft'),/not an official Minecraft product.*not approved by or associated with Mojang or Microsoft/i);
 assert.match(text('payments'),/merchant of record/);assert.match(text('payments'),/never receives or stores your full card number/);
 assert.ok(text('payments').includes('https://paynow.gg/legal/privacy-policy'));
 assert.ok(text('contact').includes('mailto:'+contactEmail));
});
test('Discord replaces the planned forum, and no page mentions a forum outside the guide',()=>{
 assert.ok(text('discord').includes(discordUrl));
 for(const page of ['privacy','updates','rules','play','discover','account-help','store'])assert.doesNotMatch(fs.readFileSync('dist/'+page+'/index.html','utf8'),/\bforum/i,page);
});
test('retention periods match the Player Hub',()=>{
 for(const s of ['30 days after you last joined','30 minutes, or until it is used','Up to 180 days','90 days'])assert.ok(text('retention').includes(s),s);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import {announcement,announcementBar} from './announcement.mjs';
import {discordUrl} from './community-pages.mjs';
import {homeGrid} from './home-grid.mjs';

test('the announcement sits above the home page boxes and links to the Asteria Discord',()=>{
 const bar=announcementBar({...announcement,enabled:true});
 assert.ok(bar.includes('href="'+discordUrl+'"'));
 assert.match(bar,/whitelist/);
 if(announcement.enabled){const home=homeGrid('','');assert.ok(home.indexOf('home-announcement')<home.indexOf('portal-grid'));}
});
test('switching the announcement off removes it completely',()=>{
 assert.equal(announcementBar({...announcement,enabled:false}),'');
});

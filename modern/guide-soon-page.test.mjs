import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {guideSoonPage} from './guide-soon-page.mjs';
test('the guide address opens a short page that says the guide is coming, and search engines skip it',()=>{
 assert.match(guideSoonPage,/coming soon/);
 assert.doesNotMatch(guideSoonPage,/atlas link/);
 const built=fs.readFileSync('dist/guide/index.html','utf8');
 assert.ok(built.includes(guideSoonPage));
 assert.match(built,/<meta name="robots" content="noindex, follow">/);
 assert.match(built,/rel="canonical" href="https:\/\/asteriamc\.com\/guide\/"/);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {announcement} from './announcement.mjs';
// Dylan, 2026-12-30: only the announcement on the home page mentions the beta. No other beta, operator or testing labels.
// The Discord channel for applications is really called #beta-application, so its name may stay.
test('only the home page announcement mentions the beta',()=>{
 const wording=/\bbeta\b|operator|\bOPs?\b|\b(?:in|still|staff|live) testing\b|staging|\btested\b/i;
 for(const file of fs.readdirSync('dist',{recursive:true}).map(String).filter(f=>f.endsWith('.html')&&!f.startsWith('guide/'))){
  const html=fs.readFileSync('dist/'+file,'utf8').replaceAll('#beta-application','').replace(announcement.text.replaceAll('#beta-application',''),'');
  assert.doesNotMatch(html,wording,file);
 }
 assert.match(fs.readFileSync('dist/index.html','utf8'),/closed beta/);
});

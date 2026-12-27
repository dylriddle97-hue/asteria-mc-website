import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
const read=(name)=>readFileSync(new URL(name,import.meta.url),'utf8');
test('actual Worker build runs all modern tests before packaging',()=>{
  const build=read('./release-build.sh');
  assert.match(build,/node modern\/build\.mjs --production\nnode modern\/test-all\.mjs/);
  assert.match(build,/python modern\/check-links\.py/);
  const runner=read('./test-all.mjs');
  assert.match(runner,/names\.length<14/);
  assert.match(runner,/\['--test',\.\.\.names\.map/);
  const files=readdirSync(new URL('.',import.meta.url)).filter(n=>n.endsWith('.test.mjs'));
  for(const f of ['community-pages.test.mjs','navigation.test.mjs','snowfall.test.mjs','release-gates.test.mjs'])assert.ok(files.includes(f),f);
});
test('main CI produces current modern review artifact and cannot deploy',()=>{
  const ci=read('../.github/workflows/package-cloudflare-pages.yml');
  assert.match(ci,/bash modern\/release-build\.sh/);
  assert.match(ci,/path: dist\//);
  assert.match(ci,/asteria-main-worker-static-review/);
  assert.doesNotMatch(ci,/wrangler (?:deploy|pages deploy|versions upload)|secrets\.|deployments: write|path: site\//);
});

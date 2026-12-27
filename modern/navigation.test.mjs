import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const build=fs.readFileSync(new URL('./build.mjs',import.meta.url),'utf8');
const css=fs.readFileSync(new URL('./theme.css',import.meta.url),'utf8');
const browser=fs.readFileSync(new URL('./browser.js',import.meta.url),'utf8');
const simulator=fs.readFileSync(new URL('./serve.mjs',import.meta.url),'utf8');
test('shared shell has one Play CTA, accessible disclosure and no-script DOM order',()=>{
 assert.match(build,/<a class="skip" href="#main">Skip to content<\/a>/);
 assert.match(build,/<button type="button" class="nav-toggle" aria-expanded="false" aria-controls="main-nav" hidden>Menu<\/button><nav id="main-nav" aria-label="Main navigation">/);
 assert.match(build,/<\/nav>\$\{button\('\/play\/','Play Now','primary nav-play'\)\}/);
 assert.equal((build.match(/primary nav-play/g)||[]).length,1);
 assert.match(build,/<main id="main" tabindex="-1"/);
});
test('only an initialized mobile disclosure hides nav, no CSS order mismatch',()=>{
 assert.match(css,/\.nav-toggle:not\(\[hidden\]\)\[aria-expanded="false"\]~nav\{display:none\}/);
 assert.doesNotMatch(css,/\.nav-toggle\[aria-expanded="false"\]~nav/);
 assert.doesNotMatch(css,/\.header nav\{[^}]*order:4/);
 assert.match(browser,/import \{setupNavigation\} from '\.\/navigation\.mjs';/);
 assert.match(browser,/setupNavigation\(document,window\)/);
 assert.match(build,/copyFileSync\('modern\/navigation\.mjs',out\+'\/navigation\.mjs'\)/);
 assert.match(simulator,/'\.mjs':'text\/javascript; charset=utf-8'/);
});

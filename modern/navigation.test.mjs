import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {discordUrl} from './community-pages.mjs';
const build=fs.readFileSync(new URL('./build.mjs',import.meta.url),'utf8');
const css=fs.readFileSync(new URL('./theme.css',import.meta.url),'utf8');
const browser=fs.readFileSync(new URL('./browser.js',import.meta.url),'utf8');
const simulator=fs.readFileSync(new URL('./serve.mjs',import.meta.url),'utf8');
test('shared shell has one Join Discord button, accessible disclosure and no-script DOM order',()=>{
 assert.match(build,/<a class="skip" href="#main">Skip to content<\/a>/);
 assert.match(build,/<button type="button" class="nav-toggle" aria-expanded="false" aria-controls="main-nav" hidden>Menu<\/button><nav id="main-nav" aria-label="Main navigation">/);
 assert.match(build,/<\/nav>\$\{discordButton\}/);
 assert.equal((build.match(/primary nav-discord/g)||[]).length,1);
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
test('every page has the short menu, the current page mark and Join Discord',()=>{
 for(const [page,current] of [['index.html','Home'],['store/index.html','Store'],['archive/index.html',null]]){
  const html=fs.readFileSync('dist/'+page,'utf8'),nav=html.match(/<nav id="main-nav"[^>]*>(.*?)<\/nav>/)[1];
  assert.deepEqual([...nav.matchAll(/>([^<]+)<\/a>/g)].map(m=>m[1]),['Home','Discover','Marketplace','Store'],page);
  const more=html.match(/<nav aria-label="More from Asteria">(.*?)<\/nav>/)[1];
  for(const link of ['/vote/','/stats/','https://atlas.asteriamc.com/?view=account'])assert.ok(more.includes('href="'+link+'"'),page+' footer '+link);
  assert.equal(nav.match(/aria-current="page">([^<]+)</)?.[1]??null,current,page);
  assert.ok(html.includes('class="button primary nav-discord" href="'+discordUrl+'"'),page);
  assert.doesNotMatch(html,/Play Now/,page);
 }
});
test('the header is the same on every page, so nothing moves between pages',()=>{
 const header=page=>fs.readFileSync('dist/'+page,'utf8').match(/<header class="header">.*?<\/header>/s)[0].replace(/ aria-current="[^"]*"/,'');
 for(const page of fs.readdirSync('dist',{recursive:true}).map(String).filter(f=>f.endsWith('.html')&&fs.readFileSync('dist/'+f,'utf8').includes('<header class="header">')))assert.equal(header(page),header('index.html'),page);
 // Page-specific header styles are what made it jump on the store page.
 assert.doesNotMatch(css,/\.(header|navwrap|word|nav-[a-z]+)[^,{}]*:has\(|:has\([^)]*\)[^,{}]*\.(header|navwrap|nav-)/);
 assert.match(css,/@media\(min-width:1081px\)\{\.navwrap\{display:grid;grid-template-columns:1fr auto 1fr\}/);
});
test('only the store page has the cart button, at the start of the page content',()=>{
 assert.match(fs.readFileSync('dist/store/index.html','utf8'),/<main id="main"[^>]*><div class="wrap store-shell">\s*<button type="button" class="cart-button" id="cart-button"/);
 for(const page of ['index.html','crates/index.html'])assert.doesNotMatch(fs.readFileSync('dist/'+page,'utf8'),/cart-button/,page);
});
test('Player Hub links open My Account and World Atlas links name the map view',()=>{
 for(const page of ['index.html','discover/index.html','play/index.html','marketplace/index.html','account-help/index.html','stats/index.html']){
  const html=fs.readFileSync('dist/'+page,'utf8');
  assert.match(html,/<a href="https:\/\/atlas\.asteriamc\.com\/\?view=account">Player Hub<\/a>/,page);
  assert.doesNotMatch(html,/href="https:\/\/atlas\.asteriamc\.com\/"/,page);
 }
 for(const page of ['discover/index.html','account-help/index.html'])assert.match(fs.readFileSync('dist/'+page,'utf8'),/href="https:\/\/atlas\.asteriamc\.com\/\?view=map"[^>]*>Open World Atlas</,page);
});
test('no page tells a player to type a command to sign in',()=>{
 const pages=fs.readdirSync('dist',{recursive:true}).map(String).filter(f=>f.endsWith('.html'));
 assert.ok(pages.length>400);
 for(const page of pages)assert.doesNotMatch(fs.readFileSync('dist/'+page,'utf8'),/\/atlas link/,page);
});
test('the Community page is gone, nothing links to it and the old address goes home',()=>{
 const files=fs.readdirSync('dist',{recursive:true}).map(String).filter(f=>/\.(html|js|mjs|json|xml)$/.test(f));
 for(const file of files)assert.doesNotMatch(fs.readFileSync('dist/'+file,'utf8'),/(["'(]|asteriamc\.com)\/community\b/,file);
 assert.match(fs.readFileSync('dist/community/index.html','utf8'),/moved to <a href="\/">/);
});

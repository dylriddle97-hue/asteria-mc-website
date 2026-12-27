import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {statsPage} from './stats-page.mjs';
// Synthetic DOM harness; actual browser automation is an additional release gate.
class El {
 constructor(tag='div'){this.tag=tag;this.children=[];this.attrs={};this.dataset={};this.listeners={};this.value='';this.hidden=false;this.disabled=false;this._text='';}
 append(...nodes){this.children.push(...nodes);}
 replaceChildren(...nodes){this.children=nodes;this._text='';}
 set textContent(x){this.children=[];this._text=String(x);}
 get textContent(){return this._text+this.children.map(x=>typeof x==='string'?x:x.textContent).join('');}
 setAttribute(k,v){this.attrs[k]=String(v);}
 addEventListener(k,fn){this.listeners[k]=fn;}
 showModal(){this.open=true;}
 close(){this.open=false;this.listeners.close?.();}
}
const all=(el,tag)=>[...(el.tag===tag?[el]:[]),...el.children.flatMap(x=>typeof x==='string'?[]:all(x,tag))];
const keys=['play_ticks','player_kills','mob_kills','blocks_mined','blocks_placed','deaths'];
const now=Math.floor(Date.now()/86400000);
const metrics=x=>Object.fromEntries(keys.map(k=>[k,x]));
const point=(offset,v,players)=>({day:now+offset,players,...metrics(v)});
const points=[point(-29,4,1),point(-13,10,2),point(-8,11,2),point(-6,12,2),point(-2,22,3),point(-1,23,3),point(0,20,2)];
let nodes;
const data=(history=points)=>({status:'available',totals:{players:2,updated:now*86400,...metrics(20)},rows:[],history,hasMore:false});
test('actual stats browser module renders ranges, disconnected lines, zero, one, offline and recovery without fabricating dates',async()=>{
 nodes=new Map();const get=id=>{if(!nodes.has(id))nodes.set(id,new El());return nodes.get(id)};
 for(const id of ['stats-table','stats-history-table'])get(id).tBodies=[new El('tbody')];
 get('stats-chart-metric').value='blocks_mined';const buttons=[7,14,30].map(n=>{const e=new El('button');e.dataset.statsDays=String(n);return e});
 globalThis.document={getElementById:get,createElement:t=>new El(t),createElementNS:(_,t)=>new El(t),querySelectorAll:s=>s==='[data-stats-days]'?buttons:[],addEventListener(){},hidden:false};
 globalThis.location={pathname:'/stats/',origin:'https://asteriamc.com',search:'',hash:'',href:'https://asteriamc.com/stats/'};
 globalThis.history={replaceState(){},pushState(){}};
 globalThis.window={addEventListener(){}};
 const interval=globalThis.setInterval;globalThis.setInterval=()=>0;
 let current=data(),offline=false,calls=0;
 const originalFetch=globalThis.fetch;
 globalThis.fetch=async url=>{if(String(url).includes('/status'))return Response.json({status:'available',online:false,players:null});calls++;return offline?new Response('',{status:503}):Response.json(current)};
 try{
  await import('./stats-browser.js?fixture');
  const ready=async()=>{await new Promise(r=>setTimeout(r,20));};
  await ready();
  const chart=get('stats-chart'),rows=get('stats-history-table').tBodies[0];
  assert.equal(all(chart,'circle').length,7);assert.equal(all(chart,'polyline').length,1);
  assert.equal(rows.children.length,7);assert.equal(all(chart,'polyline')[0].attrs.points.split(' ').length,3);
  assert.match(get('stats-history-range').textContent,/7 of 30/);
  const initial=calls;
  buttons[0].listeners.click();assert.equal(calls,initial);assert.equal(buttons[0].attrs['aria-pressed'],'true');
  assert.equal(all(chart,'circle').length,4);assert.equal(all(chart,'polyline').length,1);assert.equal(rows.children.length,4);
  assert.match(get('stats-history-summary').textContent,/Snapshot difference\+8/);
  buttons[1].listeners.click();assert.equal(rows.children.length,6);assert.match(get('stats-history-range').textContent,/6 of 14/);
  get('stats-chart-metric').value='players';get('stats-chart-metric').onchange();
  assert.match(get('stats-history-summary').textContent,/Latest recorded2/);assert.match(get('stats-history-summary').textContent,/Snapshot difference0/);
  current=data([point(0,0,0)]);get('stats-refresh').onclick();await ready();
  assert.equal(all(chart,'svg').length,0);assert.match(chart.textContent,/Only one snapshot/);assert.match(get('stats-history-summary').textContent,/Snapshot difference—/);
  assert.equal(rows.children.length,1);
  current=data([]);get('stats-refresh').onclick();await ready();assert.match(chart.textContent,/No daily snapshots/);assert.equal(get('stats-history-summary').hidden,true);
  assert.equal(rows.children.length,0);assert.equal(get('stats-history-details').hidden,true);
  offline=true;get('stats-refresh').onclick();await ready();assert.match(get('stats-status').textContent,/offline/);assert.equal(rows.children.length,0);
  offline=false;current=data();get('stats-refresh').onclick();await ready();assert.equal(rows.children.length,6);
  assert.equal(get('stats-history-summary').hidden,false);
  if(process.env.STATS_PREVIEW){
   // Generate offline, explicitly synthetic example from the real renderer after 30-day selection.
   buttons[2].listeners.click();get('stats-chart-metric').value='blocks_mined';get('stats-chart-metric').onchange();
   const escape=x=>String(x).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
   const serial=node=>typeof node==='string'?escape(node):'<'+node.tag+
      (node.className?' class="'+escape(node.className)+'"':'')+
      Object.entries(node.attrs).map(([k,v])=>' '+k+'="'+escape(v)+'"').join('')+'>'+
      escape(node._text)+node.children.map(serial).join('')+'</'+node.tag+'>';
   let section=statsPage.match(/<section class="stats-panel" aria-labelledby="trends-title">[\s\S]*?<\/section>/)[0];
   section=section.replace('id="stats-history-range" class="stats-muted" role="status">Awaiting snapshots','id="stats-history-range" class="stats-muted" role="status">'+escape(get('stats-history-range').textContent))
    .replace('id="stats-history-summary" class="stats-history-summary" hidden></div>','id="stats-history-summary" class="stats-history-summary">'+get('stats-history-summary').children.map(serial).join('')+'</div>')
    .replace('<p>Waiting for real daily snapshots.</p>',chart.children.map(serial).join(''))
    .replace('id="stats-history-details" class="stats-history-details" hidden','id="stats-history-details" class="stats-history-details" open')
    .replace('<tbody></tbody>','<tbody>'+rows.children.map(serial).join('')+'</tbody>')
    .replace('id="stats-history-metric">Reporting players','id="stats-history-metric">Blocks mined')
    .replace('value="blocks_mined">','value="blocks_mined" selected>')
    .replaceAll('<button type="button"','<button type="button" disabled')
    .replace('<select id="stats-chart-metric"','<select disabled id="stats-chart-metric"');
   const css=fs.readFileSync('modern/theme.css','utf8').replaceAll(/url\([^)]*\)/g,'none');
   const logo=fs.readFileSync('dist/assets/asteria-nav-monogram.webp').toString('base64');
   fs.writeFileSync(process.env.STATS_PREVIEW,'<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Asteria stats preview (synthetic)</title><style>'+css+'\n.preview-warning{padding:1rem;border:1px solid #ffcd78;background:#282e20;color:#f5d89b;border-radius:8px}.preview-brand{display:flex;align-items:center;gap:1rem;margin-top:1rem}.preview-brand img{height:60px;width:60px}.preview-brand h1{font-size:2rem}</style><body><main class="wrap stats-shell stats-v2"><div class="preview-brand"><img alt="" src="data:image/webp;base64,'+logo+'"><h1>Asteria Player Statistics</h1></div><p class="preview-warning"><strong>Design preview only.</strong> The values below are synthetic examples to demonstrate the layout, not actual server records. Production uses reported public snapshots. Range controls are disabled in this offline preview.</p>'+section+'</main></body></html>');
  }
 }finally{globalThis.setInterval=interval;globalThis.fetch=originalFetch;}
});

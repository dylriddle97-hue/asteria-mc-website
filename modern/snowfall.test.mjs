import {test} from 'node:test';
import assert from 'node:assert/strict';
import {setupSnowfall} from './snowfall.mjs';

function fixture({preference=null,reduce=false,blocked=false,missing=false}={}){
 const home={dataset:{}},state={textContent:'Off'},listeners={},media={matches:reduce,addEventListener:(name,fn)=>listeners.media=fn};
 const toggle={hidden:true,pressed:'false',querySelector:()=>state,setAttribute:(n,v)=>{assert.equal(n,'aria-pressed');toggle.pressed=v;},addEventListener:(n,fn)=>{listeners.click=fn;}};
 let stored=preference;
 const win={matchMedia:q=>{assert.equal(q,'(prefers-reduced-motion: reduce)');return media;},
  get localStorage(){if(blocked)throw Error('denied');return {getItem:k=>{assert.equal(k,'asteria:snowfall');return stored;},setItem:(k,v)=>{assert.equal(k,'asteria:snowfall');stored=v;}};},
  addEventListener:(n,fn)=>{assert.equal(n,'storage');listeners.storage=fn;}};
 const doc={querySelector:s=>s==='.winter-page'?home:missing?null:toggle};
 const expect=(on,hidden=false)=>{assert.equal(home.dataset.snowfall,on?'on':'off');assert.equal(toggle.hidden,hidden);assert.equal(toggle.pressed,String(on));assert.equal(state.textContent,on?'On':'Off');};
 return {home,toggle,doc,win,media,listeners,expect,stored:()=>stored};
}
test('snow starts only with a live control; persists a local off/on preference',()=>{
 const f=fixture();setupSnowfall(f.doc,f.win);f.expect(true);f.listeners.click();f.expect(false);assert.equal(f.stored(),'off');
 const second=fixture({preference:f.stored()});setupSnowfall(second.doc,second.win);second.expect(false);second.listeners.click();second.expect(true);assert.equal(second.stored(),'on');
 const missing=fixture({missing:true});setupSnowfall(missing.doc,missing.win);assert.equal(missing.home.dataset.snowfall,undefined);
});
test('reduced motion is authoritative, remembers explicit preference and follows other tabs',()=>{
 const f=fixture({reduce:true});setupSnowfall(f.doc,f.win);f.expect(false,true);f.listeners.click();f.expect(false,true);assert.equal(f.stored(),null);
 f.listeners.storage({key:'asteria:snowfall',newValue:'off'});f.media.matches=false;f.listeners.media();f.expect(false);
 f.listeners.storage({key:'unrelated',newValue:'on'});f.expect(false);
 f.listeners.storage({key:'asteria:snowfall',newValue:'invalid'});f.expect(false);
 f.listeners.storage({key:'asteria:snowfall',newValue:'on'});f.expect(true);
 f.media.matches=true;f.listeners.media();f.expect(false,true);f.media.matches=false;f.listeners.media();f.expect(true);
 f.listeners.storage({key:null,newValue:null});f.expect(true);
});
test('blocked storage still allows motion to be stopped immediately',()=>{
 const f=fixture({blocked:true});setupSnowfall(f.doc,f.win);f.expect(true);f.listeners.click();f.expect(false);f.media.matches=true;f.listeners.media();f.expect(false,true);f.media.matches=false;f.listeners.media();f.expect(false);
});

import {test} from 'node:test';
import assert from 'node:assert/strict';
import {setupSnowfall} from './snowfall.mjs';
function fixture({preference=null,reduce=false,blocked=false,missing=false}={}){
 const home={dataset:{}},listeners={},media={matches:reduce,addEventListener:(name,fn)=>listeners.media=fn};
 const doc={querySelector:q=>{assert.equal(q,'.winter-page');return missing?null:home;}};
 const win={matchMedia:q=>{assert.equal(q,'(prefers-reduced-motion: reduce)');return media;},
  get localStorage(){if(blocked)throw Error('denied');return {getItem:k=>{assert.equal(k,'asteria:snowfall');return preference;},setItem:()=>assert.fail('must not write preferences')};},
  addEventListener:(n,fn)=>{assert.equal(n,'storage');listeners.storage=fn;},
  setTimeout:(fn,time)=>{assert.equal(time,4500);listeners.stop=fn;}};
 return {home,doc,win,media,listeners,expect:(state)=>assert.equal(home.dataset.snowfall,state)};
}
test('default snow does not require a visible control; motion auto-stops within five seconds',()=>{
 const f=fixture();setupSnowfall(f.doc,f.win);f.expect('on');f.listeners.stop();f.expect('still');
 const missing=fixture({missing:true});setupSnowfall(missing.doc,missing.win);assert.equal(missing.home.dataset.snowfall,undefined);
 const off=fixture({preference:'off'});setupSnowfall(off.doc,off.win);off.expect('off');off.listeners.stop();off.expect('off');
});
test('reduced motion always wins; prior opt-out and storage changes honored without restarting motion',()=>{
 const f=fixture({reduce:true});setupSnowfall(f.doc,f.win);f.expect('off');
 f.listeners.storage({key:'asteria:snowfall',newValue:'off'});f.media.matches=false;f.listeners.media();f.expect('off');
 f.listeners.storage({key:'unrelated',newValue:'on'});f.expect('off');
 f.listeners.storage({key:'asteria:snowfall',newValue:'invalid'});f.expect('off');
 f.listeners.storage({key:'asteria:snowfall',newValue:'on'});f.expect('on');f.listeners.stop();f.expect('still');
 f.media.matches=true;f.listeners.media();f.expect('off');f.media.matches=false;f.listeners.media();f.expect('still');
 f.listeners.storage({key:null,newValue:null});f.expect('still');
});
test('blocked storage remains safe; OS reduced motion can stop motion and deadline is enforced',()=>{
 const f=fixture({blocked:true});setupSnowfall(f.doc,f.win);f.expect('on');f.media.matches=true;f.listeners.media();f.expect('off');f.listeners.stop();f.media.matches=false;f.listeners.media();f.expect('still');
});

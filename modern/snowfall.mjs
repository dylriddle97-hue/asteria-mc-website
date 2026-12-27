// A local-only preference; default decorative motion is available only with a working toggle.
const key='asteria:snowfall';
export function setupSnowfall(doc,win){
 const home=doc.querySelector('.winter-page'),toggle=doc.querySelector('[data-snow-toggle]');
 const state=toggle?.querySelector('[data-snow-state]');
 if(!home||!toggle||!state)return;
 const reduced=win.matchMedia('(prefers-reduced-motion: reduce)');
 let wanted=true;
 try{wanted=win.localStorage.getItem(key)!=='off';}catch{}
 function render(){
  const active=wanted&&!reduced.matches;
  home.dataset.snowfall=active?'on':'off';
  toggle.hidden=reduced.matches;
  toggle.setAttribute('aria-pressed',String(active));
  state.textContent=active?'On':'Off';
 }
 toggle.addEventListener('click',()=>{
  if(reduced.matches)return;
  wanted=!wanted;
  try{win.localStorage.setItem(key,wanted?'on':'off');}catch{}
  render();
 });
 reduced.addEventListener('change',render);
 win.addEventListener('storage',event=>{
  if(event.key!==key&&event.key!==null)return;
  if(event.key===null||event.newValue===null)wanted=true;
  else if(event.newValue==='on'||event.newValue==='off')wanted=event.newValue==='on';
  else return;
  render();
 });
 render();
}

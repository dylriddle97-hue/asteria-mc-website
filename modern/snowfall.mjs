// Decorative entrance only. No new preference or sign-in UI; honor the legacy
// local opt-out and OS reduced-motion setting. Never animate for five seconds.
const key='asteria:snowfall';
export function setupSnowfall(doc,win){
 const home=doc.querySelector('.winter-page');
 if(!home)return;
 const reduced=win.matchMedia('(prefers-reduced-motion: reduce)');
 let wanted=true,finished=false;
 try{wanted=win.localStorage.getItem(key)!=='off';}catch{}
 function render(){home.dataset.snowfall=!wanted||reduced.matches?'off':finished?'still':'on';}
 reduced.addEventListener('change',render);
 win.addEventListener('storage',event=>{
  if(event.key!==key&&event.key!==null)return;
  if(event.key===null||event.newValue===null)wanted=true;
  else if(event.newValue==='on'||event.newValue==='off')wanted=event.newValue==='on';
  else return;
  render();
 });
 // Time-box even on a later reduced-motion/preference change; never restart.
 win.setTimeout(()=>{finished=true;render();},4500);
 render();
}

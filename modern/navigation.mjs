// Progressive disclosure: keep actual DOM and visual focus order identical.
// No JavaScript means the navigation remains visible, with Join Discord following it.
export function setupNavigation(doc,win){
 const toggle=doc.querySelector('.nav-toggle'), nav=doc.querySelector('#main-nav'), play=doc.querySelector('.nav-discord'), header=doc.querySelector('.navwrap'), cart=doc.querySelector('.nav-cart');
 if(!toggle||!nav||!play||!header)return;
 const small=win.matchMedia('(max-width: 1080px)');
 let moving=false, lastFocus=null;
 const expanded=()=>toggle.getAttribute('aria-expanded')==='true';
 function setOpen(on){
  toggle.setAttribute('aria-expanded',String(on));
  toggle.textContent=on?'Close':'Menu';
 }
 function focus(node){node?.focus({preventScroll:true});}
 // The store page has a cart button. It always follows Join Discord.
 function moveCart(current){
  if(!cart)return;
  if(play.nextElementSibling!==cart)header.insertBefore(cart,play.nextElementSibling);
  if(current===cart)focus(cart);
 }
 function resize(){
  moving=true;
  // A hidden element can lose focus during the viewport change, before this
  // event fires. Restore only a header control, never earlier page content.
  const current=doc.activeElement;
  const previous=(current===doc.body&&header.contains(lastFocus))?lastFocus:current;
  if(small.matches){
   if((cart??play).nextElementSibling!==nav)header.insertBefore(play,nav);
   moveCart(previous);
   toggle.hidden=false;
   // Keep a currently keyboard-focused navigation link visible on resize.
   setOpen(nav.contains(previous));
   if(previous===play)focus(play);
   else if(nav.contains(previous)&&current===doc.body)focus(previous);
  }else{
   if(nav.nextElementSibling!==play)header.insertBefore(play,nav.nextElementSibling);
   moveCart(previous);
   setOpen(false);
   toggle.hidden=true;
   if(previous===toggle)focus(nav.querySelector('a')||play);
   else if(previous===play)focus(play);
  }
  moving=false;
 }
 toggle.addEventListener('click',()=>{if(small.matches)setOpen(!expanded());});
 header.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&small.matches&&expanded()){
   e.preventDefault();focus(toggle);setOpen(false);
  }
 });
 doc.addEventListener('focusin',e=>{lastFocus=e.target;if(!moving&&small.matches&&expanded()&&!header.contains(e.target))setOpen(false);});
 // An outside pointer action is not an invitation to restore a stale header focus.
 doc.addEventListener('pointerdown',e=>{if(!header.contains(e.target)){lastFocus=null;if(small.matches&&expanded())setOpen(false);}});
 small.addEventListener('change',resize);
 resize();
}

const by=(s)=>document.querySelector(s);
const set=(s,t)=>{for(const e of document.querySelectorAll(s))e.textContent=t;};
const nav=by('.nav-toggle'), navLinks=by('#main-nav');
if(nav&&navLinks){
 const small=window.matchMedia('(max-width: 920px)'), header=nav.closest('header');
 let navFocus=null;
 const tracks=(e)=>e===nav||navLinks.contains(e);
 document.addEventListener('focusin',e=>{navFocus=tracks(e.target)?e.target:null;});
 document.addEventListener('pointerdown',e=>{if(!tracks(e.target))navFocus=null;});
 const isOpen=()=>nav.getAttribute('aria-expanded')==='true';
 const setOpen=(open)=>{
  nav.setAttribute('aria-expanded',String(open));
  nav.textContent=open?'Close':'Menu';
 };
 nav.hidden=false;
 nav.addEventListener('click',()=>setOpen(!isOpen()));
 document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&small.matches&&isOpen()&&header.contains(document.activeElement)){
   e.preventDefault();setOpen(false);nav.focus();
  }
 });
 small.addEventListener('change',()=>{
  const focused=document.activeElement;
  const active=focused===document.body?navFocus:focused;
  setOpen(false);
  if(small.matches&&active&&navLinks.contains(active))nav.focus();
  if(!small.matches&&active===nav)(navLinks.querySelector('[aria-current]')??navLinks.querySelector('a'))?.focus();
 });
 window.addEventListener('pageshow',e=>{
  if(!e.persisted)return;
  const restore=small.matches&&navLinks.contains(document.activeElement);
  setOpen(false);
  if(restore)nav.focus();
 });
}
const copy=[...document.querySelectorAll('[data-copy]')];
for(const button of copy)button.addEventListener('click',async()=>{
 const text=button.dataset.copy, feedback=button.closest('[data-copy-scope]')?.querySelector('.copy-feedback');
 try{await navigator.clipboard.writeText(text);button.textContent='Copied';if(feedback)feedback.textContent='Server address copied.';}
 catch{const range=new Range();range.selectNodeContents(button.previousElementSibling);const selection=window.getSelection();selection.removeAllRanges();selection.addRange(range);if(feedback)feedback.textContent='Select Copy from your device menu.';}
});
async function getJSON(url){
 try{const r=await fetch(url,{headers:{Accept:'application/json'},signal:AbortSignal.timeout(5500)});if(!r.headers.get('content-type')?.includes('application/json'))return null;return await r.json();}
 catch{return null;}
}
if(by('[data-realm-state]'))getJSON('/api/v1/status').then(res=>{
 if(res?.status!=='available'||typeof res.online!=='boolean')return;
 set('[data-realm-state]',res.online?'Server online':'Server offline');
 if(res.online&&Number.isSafeInteger(res.players))set('[data-player-count]',res.players+(res.players===1?' player online':' players online'));
 if(res.online&&res.version)set('[data-game-version]','Java · '+res.version);
 for(const e of document.querySelectorAll('.status-mark'))e.classList.add(res.online?'online':'offline');
});
const oldRoutes={home:'/',world:'/discover/',play:'/play/',codex:'/codex/',rankings:'/leaderboards/',systems:'/codex/crafting/',armory:'/codex/weapons-and-armor/',interfaces:'/interfaces/',updates:'/updates/',treasury:'/store/',account:'/players/',rules:'/rules/',privacy:'/privacy/'};
if(location.pathname==='/'&&Object.hasOwn(oldRoutes,location.hash.slice(1)))location.replace(oldRoutes[location.hash.slice(1)]);
const form=by('#codex-search');
if(form){
 const input=form.elements.q, cat=form.elements.category, results=by('#codex-results'), msg=by('#search-message');let data=null, seq=0;
 function display(items,page){
  const limit=24, begin=page*limit;
  msg.textContent=items.length?items.length+' '+(items.length===1?'result':'results')+' · showing '+(begin+1)+'–'+Math.min(items.length,begin+limit):'No matching entries. Try fewer words or choose All categories.';
  const list=document.createElement('ul');list.className='rows search-results';
  for(const item of items.slice(begin,begin+limit)){
   const li=document.createElement('li'), link=document.createElement('a'), title=document.createElement('h2'), desc=document.createElement('p');
   if(!item.url.startsWith('/codex/'))continue;
   link.href=item.url;link.textContent=item.title;title.append(link);desc.textContent=item.summary;li.append(title,desc);
   if(item.status){const p=document.createElement('span');p.className='status';p.textContent=item.status;li.append(p);}
   list.append(li);
  }
  results.replaceChildren(list);
  if(items.length>limit){const controls=document.createElement('div');controls.className='actions';for(const [label,next] of [['Previous results',page-1],['Next results',page+1]]){const b=document.createElement('button');b.className='button secondary';b.textContent=label;b.disabled=next<0||next*limit>=items.length;b.addEventListener('click',()=>{display(items,next);results.firstElementChild.tabIndex=-1;results.firstElementChild.focus();});controls.append(b);}results.append(controls);}
 }
 async function run(write){
  const q=input.value.trim().slice(0,100).toLowerCase(), c=cat.value, id=++seq;
  if(write){const p=new URLSearchParams();if(q)p.set('q',input.value.trim().slice(0,100));if(c)p.set('category',c);history.replaceState(null,'','/codex/'+(p.size?'?'+p:''));}
  if(!q&&!c){results.replaceChildren();msg.textContent='';return;}
  msg.textContent='Searching…';
  data??=getJSON('/data/search.json');const rows=await data;if(id!==seq)return;
  if(!Array.isArray(rows)){data=null;msg.textContent='Search is unavailable. Browse the categories below.';return;}
  const words=q.split(/\s+/).filter(Boolean);
  const exact=(r)=>r.title.toLowerCase().includes(q);
  const selected=rows.filter(r=>(!c||r.category===c)&&words.every(w=>(r.title+' '+r.summary+' '+r.status).toLowerCase().includes(w)));
  if(q)selected.sort((a,b)=>Number(exact(b))-Number(exact(a))||Number(a.status==='Planned')-Number(b.status==='Planned'));
  display(selected,0);
 }
 form.addEventListener('submit',e=>{e.preventDefault();run(true);});cat.addEventListener('change',()=>run(true));
 const p=new URLSearchParams(location.search);input.value=(p.get('q')??'').slice(0,100);cat.value=p.get('category')??'';if(cat.selectedIndex<0)cat.selectedIndex=0;
 if(input.value||cat.value)run(false);
}
for(const filters of document.querySelectorAll('[data-data-filter]')){
 const p=new URLSearchParams(location.search);
 for(const e of filters.elements)if(e.name&&p.has(e.name)){const original=e.value;e.value=p.get(e.name).slice(0,80);if(e.selectedIndex===-1)e.value=original;}
 filters.addEventListener('submit',async e=>{
  e.preventDefault();
  const q=new URLSearchParams(new FormData(filters)), feed=by('[data-feed]');
  history.replaceState(null,'','?'+q); const endpoint=feed?.dataset.feed;
  if(!['leaderboards','marketplace'].includes(endpoint))return;
  const result=await getJSON('/api/v1/'+endpoint+'?'+q);
  if(result?.status==='unavailable'&&result.message)feed.textContent=result.message+' Your filters were kept.';
  else feed.textContent='The live feed is not available. Your filters were kept.';
 });
}
const profile=by('#profile-state');
if(profile){
 const user=new URLSearchParams(location.search).get('username')??'';
 if(/^[A-Za-z0-9_]{3,16}$/.test(user)){
  by('input[name=username]').value=user;
  profile.textContent='Public data for '+user+' is unavailable. No player stats are shown.';
  getJSON('/api/v1/players/'+encodeURIComponent(user)).then(res=>{if(res?.status==='unavailable')profile.textContent=res.message+' No player stats are shown.';});
 }
}
const directory=by('.contents');
if(directory){
 const wide=window.matchMedia('(min-width: 900px)');
 const switchSidebar=()=>{directory.open=wide.matches;};
 switchSidebar();wide.addEventListener('change',switchSidebar);
}

for(const explorer of document.querySelectorAll('[data-realm-explorer]')){
 const controls=explorer.querySelector('.realm-path-controls');
 const buttons=[...controls.querySelectorAll('[data-path]')];
 const panels=[...explorer.querySelectorAll('[data-path-panel]')];
 if(!buttons.length||buttons.length!==panels.length||buttons.some(b=>!panels.some(p=>p.id===b.getAttribute('aria-controls'))))continue;
 function select(active){
  for(const b of buttons)b.setAttribute('aria-pressed',String(b===active));
  for(const p of panels)p.hidden=p.id!==active.getAttribute('aria-controls');
 }
 select(buttons[0]);
 controls.hidden=false;
 for(const b of buttons)b.addEventListener('click',()=>select(b));
}

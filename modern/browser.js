import './stats-browser.js';
import {setupNavigation} from './navigation.mjs';
import {setupSnowfall} from './snowfall.mjs';
const by=(s)=>document.querySelector(s);
const set=(s,t)=>{for(const e of document.querySelectorAll(s))if(e.textContent!==t)e.textContent=t;};
setupNavigation(document,window);
setupSnowfall(document,window);
const copy=[...document.querySelectorAll('[data-copy]')];
for(const button of copy){
 const scope=button.closest('[data-copy-scope]'),feedback=scope?.querySelector('.copy-feedback');
 if(!scope||!feedback)continue;
 const label=button.dataset.copyLabel||'Copy address',name=button.dataset.copyName||'Server address';
 let current=0,manual=null;
 button.addEventListener('click',async()=>{
  const text=button.dataset.copy,id=++current,origin=document.activeElement;
  button.textContent=label;
  feedback.textContent='';
  try{
   await navigator.clipboard.writeText(text);
   if(id!==current||!button.isConnected)return;
   if(manual){const hadFocus=document.activeElement===manual;manual.remove();manual=null;if(hadFocus)button.focus();}
   button.textContent='Copied';feedback.textContent=name+' copied.';
  }catch{
   if(id!==current||!button.isConnected)return;
   button.textContent=label;
   feedback.textContent='Copy the text from the field below using your device’s copy command.';
   if(!manual){
    manual=document.createElement('input');manual.type='text';manual.readOnly=true;
    manual.className='copy-manual';manual.dataset.copyManual='';
    manual.setAttribute('aria-label',name+' to copy');
    manual.setAttribute('autocapitalize','none');manual.spellcheck=false;
    feedback.after(manual);
   }
   manual.value=text;
   // A delayed permission response must not interrupt someone using another control.
   if(document.activeElement===button||(origin===document.body&&document.activeElement===origin)){
    manual.focus();manual.select();
   }
  }
 });
}
async function getJSON(url,requireOK=false){
 try{const r=await fetch(url,{headers:{Accept:'application/json'},signal:AbortSignal.timeout(5500)});if((requireOK&&!r.ok)||!r.headers.get('content-type')?.includes('application/json'))return null;return await r.json();}
 catch{return null;}
}
if(by('[data-realm-state]')){
 const interval=60000;let timer,active=false,queued=false,generation=0;
 function renderStatus(res){
  const available=res?.status==='available'&&typeof res.online==='boolean';
  const online=available&&res.online===true,offline=available&&res.online===false;
  set('[data-realm-state]',online?'Server online':offline?'Server offline':'Server status unavailable');
  const count=online&&Number.isSafeInteger(res.players)&&res.players>=0?res.players:null;
  set('[data-player-count]',count===null?'':count+(count===1?' player online':' players online'));
  const version=online&&typeof res.version==='string'?res.version.trim().slice(0,80):'';
  set('[data-game-version]',version?'Java · '+version:'Java Edition');
  for(const e of document.querySelectorAll('.status-mark')){
   e.classList.toggle('online',online);e.classList.toggle('offline',offline);
  }
 }
 function refreshStatus(){
  clearTimeout(timer);
  if(document.hidden)return;
  if(active){queued=true;return;}
  active=true;queued=false;
  const id=++generation;
  getJSON('/api/v1/status',true).then(res=>{
   if(!document.hidden&&id===generation)renderStatus(res);
  }).finally(()=>{
   active=false;
   if(document.hidden)return;
   if(queued)refreshStatus();
   else timer=setTimeout(refreshStatus,interval);
  });
 }
 document.addEventListener('visibilitychange',()=>{
  clearTimeout(timer);
  if(document.hidden){generation++;queued=false;renderStatus(null);}
  else refreshStatus();
 });
 refreshStatus();
}
const oldRoutes={home:'/',world:'/discover/',play:'/play/',codex:'/codex/',rankings:'/stats/',systems:'/codex/crafting/',armory:'/codex/weapons-and-armor/',interfaces:'/interfaces/',updates:'/updates/',treasury:'/store/',account:'/account-help/',rules:'/rules/',privacy:'/privacy/'};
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

const root=document.getElementById('stats-cards');
if(root){
const $=id=>document.getElementById(id);
const metrics=[['players','Reporting players'],['play_ticks','Playtime'],['player_kills','Player kills'],['mob_kills','Mob kills'],['blocks_mined','Blocks mined'],['blocks_placed','Blocks placed'],['deaths','Deaths']];
const labels=Object.fromEntries(metrics);
const rankKeys=metrics.slice(1).map(([k])=>k);
const username=/^[A-Za-z0-9_]{3,16}$/;
const filterName=/^[A-Za-z0-9_]{0,16}$/;
const num=new Intl.NumberFormat('en-US');
const whole=n=>Number.isSafeInteger(n)&&n>=0;
const icons={online:'ui-community_crest.png',players:'mastery-mastery_tier_1.png',play_ticks:'skills-exploration.png',player_kills:'skills-combat.png',mob_kills:'skills-dungeoneering.png',blocks_mined:'skills-mining.png',blocks_placed:'skills-construction.png',deaths:'skills-prayer.png'};
function format(k,n){
 if(!whole(n))return '—';
 if(k==='play_ticks'){const m=Math.floor(n/1200),d=Math.floor(m/1440),h=Math.floor(m/60)%24;return d?d+'d '+h+'h':h?h+'h '+m%60+'m':m+'m'}
 return num.format(n);
}
const make=(tag,text,cls)=>{const e=document.createElement(tag);if(text!=null)e.textContent=text;if(cls)e.className=cls;return e};
const icon=(key,cls='stats-card-icon')=>{const img=make('img',null,cls);img.alt='';img.width=32;img.height=32;img.src='/assets/sprites/'+icons[key];return img};
const cards=new Map();
for(const [key,label] of [['online','Online now'],...metrics]){
 const card=make('article',null,'stats-card');card.append(icon(key),make('span',label));
 const value=make('strong','—');card.append(value);root.append(card);cards.set(key,value);
}
let selected='play_ticks',q='',page=0,seq=0,result=null,activePlayer='',waitingPlayer='',controller=null,statusController=null,skipClose=false,started=false;
const modal=$('stats-player');
function parseURL(){
 const s=new URLSearchParams(location.search),metric=s.get('metric'),name=s.get('q')||'',p=s.get('page')||'0',profile=s.get('player')||'';
 selected=rankKeys.includes(metric)?metric:'play_ticks';
 q=filterName.test(name)?name:'';
 page=/^\d{1,5}$/.test(p)?Math.min(10000,Number(p)):0;
 waitingPlayer=username.test(profile)?profile:'';
 if(waitingPlayer&&!q){q=waitingPlayer;page=0;}
}
function urlFor({metric=selected,query=q,offset=page,player=''}={}){
 const url=new URL(location.pathname,location.origin);
 if(metric!=='play_ticks')url.searchParams.set('metric',metric);
 if(query)url.searchParams.set('q',query);
 if(offset)url.searchParams.set('page',String(offset));
 if(player)url.searchParams.set('player',player);
 if(location.hash)url.hash=location.hash;
 return url;
}
function writeURL(mode='replace',player=''){
 const u=urlFor({player});
 if(u.href!==location.href)history[mode+'State'](null,'',u.pathname+u.search+u.hash);
}
function controls(){
 $('stats-metric').value=selected;$('stats-search').value=q;
 $('stats-clear').disabled=!q;
 $('stats-category-label').textContent=(q?'Search results · ':'Ranking by ')+labels[selected]+(q?' · '+q:'');
 $('stats-value-label').textContent=labels[selected];
 document.querySelectorAll('[data-stat-metric]').forEach(e=>e.setAttribute('aria-pressed',String(e.dataset.statMetric===selected)));
}
function chart(history){
 const el=$('stats-chart'),key=$('stats-chart-metric').value;el.replaceChildren();
 const rows=history.filter(x=>whole(x.day)&&whole(x[key])&&x.day<=100000).sort((a,b)=>a.day-b.day);
 const tbody=$('stats-history-table').tBodies[0];tbody.replaceChildren();
 $('stats-history-metric').textContent=labels[key];
 for(const row of [...rows].reverse()){const tr=make('tr');tr.append(make('td',new Date(row.day*86400000).toISOString().slice(0,10)),make('td',format(key,row[key])));tbody.append(tr)}
 $('stats-history-details').hidden=!rows.length;
 if(!rows.length){el.append(make('p','Waiting for real daily snapshots.'));return;}
 if(rows.length===1){const rec=make('div',null,'stats-first-day');rec.append(make('span','First recorded snapshot · '+new Date(rows[0].day*86400000).toISOString().slice(0,10)),make('strong',format(key,rows[0][key])),make('span','A trend appears once another day is recorded.'));el.append(rec);return}
 const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');svg.setAttribute('viewBox','0 0 760 225');svg.setAttribute('role','img');svg.setAttribute('aria-label',labels[key]+' recorded each day. Exact values are listed below.');
 function add(tag,attrs,content){const e=document.createElementNS(ns,tag);for(const [k,v]of Object.entries(attrs))e.setAttribute(k,v);if(content)e.textContent=content;svg.append(e);return e}
 const max=Math.max(1,...rows.map(r=>r[key])),first=rows[0].day,last=rows.at(-1).day;
 const x=r=>90+640*(r.day-first)/Math.max(1,last-first),y=r=>183-158*r[key]/max;
 const steps=Math.min(4,max);for(let i=0;i<=steps;i++){const v=Math.round(max*i/steps),py=183-158*i/steps;add('line',{x1:90,y1:py,x2:730,y2:py,class:'stats-grid'});add('text',{x:80,y:py+4,'text-anchor':'end',class:'stats-axis'},format(key,v))}
 add('polyline',{points:rows.map(r=>x(r)+','+y(r)).join(' '),class:'stats-line'});
 for(const r of rows){const dot=add('circle',{cx:x(r),cy:y(r),r:4,class:'stats-point'});const t=document.createElementNS(ns,'title');t.textContent=new Date(r.day*86400000).toISOString().slice(0,10)+': '+format(key,r[key]);dot.append(t)}
 for(const [row,anchor]of [[rows[0],'start'],[rows.at(-1),'end']])add('text',{x:x(row),y:210,'text-anchor':anchor,class:'stats-axis'},new Date(row.day*86400000).toISOString().slice(0,10));
 el.append(svg);
}
function clearProfile(updateURL=true){
 activePlayer='';waitingPlayer='';
 $('stats-player-name').textContent='Player record';$('stats-player-mark').textContent='';$('stats-player-rank').textContent='';
 $('stats-player-record').replaceChildren();$('stats-copy-feedback').textContent='';
 if(modal.open){skipClose=true;modal.close();}
 if(updateURL)writeURL();
}
function showPlayer(row,{open=true}={}){
 activePlayer=row.username;waitingPlayer='';
 $('stats-player-name').textContent=row.username;
 $('stats-player-mark').textContent=row.username.slice(0,2).toUpperCase();
 $('stats-player-rank').textContent='#'+num.format(row.rank)+' · '+labels[selected]+' ranking';
 const dl=$('stats-player-record');dl.replaceChildren();
 for(const [key,label]of metrics.slice(1)){
  const div=make('div',null,'stats-profile-metric');div.append(icon(key),make('dt',label),make('dd',format(key,row[key])));dl.append(div);
 }
 const combat=make('div',null,'stats-profile-metric stats-profile-derived');
 combat.append(icon('player_kills'),make('dt','Player kills / deaths'),make('dd',row.deaths>0?(row.player_kills/row.deaths).toFixed(2):(row.player_kills?'No deaths':'—')));dl.append(combat);
 $('stats-player-note').textContent='All-time public gameplay record. No private account information is shown.';
 if(open){writeURL('replace',activePlayer);if(!modal.open)modal.showModal();$('stats-copy-feedback').textContent='';}
}
$('stats-close').onclick=()=>clearProfile();
modal.addEventListener('close',()=>{if(skipClose){skipClose=false;return}clearProfile()});
async function copyLink(url,feedback){
 try{await navigator.clipboard.writeText(url.href);feedback.textContent='Link copied.';}
 catch{feedback.replaceChildren();const input=make('input');input.readOnly=true;input.value=url.href;input.setAttribute('aria-label','Copy this link');feedback.append(make('span','Copy this link: '),input);input.focus();input.select();}
}
$('stats-share-board').onclick=()=>copyLink(urlFor(),$('stats-share-feedback'));
$('stats-copy-player').onclick=()=>{if(activePlayer)copyLink(urlFor({query:activePlayer,offset:0,player:activePlayer}),$('stats-copy-feedback'))};
function podium(data){
 const el=$('stats-podium');el.replaceChildren();const leaders=!q&&page===0?data.rows.slice(0,3):[];
 el.hidden=!leaders.length;
 if(!leaders.length)return;
 for(const row of leaders){
  const btn=make('button',null,'stats-podium-card');btn.type='button';btn.dataset.rank=String(row.rank);btn.setAttribute('aria-label','View '+row.username+' record, rank '+row.rank);
  const top=make('div',null,'stats-podium-top');top.append(make('span','#'+row.rank,'stats-rank'),icon(selected,'stats-podium-icon'));
  const identity=make('div',null,'stats-podium-identity');identity.append(make('span',row.username.slice(0,2).toUpperCase(),'stats-player-mark'),make('strong',row.username,'stats-podium-name'));
  btn.append(top,identity,make('strong',format(selected,row[selected]),'stats-podium-value'),make('span',labels[selected],'stats-muted'));btn.onclick=()=>showPlayer(row);el.append(btn);
 }
}
function render(data){
 result=data;for(const[k,v]of cards)if(k!=='online')v.textContent=format(k,data.totals[k]);
 $('stats-status').textContent=data.totals.players?'Live gameplay records':'Connected · no public records';$('stats-status').dataset.state='available';
 $('stats-stamp').textContent=data.totals.updated?'Last sync: '+new Date(data.totals.updated*1000).toLocaleString():'No public records yet';
 chart(data.history);podium(data);const table=$('stats-table'),body=table.tBodies[0];body.replaceChildren();
 for(const row of data.rows){
  const tr=make('tr'),rank=make('td'),r=make('span','#'+row.rank,'stats-rank');r.dataset.rank=String(row.rank);rank.append(r);
  const name=make('td',null,'stats-name'),b=make('button',row.username,'stats-player-button');b.type='button';b.setAttribute('aria-label','View '+row.username+' record');b.onclick=()=>showPlayer(row);name.append(b);
  const value=make('td',format(selected,row[selected])),action=make('td'),btn=make('button','View','stats-view');btn.type='button';btn.setAttribute('aria-label','View '+row.username+' record');btn.onclick=()=>showPlayer(row);action.append(btn);tr.append(rank,name,value,action);body.append(tr);
 }
 table.hidden=!data.rows.length;
 $('stats-table-state').textContent=data.rows.length?(q?'Matching players: ':'Showing ')+num.format(data.rows.length)+(q?' on this page':' of '+num.format(data.totals.players)+' public records'):q?'No matching public player.':'No public records yet. Results appear automatically as players join and sync.';
 $('stats-prev').disabled=page===0;$('stats-next').disabled=!data.hasMore;$('stats-page').textContent='Page '+(page+1);
 const requested=activePlayer||waitingPlayer;
 if(requested){const r=data.rows.find(x=>x.username.toLowerCase()===requested.toLowerCase());if(r)showPlayer(r,{open:!modal.open});else {const wasOpen=modal.open;clearProfile();$('stats-table-state').textContent=wasOpen?'This player record is no longer available.':data.hasMore?'Exact player not on this page. Try the next page.':'That player does not have a public record.';}}
}
function clearFeed(){
 result=null;for(const [k,v]of cards)if(k!=='online')v.textContent='—';
 $('stats-status').textContent='Statistics feed offline';$('stats-status').dataset.state='unavailable';$('stats-stamp').textContent='No verified data available';
 $('stats-table').hidden=true;$('stats-table').tBodies[0].replaceChildren();$('stats-podium').hidden=true;$('stats-podium').replaceChildren();
 $('stats-table-state').textContent='The statistics feed is temporarily unavailable. No sample or cached rankings are shown.';chart([]);clearProfile(false);
}
function valid(data){
 return data?.status==='available'&&data.totals&&whole(data.totals.players)&&metrics.slice(1).every(([key])=>whole(data.totals[key]))&&Array.isArray(data.rows)&&data.rows.length<=50&&data.rows.every(row=>row&&typeof row.username==='string'&&username.test(row.username)&&whole(row.rank)&&row.rank>0&&rankKeys.every(k=>whole(row[k])))&&Array.isArray(data.history)&&data.history.length<=30&&data.history.every(point=>point&&whole(point.day)&&point.day<=100000&&whole(point.players)&&rankKeys.every(k=>whole(point[k])))&&typeof data.hasMore==='boolean';
}
async function load(background=false){
 const id=++seq;if(controller)controller.abort();controller=new AbortController();$('stats-refresh').disabled=true;
 if(!background){result=null;$('stats-table').hidden=true;$('stats-table').tBodies[0].replaceChildren();$('stats-podium').hidden=true;$('stats-podium').replaceChildren();$('stats-table-state').textContent='Loading rankings…';}
 $('stats-prev').disabled=true;$('stats-next').disabled=true;
 const query=new URLSearchParams({metric:selected,q,page:String(page)});
 try{
  const signal=AbortSignal.any([controller.signal,AbortSignal.timeout(7000)]);
  const r=await fetch('/api/v1/stats?'+query,{signal,headers:{Accept:'application/json'},cache:'no-store'});const data=await r.json();
  if(id!==seq)return;if(!r.ok||!valid(data))throw Error();render(data);
 }catch{if(id!==seq)return;clearFeed();}
 finally{if(id===seq)$('stats-refresh').disabled=false;}
}
async function readStatus(){
 if(statusController)statusController.abort();const current=new AbortController();statusController=current;
 try{const res=await fetch('/api/v1/status',{signal:AbortSignal.any([current.signal,AbortSignal.timeout(5000)]),headers:{Accept:'application/json'},cache:'no-store'}),data=await res.json();
  if(current!==statusController)return;if(!res.ok||data.status!=='available')throw Error();
  cards.get('online').textContent=data.online?format('online',data.players):'Offline';
  $('stats-server-state').textContent=data.online?'Minecraft online · '+(whole(data.players)?num.format(data.players)+' playing':'count unavailable'):'Minecraft offline';
 }catch{if(current!==statusController)return;cards.get('online').textContent='—';$('stats-server-state').textContent='Server status unavailable';}
}
function submit(metric=selected,query=$('stats-search').value.trim()){
 if(!filterName.test(query)){$('stats-search-error').hidden=false;return;}
 $('stats-search-error').hidden=true;clearProfile(false);selected=metric;q=query;page=0;controls();writeURL('push');load();
}
$('stats-filter').addEventListener('submit',e=>{e.preventDefault();submit($('stats-metric').value)});
$('stats-metric').addEventListener('change',()=>submit($('stats-metric').value));
document.querySelectorAll('[data-stat-metric]').forEach(e=>e.addEventListener('click',()=>submit(e.dataset.statMetric)));
$('stats-search').addEventListener('search',()=>submit());
$('stats-clear').onclick=()=>submit(selected,'');
function goPage(next){clearProfile(false);page=next;writeURL('push');load();}
$('stats-prev').onclick=()=>{if(page>0)goPage(page-1)};$('stats-next').onclick=()=>{if(result?.hasMore)goPage(page+1)};
$('stats-chart-metric').onchange=()=>chart(result?.history||[]);
$('stats-refresh').onclick=()=>{load(true);readStatus()};
window.addEventListener('popstate',()=>{clearProfile(false);parseURL();controls();load()});
parseURL();controls();load();readStatus();started=true;
const refresh=()=>{if(!document.hidden&&started){load(true);readStatus()}};
setInterval(refresh,60000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()});
}

const root=document.getElementById('stats-cards');
if(root){
const $=id=>document.getElementById(id);
const metrics=[['players','Reporting players','👥'],['play_ticks','Playtime','◷'],['player_kills','Player kills','⚔'],['mob_kills','Mob kills','✦'],['blocks_mined','Blocks mined','⛏'],['blocks_placed','Blocks placed','▦'],['deaths','Deaths','✚']];
const labels=Object.fromEntries(metrics.map(([k,l])=>[k,l]));
const num=new Intl.NumberFormat('en-US');
function format(k,n){if(!Number.isSafeInteger(n)||n<0)return '—';if(k==='play_ticks'){const m=Math.floor(n/1200),d=Math.floor(m/1440),h=Math.floor(m/60)%24;return d?d+'d '+h+'h':h?h+'h '+m%60+'m':m+'m'}return num.format(n)}
const cards=new Map();
for(const [key,label,icon] of [['online','Online now','●'],...metrics]){const card=document.createElement('article');card.className='stats-card';const mark=document.createElement('img');mark.className='stats-card-icon';mark.alt='';mark.width=32;mark.height=32;mark.src='/assets/sprites/'+({online:'ui-community_crest.png',players:'mastery-mastery_tier_1.png',play_ticks:'skills-exploration.png',player_kills:'skills-combat.png',mob_kills:'skills-dungeoneering.png',blocks_mined:'skills-mining.png',blocks_placed:'skills-construction.png',deaths:'skills-prayer.png'}[key]);const title=document.createElement('span');title.textContent=label;const value=document.createElement('strong');value.textContent='—';card.append(mark,title,value);root.append(card);cards.set(key,value)}
let selected='play_ticks',q='',page=0,seq=0,result=null;
const s=new URLSearchParams(location.search);
if(labels[s.get('metric')]&&s.get('metric')!=='players')selected=s.get('metric');
if(/^\w{0,16}$/.test(s.get('q')||''))q=s.get('q')||'';
$('stats-metric').value=selected;$('stats-search').value=q;
function chart(history){
 const el=$('stats-chart'),key=$('stats-chart-metric').value;el.replaceChildren();
 const rows=history.filter(x=>Number.isInteger(x.day)&&Number.isSafeInteger(x[key])&&x[key]>=0).sort((a,b)=>a.day-b.day);
 if(rows.length<2){const p=document.createElement('p');p.textContent=rows.length?'First daily snapshot recorded. A trend appears once another day is recorded.':'Waiting for real daily snapshots.';el.append(p);return;}
 const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');svg.setAttribute('viewBox','0 0 760 225');svg.setAttribute('role','img');svg.setAttribute('aria-label',labels[key]+' recorded each day: '+rows.map(x=>new Date(x.day*86400000).toISOString().slice(0,10)+' '+format(key,x[key])).join(', '));
 function add(tag,attrs,content){const e=document.createElementNS(ns,tag);for(const [k,v]of Object.entries(attrs))e.setAttribute(k,v);if(content)e.textContent=content;svg.append(e);return e}
 const max=Math.max(1,...rows.map(r=>r[key])),first=rows[0].day,last=rows.at(-1).day;
 const x=r=>90+640*(r.day-first)/Math.max(1,last-first),y=r=>183-158*r[key]/max;
 const steps=Math.min(4,max);for(let i=0;i<=steps;i++){const v=Math.round(max*i/steps),py=183-158*i/steps;add('line',{x1:90,y1:py,x2:730,y2:py,class:'stats-grid'});add('text',{x:80,y:py+4,'text-anchor':'end',class:'stats-axis'},format(key,v))}
 add('polyline',{points:rows.map(r=>x(r)+','+y(r)).join(' '),class:'stats-line'});
 for(const r of rows){const dot=add('circle',{cx:x(r),cy:y(r),r:4,class:'stats-point'});const t=document.createElementNS(ns,'title');t.textContent=new Date(r.day*86400000).toISOString().slice(0,10)+': '+format(key,r[key]);dot.append(t)}
 for(const [row,anchor]of [[rows[0],'start'],[rows.at(-1),'end']])add('text',{x:x(row),y:210,'text-anchor':anchor,class:'stats-axis'},new Date(row.day*86400000).toISOString().slice(0,10));
 el.append(svg);
}
function player(row){$('stats-player-name').textContent=row.username;const dl=$('stats-player-record');dl.replaceChildren();for(const [k,l]of metrics.slice(1)){const dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=l;dd.textContent=format(k,row[k]);dl.append(dt,dd)}$('stats-player').showModal()}
$('stats-close').onclick=()=>$('stats-player').close();
function render(data){
 result=data;for(const[k,v]of cards)if(k!=='online')v.textContent=format(k,data.totals[k]);
 $('stats-status').textContent=data.totals.players?'Server records connected':'Connected · no public records';$('stats-status').dataset.state='available';
 $('stats-stamp').textContent=data.totals.updated?'Last sync: '+new Date(data.totals.updated*1000).toLocaleString():'No players have shared records yet';
 chart(data.history||[]);const table=$('stats-table'),body=table.tBodies[0];body.replaceChildren();$('stats-value-label').textContent=labels[selected];
 for(const row of data.rows){const tr=document.createElement('tr');const rank=document.createElement('td'),r=document.createElement('span');r.className='stats-rank';r.dataset.rank=String(row.rank);r.textContent='#'+row.rank;rank.append(r);const name=document.createElement('td');name.className='stats-name';name.textContent=row.username;const value=document.createElement('td');value.textContent=format(selected,row[selected]);const action=document.createElement('td'),btn=document.createElement('button');btn.className='stats-view';btn.textContent='View';btn.setAttribute('aria-label','View '+row.username+' record');btn.onclick=()=>player(row);action.append(btn);tr.append(rank,name,value,action);body.append(tr)}
 table.hidden=!data.rows.length;$('stats-table-state').textContent=data.rows.length?data.rows.length+' public records on this page':q?'No matching public player.':'No public records yet. Results appear automatically as players join and sync.';
 $('stats-prev').disabled=page===0;$('stats-next').disabled=!data.hasMore;$('stats-page').textContent='Page '+(page+1);
}
async function load(){
 const id=++seq;$('stats-table-state').textContent='Loading rankings…';$('stats-prev').disabled=true;$('stats-next').disabled=true;
 const query=new URLSearchParams({metric:selected,q,page:String(page)});
 try{const r=await fetch('/api/v1/stats?'+query,{signal:AbortSignal.timeout(7000),headers:{Accept:'application/json'}});const data=await r.json();if(id!==seq)return;if(!r.ok||data.status!=='available'||!data.totals||!Array.isArray(data.rows)||!Array.isArray(data.history))throw Error();render(data)}
 catch{if(id!==seq)return;result=null;for(const [k,v] of cards)if(k!=='online')v.textContent='—';$('stats-status').textContent='Statistics feed offline';$('stats-status').dataset.state='unavailable';$('stats-stamp').textContent='No verified data available';$('stats-table').hidden=true;$('stats-table-state').textContent='The statistics feed is not connected yet. No sample or estimated rankings are shown.';chart([])}
}
$('stats-filter').addEventListener('submit',e=>{e.preventDefault();selected=$('stats-metric').value;q=$('stats-search').value.trim().slice(0,16);page=0;history.replaceState(null,'','?'+new URLSearchParams({metric:selected,q}));load()});
$('stats-metric').addEventListener('change',()=>$('stats-filter').requestSubmit());
$('stats-search').addEventListener('search',()=>$('stats-filter').requestSubmit());
$('stats-prev').onclick=()=>{if(page>0){page--;load()}};$('stats-next').onclick=()=>{if(result?.hasMore){page++;load()}};
$('stats-chart-metric').onchange=()=>chart(result?.history||[]);load();fetch('/api/v1/status',{signal:AbortSignal.timeout(5000)}).then(r=>r.json()).then(data=>{if(data.status==='available'){cards.get('online').textContent=data.online?format('online',data.players):'Offline'}}).catch(()=>{});
}

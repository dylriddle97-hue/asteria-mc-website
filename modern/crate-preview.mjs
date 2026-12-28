import fs from 'node:fs';
const staged=JSON.parse(fs.readFileSync(new URL('./enchant-preview.json',import.meta.url),'utf8'));
const labels={asteria_ward:'Asteria Ward',asteria_aura:'Celestial Aura',asteria_radiance:'Radiant Strike',asteria_volley:'Starbolt',asteria_artisan:'Artisan Spark',asteria_angling:'Moonwater',asteria_wind:'Starwoven'};
const levels=['','I','II','III','IV','V'];
const title=x=>x.split('_').map(cap).join(' ');
import {chance} from './earned-crates-page.mjs';
import {crateItems,rewardPicture} from './crate-items.mjs';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const cap=s=>s[0].toUpperCase()+s.slice(1);
const SHOWN=7;
// Armor first, then the rarest special items, so the card shows what makes this crate different.
function highlights(t){
 const special=t.rewards.filter(r=>crateItems[r.id]),armor=special.slice(0,4);
 return [...armor,...special.slice(4).sort((a,b)=>a.weight-b.weight)].slice(0,SHOWN);
}
const href=t=>'/crates/#crate-'+t.id;
// Plain links to the crate guide until store-browser.js turns them into buttons for the preview.
export const previewStrip=t=>'<a class="crate-strip" href="'+href(t)+'" data-preview="'+t.id+'" aria-label="See all '+t.rewards.length+' '+cap(t.id)+' crate rewards">'+
 highlights(t).map(r=>'<span class="crate-chip">'+rewardPicture(r)+'</span>').join('')+'<span class="crate-chip crate-more">+'+(t.rewards.length-SHOWN)+'</span></a>';
export const previewKey=t=>'<a class="key-art" href="'+href(t)+'" data-preview="'+t.id+'" tabindex="-1" aria-hidden="true"><img src="/assets/asteria-'+t.id+'-crate-key.png" width="32" height="32" alt="" decoding="async"></a>';
function upgrade(r){
 const x=staged.items[r.id]; if(!x)return '';
 const v=Object.entries(x.vanilla).map(([id,n])=>esc(title(id)+' '+(levels[n]||n)));
 const c=Object.entries(x.custom).map(([id,n])=>'<li><strong>'+esc(labels[id]+' '+(levels[n]||n))+'</strong>: '+esc(staged.effects[id])+'</li>');
 return '<details class="reward-upgrade"><summary>Enchantment preview (not live)</summary>'+
 (v.length?'<p>Vanilla: '+v.join(', ')+'</p>':'<p>No new vanilla enchantments.</p>')+
 (c.length?'<ul>'+c.join('')+'</ul>':'<p>No new custom enchantments. Existing abilities are unchanged.</p>')+'</details>';
}
function details(t,r,i){
 const item=crateItems[r.id],lines=(list,cls)=>list.map(x=>'<li class="'+cls+'">'+esc(x)+'</li>').join('');
 return '<div class="crate-item" id="crate-item-'+t.id+'-'+i+'"'+(i?' hidden':'')+'><h3>'+esc(r.title)+'</h3>'+
  (item?'<ul>'+lines(item.enchantments,'crate-enchant')+lines([item.set],'crate-set')+lines([item.flavor],'crate-flavor')+lines(item.effects,'crate-effect')+'</ul>':'')+
  upgrade(r)+'<p>Reward quantity: '+esc(r.quantity)+'</p>'+
  '<p class="crate-chance"><strong>'+chance(r)+'%</strong> chance</p></div>';
}
export const previewDialog=t=>'<dialog class="crate-preview key-'+t.id+'" id="crate-preview-'+t.id+'" aria-labelledby="crate-preview-title-'+t.id+'">'+
 '<div class="crate-preview-head"><img src="/assets/asteria-'+t.id+'-crate-key.png" width="32" height="32" alt="" loading="lazy" decoding="async"><h2 id="crate-preview-title-'+t.id+'">'+cap(t.id)+' Crate</h2><button type="button" class="crate-close" aria-label="Close preview">×</button></div>'+
 '<p class="crate-preview-note">Each key gives one of these '+t.rewards.length+' rewards at random.</p>'+
 '<div class="crate-chest">'+t.rewards.map((r,i)=>'<button type="button" class="crate-slot" data-item="crate-item-'+t.id+'-'+i+'" aria-pressed="'+(i===0)+'" aria-label="'+esc(r.title)+', '+chance(r)+'% chance">'+rewardPicture(r)+'<small aria-hidden="true">'+chance(r)+'%</small></button>').join('')+'</div>'+
 '<div class="crate-items" aria-live="polite">'+t.rewards.map((r,i)=>details(t,r,i)).join('')+'</div></dialog>';

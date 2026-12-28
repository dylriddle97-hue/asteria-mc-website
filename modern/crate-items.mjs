import fs from 'node:fs';
import {icons} from './market-items.mjs';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// The text players see on each item in the game, copied from the installed item definitions
// (asteria-plugins, crateguard/src/main/resources/relics). The art is from the same package.
export const crateItems=JSON.parse(fs.readFileSync(new URL('./crate-items.json',import.meta.url),'utf8'));
// Simple pictures drawn for this website; the marketplace has no art for these ordinary items.
const drawn=new Set(['quartz_block','netherite_scrap','netherite_upgrade_smithing_template','coast_armor_trim_smithing_template']);
export function rewardArt(r){
 if(crateItems[r.id])return '/assets/crate-items/'+r.id+'.png';
 if(drawn.has(r.material))return '/assets/crate-items/'+r.material+'.png';
 return icons.has(r.material)?'/assets/market-items/'+r.material+'.png':null;
}
// An item without art gets a tile with its first letter, never a wrong picture.
export const rewardPicture=r=>{
 const src=rewardArt(r);
 return src?'<img src="'+src+'" width="16" height="16" alt="" loading="lazy" decoding="async">':'<span class="crate-letter" aria-hidden="true">'+esc(r.title.replace(/^\d+ /,'')[0])+'</span>';
};
// Asteria's own enchantments. What each one does comes from its SuperEnchants file on the server
// (asteria-plugins, crateguard/server-files/SuperEnchants/enchants/custom).
const roman=['','I','II','III','IV','V'],times=(n,l)=>String(Math.round(n*l*10)/10);
const customEnchants={
 'Asteria Ward':l=>'Monster melee hits do '+times(.5,l)+'% less damage for each piece you wear',
 'Celestial Aura':()=>'Sometimes flashes a star burst when a monster hits you',
 'Radiant Strike':l=>'+'+times(.2,l)+' damage to monsters',
 'Artisan Spark':()=>'Blocks you break sometimes give off sparks',
 'Starbolt':l=>times(1,5+2*l)+'% chance to slow a monster you hit',
 'Moonwater':l=>'+'+times(5,l)+'% fishing experience',
 'Starwoven':l=>times(2,l)+'% chance not to wear down in flight'
};
export const customLines=item=>item.custom.map(([name,level])=>({name:name+' '+roman[level],text:customEnchants[name](level)}));

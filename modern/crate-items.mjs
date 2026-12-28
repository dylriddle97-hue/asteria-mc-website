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

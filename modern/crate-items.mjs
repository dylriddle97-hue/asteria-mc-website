import fs from 'node:fs';
import {icons} from './market-items.mjs';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// What each special item does, in plain words. Abilities, times and limits come from the installed plugin
// (asteria-plugins, crateitems), enchantments from its item definitions. The art is from the same package.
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
 'Asteria Ward':l=>times(.5,l)+'% less damage from monster melee hits. Every piece you wear adds to it',
 'Celestial Aura':()=>'Sometimes a burst of stars when a monster hits you. For show only',
 'Radiant Strike':l=>'+'+times(.2,l)+' damage to monsters',
 'Artisan Spark':()=>'Sometimes sparks fly from blocks you break. For show only',
 'Starbolt':l=>times(1,5+2*l)+'% chance to slow a monster you hit for 60 seconds',
 'Moonwater':l=>'+'+times(5,l)+'% experience from fishing',
 'Starwoven':l=>times(2,l)+'% chance not to wear down in flight'
};
export const customLines=item=>item.custom.map(([name,level])=>({name:name+' '+roman[level],text:customEnchants[name](level)}));
// Minecraft's own enchantments, with the numbers of the game version on the server.
const armorPart=/ (Helmet|Chestplate|Leggings|Boots)$/;
const vanillaEnchants={
 'Aqua Affinity':()=>'Mine underwater as fast as on land',
 'Density':l=>'+'+times(.5,l)+' smash damage for every block you fall',
 'Depth Strider':l=>['','A third less','Two thirds less','No'][l]+' slowdown when you walk through water',
 'Efficiency':l=>'Breaks blocks faster (level '+l+' of 5)',
 'Feather Falling':l=>12*l+'% less fall damage',
 'Fortune':(l,r)=>/shovel$/.test(r.material)?'Gravel always drops flint':'Ores such as diamond and coal can drop up to '+(l+1)+' times as much',
 'Impaling':l=>'+'+times(2.5,l)+' damage to sea creatures',
 'Looting':l=>'Mobs can drop up to '+l+' more of their common items, and rare drops more often',
 'Loyalty':()=>'Comes back to you after a throw',
 'Luck of the Sea':()=>'More treasure and less junk when fishing',
 'Lure':l=>'Fish bite up to '+5*l+' seconds sooner',
 'Piercing':l=>l>1?'Bolts pass through up to '+l+' targets':'Bolts pass through 1 target',
 'Power':l=>'Arrows do '+25*(l+1)+'% more damage',
 'Protection':l=>4*l+'% less damage from almost everything',
 'Punch':l=>'Arrows push targets '+(l>1?'much ':'')+'further back',
 'Quick Charge':l=>'Loads in '+(1.25-.25*l)+(l>1?' seconds':' second')+' instead of 1.25',
 'Respiration':l=>'About '+15*(l+1)+' seconds of air underwater instead of 15',
 'Sharpness':l=>'+'+(l+1)/2+' damage with every hit',
 'Silk Touch':()=>'Blocks drop as they are, such as glass, ice and grass',
 'Soul Speed':()=>'Walk faster on soul sand and soul soil. Wears the boots down a little',
 'Sweeping Edge':l=>'Sweeping hits do '+Math.round(100*l/(l+1))+'% of your damage to mobs close by',
 'Swift Sneak':l=>'Sneak at '+(30+15*l)+'% of walking speed instead of 30%',
 'Thorns':l=>15*l+'% chance to hurt whoever hits you',
 'Unbreaking':(l,r)=>armorPart.test(r.title)?'Lasts about '+['',25,36,43][l]+'% longer':'Lasts about '+['','twice','3 times','4 times'][l]+' as long',
 'Wind Burst':()=>'Throws you back up after a smash attack'
};
const enchantLines=(item,r)=>item.enchantments.map(full=>{
 const [,name,level]=full.match(/^(.+) (I|II|III|IV|V)$/),single=['Aqua Affinity','Silk Touch'].includes(name);
 return {name:single?name:full,text:vanillaEnchants[name](roman.indexOf(level),r)};
});
// Bonus for wearing three of the four pieces of a set.
const setBonuses={
 'Hearthkeeper set':'Campfire sparks follow you as you walk. For show only',
 'Stargazer set':'Night Vision for as long as you wear them, so you see clearly in the dark. Golden stars float around you',
 'Dawnwarden set':'Speed I for as long as you wear them, so you walk 20% faster. A lavender halo floats above you',
 'Voidwalker set':'Fire Resistance for as long as you wear them, so fire and lava cannot hurt you. Violet sparks surround you',
 'Winterstar set':'Snow falls around you, and an aurora appears when you stop. For show only'
};
const resources={
 spruce_log:'Wood for building and crafting. One log makes 4 planks.',
 iron_ingot:'For iron tools, armor, buckets, hoppers and rails.',
 gold_ingot:'For golden apples, powered rails and trading with piglins.',
 quartz_block:'Smooth white blocks for building.',
 diamond:'For diamond tools and armor, enchanting tables and jukeboxes.',
 experience_bottle:'Throw them for experience, to enchant and repair your gear.',
 netherite_scrap:'4 scraps and 4 gold ingots make 1 netherite ingot, for upgrading diamond gear.',
 netherite_upgrade_smithing_template:'Use it at a smithing table with a netherite ingot to turn one piece of diamond gear into netherite.',
 soul_lantern:'Lanterns with a soft blue light. Piglins stay away from them.',
 coast_armor_trim_smithing_template:'Use one at a smithing table to put the Coast pattern on a piece of armor. For looks only.'
};
// These are Asteria's own items, so the website never names the Minecraft material behind them.
// It gives the numbers of that base item instead: armor, toughness, damage and durability, before enchantments.
const armorStats={iron:{helmet:[2,165],chestplate:[6,240],leggings:[5,225],boots:[2,195]},diamond:{helmet:[3,363],chestplate:[8,528],leggings:[6,495],boots:[3,429]},netherite:{helmet:[3,407],chestplate:[8,592],leggings:[6,555],boots:[3,481]}};
const toughness={iron:0,diamond:2,netherite:3};
const weaponStats={diamond_sword:[7,1561],netherite_sword:[8,2031],iron_axe:[9,250],diamond_axe:[9,1561],mace:[6,500],trident:[9,250]};
const toolLife={iron:250,diamond:1561,netherite:2031,bow:384,crossbow:465,fishing_rod:64,elytra:432};
// Extra durability of each crate's items, as in GearDurability of asteria-plugins.
const extraDurability={'Hearthkeeper set':10,'Stargazer set':20,'Dawnwarden set':30,'Voidwalker set':40,'Winterstar set':50};
const base=/^(iron|diamond|netherite)_/;
function statLines(r,item){
 const tier=r.material.match(base)?.[1],part=r.material.replace(base,''),armor=armorStats[tier]?.[part],out=[];
 let life;const more=extraDurability[item.set];
 if(armor){
  out.push(['Armor','+'+armor[0]+' armor'+(toughness[tier]?' and +'+toughness[tier]+' toughness, which helps against hard hits':'')]);
  if(tier==='netherite')out.push(['Extra','10% less knockback, and it does not burn in fire or lava when dropped']);
  life=armor[1];
 }else{
  const weapon=weaponStats[r.material];
  if(weapon)out.push(['Damage',weapon[0]+' per full hit, before enchantments']);
  if(part==='pickaxe')out.push(['Can mine','Every ore, obsidian and ancient debris']);
  life=weapon?.[1]??toolLife[tier??r.material];
 }
 // An item with a fixed number of uses already says how long it lasts.
 if(life&&!item.facts.Uses)out.push(['Durability',Math.floor((life*(100+more)+50)/100).toLocaleString('en-US')+', '+more+'% more than a standard one, before enchantments']);
 return out;
}
const words=s=>s[0].toUpperCase()+s.slice(1).replaceAll('_',' ');
// The strongest reasons to want an item first, how long it lasts and what is only for show last.
const main=['Protection','Sharpness','Power','Density','Impaling','Efficiency','Quick Charge','Luck of the Sea'];
const rank=e=>/For show only/.test(e.text)?4:/^Unbreaking/.test(e.name)?3:main.some(name=>e.name.startsWith(name))?1:2;
/** Everything the website says about one reward. */
export function describe(r){
 const item=crateItems[r.id];
 if(!item)return {kind:'Resources',does:resources[r.material],facts:[],gives:[]};
 return {
  kind:(item.kind??words(r.material.replace(base,'')))+' · '+item.set,does:item.does,facts:[...statLines(r,item),...Object.entries(item.facts)],
  gives:[...enchantLines(item,r),...customLines(item)].sort((a,b)=>rank(a)-rank(b)),
  set:armorPart.test(r.title)?{title:'Set bonus: wear any 3 of the 4 pieces',text:setBonuses[item.set]}:null
 };
}
const pairs=(list,cls='')=>'<dl class="reward-list'+cls+'">'+list.map(([name,text])=>'<div><dt>'+esc(name)+'</dt><dd>'+esc(text)+'</dd></div>').join('')+'</dl>';
/** The part below the first sentence: how to use it, the set bonus and what each enchantment gives. */
export function rewardDetails(r){
 const d=describe(r);
 return (d.facts.length?pairs(d.facts,' reward-facts'):'')+
  (d.set?'<div class="reward-set"><strong>'+esc(d.set.title)+'</strong><p>'+esc(d.set.text)+'.</p></div>':'')+
  (d.gives.length?'<h4>Benefits</h4>'+pairs(d.gives.map(e=>[e.name,e.text])):'');
}

// The only supported paid category is an approved guaranteed cosmetic. No default product identifiers.
// The proposal prices are not checkout prices; the provider's verified catalogue is authoritative.
export const cosmeticOffers=Object.freeze({
 STARLIGHT:Object.freeze({slug:'starlight-steps',name:'Starlight Steps',effects:Object.freeze(['STARLIGHT']),description:'A delicate gold dust ring at your own feet, visible only on your client.'}),
 CELESTIAL:Object.freeze({slug:'celestial-orbit',name:'Celestial Orbit',effects:Object.freeze(['CELESTIAL']),description:'A soft lavender dust orbit with alternating heights, visible only to you.'}),
 AURORA:Object.freeze({slug:'aurora-wisp',name:'Aurora Wisp',effects:Object.freeze(['AURORA']),description:'A small teal and violet dust wave, visible only on your client.'}),
 CONSTELLATION:Object.freeze({slug:'constellation-collection',name:'Constellation Collection',effects:Object.freeze(['STARLIGHT','CELESTIAL','AURORA']),description:'All three named self-only particle effects, guaranteed. Equip one at a time.'})
});
export const earnedChanceProductIds=new Set(['639572006399909888','639572301653741568','639572418024701952','639572516926394368']);
const id=v=>typeof v==='string'&&/^\d{10,25}$/.test(v);
export function cosmeticMapping(env){
 // Strict whole-map validation. A typo, duplicate ID or duplicated entitlement holds all products.
 const result=new Map(), used=new Set();
 const raw=env.PAYNOW_COSMETIC_PRODUCTS;
 if(typeof raw!=='string'||!raw.trim())return result;
 for(const e of raw.split(',')){
  const [product,offer,...extra]=e.trim().split(':');
  if(extra.length||!id(product)||earnedChanceProductIds.has(product)||!Object.hasOwn(cosmeticOffers,offer)||result.has(product)||used.has(offer))return new Map();
  result.set(product,offer);used.add(offer);
 }
 return result;
}
// Fulfillment review applies to the exact product configuration version, not
// just a reusable product ID. Invalid or incomplete configuration closes sales.
export function cosmeticVersions(env,mapping=cosmeticMapping(env)){
 const result=new Map(),raw=env.PAYNOW_COSMETIC_PRODUCT_VERSIONS;
 if(!mapping.size||typeof raw!=='string'||!raw.trim())return result;
 for(const e of raw.split(',')){
  const [product,version,...extra]=e.trim().split(':');
  if(extra.length||!id(product)||!id(version)||!mapping.has(product)||result.has(product))return new Map();
  result.set(product,version);
 }
 return result.size===mapping.size?result:new Map();
}
export function nonOverlappingCosmetics(lines,mapping){
 const owned=new Set();
 for(const l of lines){
  const offer=cosmeticOffers[mapping.get(l.id)];
  if(!offer||l.quantity!==1)return false;
  for(const effect of offer.effects){if(owned.has(effect))return false;owned.add(effect);}
 }
 return true;
}

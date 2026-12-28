// Crate keys sold through PayNow. Each pack is its own PayNow product, so the pack size
// never depends on a quantity sent by the browser. The prices here are what the page shows
// before the live catalogue loads; the price in PayNow is the one that is charged.
// A pack without a PayNow product ID is shown on the page but cannot be bought.
const packs={
 common:{1:[199,'639572006399909888'],5:[949,'639572301653741568'],10:[1799,'639572418024701952']},
 starlight:{1:[299,null],5:[1399,null],10:[2699,null]},
 celestial:{1:[499,null],5:[2349,null],10:[4499,null]},
 astral:{1:[799,null],5:[3799,null],10:[7199,null]},
 seasonal:{1:[999,null],5:[4749,null],10:[8999,null]}
};
export const keyName=(tier,count)=>tier[0].toUpperCase()+tier.slice(1)+' Crate Key'+(count===1?'':' ×'+count);
export const keyOffers=Object.freeze(Object.entries(packs).flatMap(([tier,sizes])=>Object.entries(sizes).map(([size,[price_minor,product_id]])=>
 Object.freeze({tier,count:Number(size),name:keyName(tier,Number(size)),price_minor,product_id}))));
export const keyProducts=new Map(keyOffers.filter(o=>o.product_id).map(o=>[o.product_id,o]));
// A key product must be a plain one-time purchase under the exact name of its pack.
export function sellableKey(p,offer){
 return !!offer&&p.name===offer.name&&p.currency==='usd'&&p.pricing.price_final>0&&
  p.remove_after_enabled===false&&p.trial?.enabled===false&&p.tier_group_id==null&&p.deliverable_actions?.grant_giftcard!==true;
}

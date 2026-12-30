// Crate keys sold through PayNow. Each pack is its own PayNow product, so the pack size
// never depends on a quantity sent by the browser. The prices here are what the page shows
// before the live catalogue loads; the price in PayNow is the one that is charged.
// Per key, a pack of 5 is 10% off and a pack of 10 is 25% off, rounded down to the cent (Dylan, 2026-12-28).
// A pack without a PayNow product ID is shown on the page but cannot be bought.
const packs={
 common:{1:[99,'639572006399909888'],5:[445,'639572301653741568'],10:[742,'639572418024701952']},
 starlight:{1:[199,'641330334050287616'],5:[895,'641330579765198848'],10:[1492,'641330846283862016']},
 celestial:{1:[299,'641331002014171136'],5:[1345,'641331064924536832'],10:[2242,'641331129223221248']},
 astral:{1:[399,'641331331170570240'],5:[1795,'641331394026405888'],10:[2992,'641331462594895872']},
 seasonal:{1:[499,'641331671739662336'],5:[2245,'641331735568588800'],10:[3742,'641331805227585536']}
};
export const keyName=(tier,count)=>tier[0].toUpperCase()+tier.slice(1)+' Crate Key'+(count===1?'':' ×'+count);
export const keyOffers=Object.freeze(Object.entries(packs).flatMap(([tier,sizes])=>Object.entries(sizes).map(([size,[price_minor,product_id]])=>
 Object.freeze({tier,count:Number(size),name:keyName(tier,Number(size)),price_minor,product_id}))));
// Origins card packs, sold the same way (Dylan, 2026-12-30: $4.99 and $8.99). Without product IDs they are shown but cannot be bought.
export const cardTier='cards';
const cardPacks={3:[499,null],5:[899,null]};
export const cardPackOffers=Object.freeze(Object.entries(cardPacks).map(([size,[price_minor,product_id]])=>
 Object.freeze({tier:cardTier,count:Number(size),name:'Origins Card Pack ('+size+' cards)',price_minor,product_id})));
export const keyProducts=new Map([...keyOffers,...cardPackOffers].filter(o=>o.product_id).map(o=>[o.product_id,o]));
// A key product must be a plain one-time purchase under the exact name of its pack.
export function sellableKey(p,offer){
 return !!offer&&p.name===offer.name&&p.currency==='usd'&&p.pricing.price_final>0&&
  p.remove_after_enabled===false&&p.trial?.enabled===false&&p.tier_group_id==null&&p.deliverable_actions?.grant_giftcard!==true;
}

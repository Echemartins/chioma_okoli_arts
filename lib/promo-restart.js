import {promoState,promoInput,promotionSettings,resolvePromoWork,artworkKey,eligiblePromoWork} from "./promo-rules.js";
export function restartPromoData(promo,works,now=new Date()){
 if(promoState(promo,now)!=="ended")throw Error("Only an ended sale can be restarted. Refresh the list and try again.");
 const data=promoInput.parse({...promo,...promotionSettings(promo),status:"active",startsAt:promo.startsAt&&new Date(promo.startsAt)<=now?new Date(promo.startsAt).toISOString():"",endsAt:promo.endsAt&&new Date(promo.endsAt)>now?new Date(promo.endsAt).toISOString():""});
 for(const item of data.items){const work=resolvePromoWork(item.artworkId,works);if(!work||work.deleted)throw Error("A selected artwork is no longer available. Edit the sale to remove or restore it before restarting.");item.artworkId=artworkKey(work)}
 if(data.heroArtworkId){const hero=resolvePromoWork(data.heroArtworkId,works);if(!hero)throw Error("Edit the sale to choose a valid main image before restarting.");data.heroArtworkId=artworkKey(hero)}
 if(!data.items.some(i=>eligiblePromoWork(resolvePromoWork(i.artworkId,works))))throw Error("Publish at least one selected artwork before restarting this sale.");
 return promoInput.parse(data);
}

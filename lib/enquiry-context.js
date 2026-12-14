import {readArtworks} from "@/lib/artworks";
import {readPromos} from "@/lib/promos";
import {resolvePromoWork,promoState,promoItems} from "@/lib/promo-rules";
import {artworkEnquiry} from "@/lib/artwork-enquiry";
const param=v=>typeof v==="string"?v.slice(0,300):"";
export async function resolveEnquiryContext(query){
 const id=param(query.artwork),legacyTitle=param(query.work),saleSlug=param(query.sale),legacyPromo=param(query.promo);
 if(!id&&!legacyTitle)return {context:null,notice:""};
 const {artworks,unavailable}=await readArtworks();
 if(unavailable)return {context:null,notice:"Artwork details could not be loaded. Please include the artwork name in your message, or try again shortly."};
 const work=id?resolvePromoWork(id,artworks):artworks.find(w=>w.title.trim().toLowerCase()===legacyTitle.trim().toLowerCase());
 if(!work)return {context:null,notice:"This artwork is no longer listed. Please tell us which work you are interested in."};
 if(saleSlug||legacyPromo){const {promos}=await readPromos();const promo=promos.find(p=>promoState(p)==="active"&&(saleSlug?p.slug===saleSlug:p.title===legacyPromo));const item=promo&&promoItems(promo,artworks).find(i=>i.work===work&&i.available);
  if(item)return {context:artworkEnquiry(work,promo,item),notice:""};
  return {context:artworkEnquiry(work),notice:"This promotional offer is no longer available. Please ask the artist about current availability and pricing."};
 }
 return {context:artworkEnquiry(work),notice:""};
}

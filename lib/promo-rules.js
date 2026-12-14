import {z} from "zod";
const text=max=>z.string().trim().max(max);
const price=z.number().finite().min(0).max(100000000).nullable().default(null);
const date=z.union([z.string().datetime(),z.literal("")]).default("");
export const promotionDefaults={announcementEnabled:true,homepageEnabled:true,popupEnabled:true,navHighlightEnabled:true,popupIntervalHours:12};
export function promotionSettings(p){return {...promotionDefaults,...Object.fromEntries(Object.keys(promotionDefaults).filter(k=>p[k]!==undefined).map(k=>[k,p[k]]))}}
export function popupDue(lastSeen,hours,now=Date.now()){const last=Number(lastSeen);return !Number.isFinite(last)||last<=0||now-last>=hours*3600000}
export const promoInput=z.object({
  announcementEnabled:z.boolean().default(true),homepageEnabled:z.boolean().default(true),popupEnabled:z.boolean().default(true),navHighlightEnabled:z.boolean().default(true),popupIntervalHours:z.union([z.literal(12),z.literal(24)]).default(12),
  title:text(80).min(2),navLabel:text(32).default(""),headline:text(180).default("Selected original artworks"),
  description:text(2500).default(""),about:text(8000).default(""),
  status:z.enum(["draft","active","ended"]).default("draft"),currency:z.enum(["USD","NGN","GBP","EUR"]).default("USD"),
  startsAt:date,endsAt:date,sortOrder:z.number().int().min(0).max(99999).default(0),
  shippingPolicy:z.enum(["on-enquiry","worldwide","complimentary-worldwide"]).default("on-enquiry"),
  certificateIncluded:z.boolean().default(false),originalWorks:z.boolean().default(true),
  shippingNote:text(1000).default(""),terms:text(2500).default("Availability and payment arrangements are confirmed directly with the artist."),
  heroArtworkId:text(200).default(""),
  items:z.array(z.object({artworkId:text(200).min(1),originalPrice:price,salePrice:price,available:z.boolean().default(true)})).max(300),
}).superRefine((v,ctx)=>{
  if(v.startsAt&&v.endsAt&&new Date(v.endsAt)<=new Date(v.startsAt))ctx.addIssue({code:"custom",message:"The end date must be after the start date."});
  if(new Set(v.items.map(i=>i.artworkId)).size!==v.items.length)ctx.addIssue({code:"custom",message:"An artwork can appear only once in a promo."});
  for(const i of v.items){if(i.originalPrice!==null&&i.salePrice!==null&&i.salePrice>i.originalPrice)ctx.addIssue({code:"custom",message:"A promo price cannot exceed its original price."})}
  if(v.status==="active"&&!v.items.length)ctx.addIssue({code:"custom",message:"Select at least one artwork before publishing."});
  if(v.heroArtworkId&&!v.items.some(i=>i.artworkId===v.heroArtworkId))ctx.addIssue({code:"custom",message:"Choose a hero artwork from this promo's selected artworks."});
});
export const blankPromo={title:"",navLabel:"",headline:"Selected original artworks",description:"",about:"",status:"draft",currency:"USD",startsAt:"",endsAt:"",sortOrder:0,shippingPolicy:"on-enquiry",certificateIncluded:false,originalWorks:true,shippingNote:"",terms:"Availability and payment arrangements are confirmed directly with the artist.",heroArtworkId:"",items:[]};
export function artworkKey(w){return w.slug||w.sourceKey||String(w._id)}
export function resolvePromoWork(key,works){return works.find(w=>artworkKey(w)===key||String(w._id)===key||w.sourceKey===key||`seed-${w.sourceKey||w.slug}`===key)}
export function eligiblePromoWork(w){return !!w&&w.published!==false&&!w.archived&&!w.deleted}
export function promoState(p,now=new Date()){
  if(p.status!=="active")return p.status;
  if(p.endsAt&&new Date(p.endsAt)<=now)return "ended";
  if(p.startsAt&&new Date(p.startsAt)>now)return "scheduled";
  return "active";
}
export function promoItems(p,works){return p.items.map(i=>({...i,work:resolvePromoWork(i.artworkId,works)})).filter(i=>eligiblePromoWork(i.work))}
export function discountPercent(i){return i.originalPrice>0&&i.salePrice!==null&&i.salePrice!==undefined&&i.salePrice<i.originalPrice?Math.round((1-i.salePrice/i.originalPrice)*100):0}
export function discountHeadline(items){const values=items.filter(i=>i.available).map(discountPercent);const max=Math.max(0,...values);return max?`${values.every(n=>n===max)?"":"Up to "}${max}% off`:""}
export function formatPromoPrice(value,currency="USD"){return new Intl.NumberFormat("en-US",{style:"currency",currency,maximumFractionDigits:value%1?2:0}).format(value)}
export function promoSlug(title){return title.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,90)||"promo-sale"}

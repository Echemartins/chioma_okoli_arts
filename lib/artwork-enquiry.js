import {formatPromoPrice} from "./promo-rules.js";
const clean=v=>String(v||"").trim().slice(0,300);
export function artworkEnquiry(work,promo=null,item=null){
 if(!work)return null;
 const slug=work.slug||String(work._id),title=clean(work.title);
 return {id:slug,title,image:work.imageUrl||work.image||"",year:clean(work.year),medium:clean(work.medium),dimensions:clean(work.dimensions),series:clean(work.series),url:"https://www.chiomaokoliart.com/selected-works/"+encodeURIComponent(slug),promo:promo?clean(promo.title):"",price:promo&&item?.available&&Number.isFinite(item.salePrice)?formatPromoPrice(item.salePrice,promo.currency):"",saleSlug:promo?.slug||""};
}
export function enquiryPath(context,whatsapp=false){const q=new URLSearchParams({artwork:context.id});if(context.saleSlug)q.set("sale",context.saleSlug);if(whatsapp)q.set("channel","whatsapp");return "/contact?"+q}
export function enquirySummary(c){if(!c)return "";return [["Artwork",c.title],["Year",c.year],["Medium",c.medium],["Dimensions",c.dimensions],["Series",c.series],["Sale",c.promo],["Listed sale price",c.price],["Artwork link",c.url]].filter(([,value])=>value).map(([label,value])=>`${label}: ${value}`).join("\n")}
export function enquiryMessage({context,name="",email="",subject="Artwork acquisition",message=""}){return [enquirySummary(context),`Enquiry: ${subject}`,name.trim()?`Name: ${name.trim()}`:"",email.trim()?`Email: ${email.trim()}`:"",message.trim()].filter(Boolean).join("\n\n")}
export function whatsappEnquiryUrl(phone,message){const digits=String(phone||"").replace(/\D/g,"");return /^[1-9]\d{7,14}$/.test(digits)?`https://wa.me/${digits}?text=${encodeURIComponent(message)}`:null}
export function initialEnquiryMessage(context){return context?`Hello Chioma, I’m interested in “${context.title}”. Please confirm availability and the next steps to purchase.`:""}

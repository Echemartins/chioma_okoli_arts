import test from "node:test";
import assert from "node:assert/strict";
import {artworkEnquiry,enquiryPath,enquirySummary,enquiryMessage,whatsappEnquiryUrl,initialEnquiryMessage} from "../lib/artwork-enquiry.js";
const work={_id:"legacy-id",slug:"the-choir",title:" The choir ",year:2023,medium:"Watercolour",dimensions:"2 × 3 ft",imageUrl:"https://res.cloudinary.com/example.jpg",price:999,description:"Not an enquiry field"};
test("artwork context carries accurate public metadata and only explicit campaign prices",()=>{
 const normal=artworkEnquiry(work);assert.equal(normal.title,"The choir");assert.equal(normal.price,"");assert.equal(normal.url,"https://www.chiomaokoliart.com/selected-works/the-choir");assert.ok(!enquirySummary(normal).includes("999"));
 const promo={title:"End of Year Sale",slug:"end-of-year-sale",currency:"USD"};
 const sale=artworkEnquiry(work,promo,{available:true,salePrice:280});assert.equal(sale.price,"$280");assert.match(enquirySummary(sale),/Sale: End of Year Sale/);assert.match(enquirySummary(sale),/Dimensions: 2 × 3 ft/);
 assert.equal(artworkEnquiry(work,promo,{available:false,salePrice:280}).price,"");
 assert.equal(artworkEnquiry(work,promo,{available:true,salePrice:null}).price,"");
 assert.equal(artworkEnquiry(null),null);
});
test("both enquiry channels preserve artwork and campaign identity without query-string prices",()=>{
 const context=artworkEnquiry(work,{slug:"holiday",title:"Holiday",currency:"USD"},{available:true,salePrice:280});
 const query=new URL(enquiryPath(context),"https://example.com").searchParams;assert.equal(query.get("artwork"),"the-choir");assert.equal(query.get("sale"),"holiday");assert.equal(query.get("price"),null);assert.equal(new URL(enquiryPath(context,true),"https://example.com").searchParams.get("channel"),"whatsapp");
});
test("WhatsApp encodes the reviewed message and uses the confirmed phone without sending",()=>{
 const context=artworkEnquiry(work),message=enquiryMessage({context,name:"Ada",email:"ada@example.com",message:initialEnquiryMessage(context)});
 const url=new URL(whatsappEnquiryUrl("+2348165685370",message));assert.equal(url.pathname,"/2348165685370");assert.equal(url.searchParams.get("text"),message);assert.match(message,/Artwork: The choir/);assert.match(message,/Email: ada@example.com/);assert.match(message,/Please confirm availability/);
 assert.equal(whatsappEnquiryUrl("invalid",message),null);assert.equal(initialEnquiryMessage(null),"");assert.ok(!enquiryMessage({message:"General question"}).includes("Artwork:"));
});

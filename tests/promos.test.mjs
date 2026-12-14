import test from "node:test";
import assert from "node:assert/strict";
import {promoInput,blankPromo,promoState,promoItems,discountPercent,discountHeadline,formatPromoPrice,artworkKey,resolvePromoWork,promoSlug} from "../lib/promo-rules.js";
import {initialEndOfYearSale} from "../lib/promo-initial.js";
import PromoSale from "../models/PromoSale.js";
import {promotionSettings,popupDue} from "../lib/promo-rules.js";

test("existing campaigns receive spotlight defaults and admin can disable every placement",()=>{
  assert.deepEqual(promotionSettings({}),{announcementEnabled:true,homepageEnabled:true,popupEnabled:true,navHighlightEnabled:true,popupIntervalHours:12});
  const settings={announcementEnabled:false,homepageEnabled:false,popupEnabled:false,navHighlightEnabled:false,popupIntervalHours:24};
  assert.deepEqual(promotionSettings(settings),settings);
  const input=promoInput.parse({...structuredClone(blankPromo),title:"Daily sale",items:[],...settings});
  const record=new PromoSale({...input,slug:"daily-sale"});
  for(const [key,value] of Object.entries(settings))assert.equal(record[key],value);
  assert.equal(promoInput.safeParse({...input,popupIntervalHours:1}).success,false);
});

test("popup frequency respects exact 12-hour and daily boundaries",()=>{
  const last=Date.parse("2026-12-14T00:00:00Z");
  assert.equal(popupDue(null,12,last),true);
  assert.equal(popupDue("invalid",12,last),true);
  for(const hours of [12,24]){
    assert.equal(popupDue(String(last),hours,last+hours*3600000-1),false);
    assert.equal(popupDue(String(last),hours,last+hours*3600000),true);
    assert.equal(popupDue(last+3600000,hours,last),false);
  }
});
const item={artworkId:"work-one",originalPrice:2700,salePrice:1350,available:true};
const promo=()=>({...structuredClone(blankPromo),title:"End of Year Sale",status:"active",items:[{...item}]});
test("campaigns can be drafted, scheduled, active and ended with precise boundaries",()=>{
  const now=new Date("2026-12-14T12:00:00Z"),p=promo();
  assert.equal(promoState(p,now),"active");
  assert.equal(promoState({...p,status:"ended"},now),"ended");
  assert.equal(promoState({...p,status:"draft"},now),"draft");
  assert.equal(promoState({...p,startsAt:"2026-12-15T00:00:00Z"},now),"scheduled");
  assert.equal(promoState({...p,startsAt:now.toISOString()},now),"active");
  assert.equal(promoState({...p,endsAt:now.toISOString()},now),"ended");
});
test("public discounts derive from actual item prices, including mixed discounts",()=>{
  assert.equal(discountPercent(item),50);
  assert.equal(discountPercent({originalPrice:400,salePrice:280}),30);
  assert.equal(discountHeadline([item,{...item,originalPrice:400,salePrice:280}]),"Up to 50% off");
  assert.equal(discountHeadline([item]),"50% off");
  assert.equal(discountPercent({originalPrice:0,salePrice:0}),0);
  assert.equal(discountHeadline([{...item,available:false}]),"");
  assert.equal(formatPromoPrice(1350,"USD"),"$1,350");
});
test("malformed prices, duplicate selections, invalid dates and missing hero selections are rejected",()=>{
  for(const mutate of [p=>p.items[0].salePrice=2701,p=>p.items[0].salePrice=-1,p=>p.items.push({...item}),p=>p.items=[],p=>p.heroArtworkId="missing",p=>{p.startsAt="2026-12-20T00:00:00Z";p.endsAt="2026-12-14T00:00:00Z"},p=>p.currency="BAD"]){const p=promo();mutate(p);assert.equal(promoInput.safeParse(p).success,false)}
  const draft={...promo(),status:"draft",items:[]};assert.equal(promoInput.safeParse(draft).success,true);
  assert.equal(promoInput.safeParse(null).success,false);
});
test("sale selections follow live artwork data and exclude hidden or removed works",()=>{
  const works=[{_id:"db-one",slug:"work-one",title:"Renamed work",published:true},{_id:"two",slug:"two",published:false},{_id:"three",slug:"three",published:true,archived:true},{_id:"four",slug:"four",published:true,deleted:true}];
  const p=promo();p.items.push(...["two","three","four","missing"].map(artworkId=>({...item,artworkId})));
  const publicItems=promoItems(p,works);assert.equal(publicItems.length,1);assert.equal(publicItems[0].work.title,"Renamed work");
  assert.equal(resolvePromoWork("db-one",works),works[0]);assert.equal(resolvePromoWork("seed-work-one",works),works[0]);assert.equal(artworkKey(works[0]),"work-one");
});
test("first campaign matches verified record IDs and the screenshot prices without inventing metadata",()=>{
  const works=[{_id:"68748cc33662d01182313a7d",slug:"waiting-id",title:"The waiting ",price:1000,published:true},{_id:"68748d7959459aee176330d3",slug:"the-choir",title:"The choir",price:550,published:true},{_id:"6874880b142ab03903843eda",slug:"4th-generation",title:"4th generation ",price:2700,published:true}];
  const {data,referenceUpdates}=initialEndOfYearSale(works);
  assert.deepEqual(data.items.map(i=>i.salePrice),[1350,280,1350]);assert.deepEqual(referenceUpdates.map(i=>i.price),[2700,400,2700]);
  assert.equal(data.heroArtworkId,"waiting-id");assert.equal(data.status,"active");assert.equal(data.about.includes("sister"),false);
  assert.equal(works[0].price,1000);
  assert.throws(()=>initialEndOfYearSale([]));
});
test("campaign storage retains independent promo prices and a stable URL when renamed",async()=>{
  const record=new PromoSale({...promo(),slug:"end-of-year-sale"});await record.validate();record.title="New Year Sale";await record.validate();
  assert.equal(record.slug,"end-of-year-sale");assert.equal(record.items[0].salePrice,1350);record.status="ended";await record.validate();assert.equal(promoState(record),"ended");
  assert.equal(promoSlug("Summer & Studio Sale!"),"summer-studio-sale");
});

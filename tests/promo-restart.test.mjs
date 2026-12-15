import test from "node:test";
import assert from "node:assert/strict";
import {restartPromoData} from "../lib/promo-restart.js";
import {blankPromo,promoState} from "../lib/promo-rules.js";
const now=new Date("2026-12-15T12:00:00Z"),works=[{_id:"db-one",slug:"the-choir",published:true}];
const sale=()=>({...structuredClone(blankPromo),title:"End of Year Sale",status:"ended",slug:"end-of-year-sale",startsAt:"2026-12-01T00:00:00Z",endsAt:"2026-12-31T23:00:00Z",popupEnabled:false,items:[{artworkId:"the-choir",originalPrice:400,salePrice:280,available:true}],heroArtworkId:"the-choir"});
test("restarting a manually ended sale preserves prices, artworks, settings and future end date",()=>{const p=sale(),data=restartPromoData(p,works,now);assert.equal(promoState(data,now),"active");assert.deepEqual(data.items,p.items);assert.equal(data.heroArtworkId,p.heroArtworkId);assert.equal(data.popupEnabled,false);assert.equal(new Date(data.startsAt).getTime(),new Date(p.startsAt).getTime());assert.equal(new Date(data.endsAt).getTime(),new Date(p.endsAt).getTime());assert.equal(p.status,"ended")});
test("expired and future schedules cannot prevent an immediate restart",()=>{
 const p=sale();for(const status of ["ended","active"]){const data=restartPromoData({...p,status,endsAt:"2026-12-10T00:00:00Z"},works,now);assert.equal(data.endsAt,"");assert.equal(promoState(data,now),"active")}
 const data=restartPromoData({...p,startsAt:"2026-12-20T00:00:00Z"},works,now);assert.equal(data.startsAt,"");assert.equal(promoState(data,now),"active");
});
test("restart validates content and cannot accidentally publish drafts or empty selections",()=>{
 assert.throws(()=>restartPromoData({...sale(),status:"draft"},works,now));assert.throws(()=>restartPromoData({...sale(),status:"active"},works,now));
 assert.throws(()=>restartPromoData({...sale(),items:[],heroArtworkId:""},works,now));assert.throws(()=>restartPromoData(sale(),[],now));assert.throws(()=>restartPromoData(sale(),[{...works[0],published:false}],now));assert.throws(()=>restartPromoData(sale(),[{...works[0],deleted:true}],now));
});

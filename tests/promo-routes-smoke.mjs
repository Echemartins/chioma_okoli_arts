import assert from "node:assert/strict";
import {createRequire} from "node:module";
import jwt from "jsonwebtoken";
const require=createRequire(import.meta.url);require("@next/env").loadEnvConfig(process.cwd());
const origin="http://127.0.0.1:3110";
const token=jwt.sign({userId:"promo-read-only-smoke",email:process.env.CONTENT_EDITOR_EMAILS.split(",")[0].trim()},process.env.JWT_SECRET,{expiresIn:"5m"});
const headers={cookie:"chioma_session="+token};
let r=await fetch(origin+"/api/promos");assert.equal(r.status,200);const nav=await r.json();assert.ok(nav.promos.some(p=>p.slug==="end-of-year-sale"&&p.title==="End of Year Sale"));assert.ok(nav.promos.every(p=>Object.keys(p).every(k=>["title","navLabel","slug","navHighlightEnabled"].includes(k))));
const spotlight=nav.highlights.find(p=>p.slug==="end-of-year-sale");assert.ok(spotlight);assert.equal(spotlight.popupIntervalHours,12);assert.equal(spotlight.popupEnabled,true);assert.equal(spotlight.announcementEnabled,true);assert.equal(spotlight.homepageEnabled,true);assert.equal(spotlight.artworks.length,3);assert.equal(spotlight.discount,"Up to 50% off");
r=await fetch(origin+"/api/admin/promos");assert.equal(r.status,401);
r=await fetch(origin+"/admin/promos",{redirect:"manual"});assert.equal(r.status,307);assert.match(r.headers.get("location"),/login/);
r=await fetch(origin+"/api/admin/promos",{headers});assert.equal(r.status,200);const {promos}=await r.json(),sale=promos.find(p=>p.slug==="end-of-year-sale");assert.ok(sale);assert.equal(sale.status,"active");assert.equal(sale.items.length,3);assert.deepEqual(sale.items.map(i=>i.salePrice),[1350,280,1350]);
r=await fetch(origin+"/api/admin/artworks?limit=200",{headers});assert.equal(r.status,200);const {artworks}=await r.json();for(const [title,price] of [["the waiting",2700],["the choir",400],["4th generation",2700]])assert.equal(artworks.find(w=>w.title.trim().toLowerCase()===title).price,price);
r=await fetch(origin+"/promos/end-of-year-sale");assert.equal(r.status,200);const html=(await r.text()).replace(/<!--.*?-->/gs,"");for(const text of ["Up to 50% off","$1,350","$280","30% off","50% off","Complimentary worldwide shipping","promo-work-grid"])assert.ok(html.includes(text),"Missing "+text);assert.ok(html.includes("e5dai0kfr0cxjexe8muk"));assert.ok(html.includes("r49far8rimtwoyk2pdk4"));assert.ok(html.includes("eppbhojltqa3duoeyfpk"));assert.ok(!html.includes("sister"));
r=await fetch(origin+"/admin/promos",{headers});assert.equal(r.status,200);assert.match(await r.text(),/Create promo sale/);
for(const [method,path,body] of [["POST","/api/admin/promos",{title:"Invalid promo",status:"active",items:[]}],["PUT",`/api/admin/promos/${sale._id}`,{title:"Invalid promo",status:"active",items:[]}],["PATCH",`/api/admin/promos/${sale._id}`,{status:"invalid"}]]){
  r=await fetch(origin+path,{method,headers:{...headers,"Content-Type":"application/json"},body:JSON.stringify(body)});assert.equal(r.status,400);
}
r=await fetch(origin+"/studio-sale",{redirect:"manual"});assert.equal(r.status,307);assert.match(r.headers.get("location"),/\/promos\/end-of-year-sale/);
console.log("Active promo navigation, screenshot prices and image matches, public page, admin access, validation and legacy redirect passed. No writes performed.");

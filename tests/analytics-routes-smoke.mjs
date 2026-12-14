import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {randomUUID} from "node:crypto";
import mongoose from "mongoose";
import jwt from "jsonwebtoken";
const require=createRequire(import.meta.url);require("@next/env").loadEnvConfig(process.cwd());
const origin="http://127.0.0.1:3110",probe="analytics-qa-"+randomUUID(),headers={cookie:"chioma_session="+jwt.sign({userId:"analytics-qa",email:process.env.CONTENT_EDITOR_EMAILS.split(",")[0].trim()},process.env.JWT_SECRET,{expiresIn:"10m"})};
async function get(path,h=headers){const r=await fetch(origin+path,{headers:h});const data=await r.json();assert.equal(r.status,200,data.error);return data}
const post=(body,cookie="")=>fetch(origin+"/api/visits",{method:"POST",headers:{"Content-Type":"application/json","user-agent":"AnalyticsQA-bot",origin,...(cookie?{cookie}:{}),"x-vercel-ip-country":"NG","x-vercel-ip-city":"Port%20Harcourt"},body:JSON.stringify(body)});
try{
 for(const path of ["/api/analytics","/api/visitors"]){const r=await fetch(origin+path);assert.equal(r.status,401)}
 const history=await get("/api/analytics?range=all");assert.ok(history.summary.pageviews>0);assert.ok(history.history.legacyCount>=147);assert.equal(history.range.timezone,"Africa/Lagos");assert.ok(history.geo.every(g=>typeof g.country==="string"));
 const legacy=await get("/api/visitors?source=legacy");assert.ok(legacy.pagination.total>=147);assert.ok(legacy.records.every(r=>r.artworkTitle&&r.country));
 const current=await get("/api/visitors");assert.ok(current.pagination.total>0);assert.ok(current.records.some(r=>r.artworkTitle));
 const bad=await fetch(origin+"/api/analytics?start=2026-12-15&end=2026-12-14",{headers});assert.equal(bad.status,400);
 const event={event:"pageview",eventId:probe,path:"/selected-works/the-choir?email=do-not-store@example.com",occurredAt:new Date().toISOString(),referrer:"https://example.org/source?secret=drop"};
 let r=await post(event);assert.equal(r.status,200);const cookies=r.headers.get("set-cookie");assert.ok(cookies?.includes("sid="));const sid=cookies.match(/sid=([^;]+)/)[1];
 r=await post(event,"sid="+sid);assert.equal(r.status,200);assert.equal((await r.json()).duplicate,true);
 await mongoose.connect(process.env.MONGODB_URI,{serverSelectionTimeoutMS:15000});const visits=mongoose.connection.db.collection("visits");const rows=await visits.find({eventId:probe}).toArray();assert.equal(rows.length,1);const row=rows[0];assert.equal(row.sid,sid);assert.equal(row.path,"/selected-works/the-choir");assert.equal(row.referrer,"https://example.org");assert.equal(row.country,"Nigeria");assert.equal(row.city,"Port Harcourt");assert.equal(row.geoSource,"platform");assert.equal(row.isBot,true);
 const report=await get("/api/analytics?range=all&includeBots=1");assert.ok(report.recentVisits.some(v=>v._id===String(row._id)&&v.city==="Port Harcourt"));assert.ok(!Object.hasOwn(report.recentVisits.find(v=>v._id===String(row._id)),"ip"));
 const filtered=await get("/api/analytics?range=all");assert.ok(!filtered.recentVisits.some(v=>v._id===String(row._id)));
 r=await post({...event,eventId:probe+"-private",path:"/admin/analytics"});assert.equal((await r.json()).ignored,true);assert.equal(await visits.countDocuments({eventId:probe+"-private"}),0);
 const earlier=await get("/api/analytics?range=all&page=2");assert.equal(earlier.pagination.page,2);assert.ok(earlier.recentVisits.length>0);
 console.log("Analytics history, old/current artwork reports, authentication, WAT date validation, event persistence, duplicate retry protection, decoded locations, referrer/path sanitization, bot filtering and history pagination passed.");
}finally{
 if(mongoose.connection.readyState!==1)await mongoose.connect(process.env.MONGODB_URI,{serverSelectionTimeoutMS:15000});
 const result=await mongoose.connection.db.collection("visits").deleteMany({eventId:{$in:[probe,probe+"-private"]}});console.log("Removed only this test's analytics probe records:",result.deletedCount);await mongoose.disconnect();
}

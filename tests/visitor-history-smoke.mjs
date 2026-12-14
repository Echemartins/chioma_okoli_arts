import assert from "node:assert/strict";
import {createRequire} from "node:module";
import jwt from "jsonwebtoken";
const require=createRequire(import.meta.url);require("@next/env").loadEnvConfig(process.cwd());
const base="http://127.0.0.1:3110",headers={cookie:"chioma_session="+jwt.sign({userId:"history-read-only-qa",email:process.env.CONTENT_EDITOR_EMAILS.split(",")[0].trim()},process.env.JWT_SECRET,{expiresIn:"10m"})};
async function get(path){const r=await fetch(base+path,{headers});assert.equal(r.status,200);return r.json()}
async function combined(extra=""){
 const [all,current,legacy]=await Promise.all([get("/api/visitors?"+extra),get("/api/visitors?source=current&"+extra),get("/api/visitors?source=legacy&"+extra)]);
 assert.equal(all.source,"all");assert.equal(all.pagination.total,current.pagination.total+legacy.pagination.total);assert.equal(new Set(all.records.map(r=>r._id)).size,all.records.length);return all;
}
const all=await combined();assert.ok(all.pagination.total>=147);
const day=await combined("start=2025-09-13&end=2025-09-13");assert.ok(day.pagination.total>0);assert.ok(day.records.every(r=>new Date(r.createdAt)>=new Date("2025-09-12T23:00:00Z")&&new Date(r.createdAt)<new Date("2025-09-13T23:00:00Z")));
const choir=await combined("artworkId=the-choir");assert.ok(choir.pagination.total>0);assert.ok(choir.records.every(r=>r.artworkTitle.trim().toLowerCase()==="the choir"));
const until=await get("/api/visitors?end=2025-09-13");assert.ok(until.pagination.total>0);assert.ok(until.records.every(r=>new Date(r.createdAt)<new Date("2025-09-13T23:00:00Z")));
const next=await get("/api/visitors?page=2");assert.equal(next.pagination.page,2);assert.ok(!next.records.some(r=>all.records.some(a=>a._id===r._id)));
const analytics=await get("/api/analytics?start=2025-09-13&end=2025-09-13");assert.ok(analytics.recentVisits.every(r=>new Date(r.createdAt)>=new Date("2025-09-12T23:00:00Z")&&new Date(r.createdAt)<new Date("2025-09-13T23:00:00Z")));
for(const path of ["/admin/visitors","/admin/analytics"]){const r=await fetch(base+path,{headers});assert.equal(r.status,200);const html=await r.text();assert.ok(!html.includes("Older artwork archive"));assert.match(html,/>From</);assert.match(html,/>To</)}
console.log("Unified artwork history, combined record totals, title/ID alias filtering, inclusive WAT dates, end-only filtering, pagination, page-visit date filtering and visible date controls passed. Read-only checks; no records changed.");

import assert from "node:assert/strict";
import {createRequire} from "node:module";
import jwt from "jsonwebtoken";
const require=createRequire(import.meta.url);require("@next/env").loadEnvConfig(process.cwd());
const base="http://127.0.0.1:3110",headers={cookie:"chioma_session="+jwt.sign({userId:"acquisition-read-only-qa",email:process.env.CONTENT_EDITOR_EMAILS.split(",")[0].trim()},process.env.JWT_SECRET,{expiresIn:"10m"})};
async function get(query=""){const r=await fetch(base+"/api/requests?"+query,{headers});assert.equal(r.status,200);const data=await r.json();assert.ok(Array.isArray(data));return data}
const denied=await fetch(base+"/api/requests");assert.equal(denied.status,401);
const all=await get();
for(const status of ["pending","settled","declined"]){const rows=await get("status="+status);assert.ok(rows.every(r=>r.status===status));assert.deepEqual(rows.map(r=>r._id).sort(),all.filter(r=>r.status===status).map(r=>r._id).sort())}
const sample=all.find(r=>r.createdAt);if(sample){const day=new Date(new Date(sample.createdAt).getTime()+3600000).toISOString().slice(0,10),start=new Date(day+"T00:00:00+01:00"),end=new Date(start.getTime()+86400000);const rows=await get("start="+day+"&end="+day+"&status="+sample.status);assert.ok(rows.length);assert.ok(rows.every(r=>new Date(r.createdAt)>=start&&new Date(r.createdAt)<end&&r.status===sample.status));assert.deepEqual(rows.map(r=>r._id).sort(),all.filter(r=>new Date(r.createdAt)>=start&&new Date(r.createdAt)<end&&r.status===sample.status).map(r=>r._id).sort())}
for(const query of ["status=invalid","start=bad","start=2026-12-15&end=2026-12-14"]){const r=await fetch(base+"/api/requests?"+query,{headers});assert.equal(r.status,400)}
const invalid=await fetch(base+"/api/requests/000000000000000000000000",{method:"PATCH",headers:{...headers,"Content-Type":"application/json"},body:JSON.stringify({status:"invalid"})});assert.equal(invalid.status,400);
const page=await fetch(base+"/admin/requests",{headers});assert.equal(page.status,200);const html=await page.text();for(const text of ["Acquisition enquiries",">From<",">To<","All statuses","Pending","Settled","Declined"])assert.ok(html.includes(text));
console.log("Acquisition enquiry authentication, all/status/date filters, combined filter results, invalid input rejection and visible controls passed. Read-only checks; no enquiry statuses changed or messages sent.");

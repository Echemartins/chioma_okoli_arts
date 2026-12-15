import assert from "node:assert/strict";
import {createRequire} from "node:module";
import jwt from "jsonwebtoken";
const require=createRequire(import.meta.url);require("@next/env").loadEnvConfig(process.cwd());
const base="http://127.0.0.1:3110",headers={cookie:"chioma_session="+jwt.sign({userId:"promo-restart-read-only-qa",email:process.env.CONTENT_EDITOR_EMAILS.split(",")[0].trim()},process.env.JWT_SECRET,{expiresIn:"10m"})};
const endpoint=base+"/api/admin/promos/000000000000000000000000";
let r=await fetch(endpoint,{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify({action:"restart"})});assert.equal(r.status,401);
for(const [body,status] of [[{action:"restart"},404],[{action:"restart",status:"ended"},400],[{action:"unknown"},400],[{status:"active"},400]]){
 r=await fetch(endpoint,{method:"PATCH",headers:{...headers,"Content-Type":"application/json"},body:JSON.stringify(body)});assert.equal(r.status,status);
}
async function snapshot(){const r=await fetch(base+"/api/admin/promos",{headers});assert.equal(r.status,200);return (await r.json()).promos}
const before=await snapshot();r=await fetch(base+"/admin/promos",{headers});assert.equal(r.status,200);
// List content loads in the browser; validate the page remains editor-accessible.
assert.match(await r.text(),/Promo sales/);
const after=await snapshot();assert.deepEqual(after,before);
console.log("Restart action authentication, missing campaign handling, invalid/ambiguous action rejection and admin page checks passed. Saved campaigns remain unchanged; no sale was restarted.");

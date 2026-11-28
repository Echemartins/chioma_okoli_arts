import assert from "node:assert/strict";
import fs from "node:fs";
import {createRequire} from "node:module";
import jwt from "jsonwebtoken";
import {PDFDocument} from "pdf-lib";
import {initialCVContent} from "../lib/cv-seed.js";
const require=createRequire(import.meta.url);
require("@next/env").loadEnvConfig(process.cwd());
const origin=process.env.CV_TEST_ORIGIN||"http://127.0.0.1:3110";
assert.ok(["127.0.0.1","localhost"].includes(new URL(origin).hostname));
const editor=process.env.CONTENT_EDITOR_EMAILS?.split(",")[0]?.trim();
assert.ok(editor&&process.env.JWT_SECRET,"Test needs the existing local admin configuration");
const cookie="chioma_session="+jwt.sign({userId:"cv-smoke-test",email:editor},process.env.JWT_SECRET,{expiresIn:"2m"});
let response=await fetch(origin+"/admin/cv",{redirect:"manual"});
assert.equal(response.status,307);
assert.equal(new URL(response.headers.get("location"),origin).pathname,"/login");
for(const method of ["GET","POST"]){response=await fetch(origin+"/api/admin/cv",{method,redirect:"manual"});assert.equal(response.status,401)}
response=await fetch(origin+"/admin/cv",{headers:{cookie}});
assert.equal(response.status,200);
assert.match(await response.text(),/Upload and publish CV/);
const data=new FormData();data.append("cv",new File(["not a PDF"],"invalid.pdf",{type:"application/pdf"}));
response=await fetch(origin+"/api/admin/cv",{method:"POST",headers:{cookie},body:data});
assert.equal(response.status,400);
assert.match((await response.json()).error,/valid PDF/);
for(const [path,method] of [["/api/admin/cv/editor","GET"],["/api/admin/cv/editor","PUT"],["/api/admin/cv/editor","POST"],["/api/admin/cv/preview","POST"]]){
  response=await fetch(origin+path,{method,redirect:"manual"});assert.equal(response.status,401);
}
for(const [path,method] of [["/api/admin/cv/editor","PUT"],["/api/admin/cv/editor","POST"],["/api/admin/cv/preview","POST"]]){
  response=await fetch(origin+path,{method,headers:{cookie,"Content-Type":"application/json"},body:JSON.stringify({content:{...initialCVContent(),name:""}})});assert.equal(response.status,400);
}
response=await fetch(origin+"/api/admin/cv/preview",{method:"POST",headers:{cookie,"Content-Type":"application/json"},body:JSON.stringify({content:{...initialCVContent(),name:"Private preview test"}})});
assert.equal(response.status,200);assert.match(response.headers.get("content-type"),/application\/pdf/);
assert.match(response.headers.get("cache-control"),/private, no-store/);
const preview=await PDFDocument.load(await response.arrayBuffer());assert.equal(preview.getAuthor(),"Private preview test");assert.ok(preview.getPageCount()>1);
response=await fetch(origin+"/cv");assert.equal(response.status,200);
const html=await response.text();assert.match(html,/cv-document-preview/);assert.match(html,/\/api\/cv\?download=1/);
response=await fetch(origin+"/api/cv");assert.equal(response.status,200);
assert.match(response.headers.get("content-type"),/application\/pdf/);
assert.ok(Buffer.from(await response.arrayBuffer()).equals(fs.readFileSync("public/documents/chioma-favour-okoli-cv.pdf")));
console.log("Public CV fallback, private PDF preview, admin access and editor/upload validation passed. No database writes performed.");

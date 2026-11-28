import test from "node:test";
import assert from "node:assert/strict";
import {PDFDocument} from "pdf-lib";
import {initialCVContent} from "../lib/cv-seed.js";
import {parseCVContent} from "../lib/cv-content.js";
import {generateCVPDF,CVPDFError} from "../lib/cv-pdf.js";
import {validateCV,cvMetadata,cvChecksum} from "../lib/cv-file.js";
import ArtistCV from "../models/ArtistCV.js";
import CVEditor from "../models/CVEditor.js";
test("the supplied CV starting draft is valid and each request gets an independent copy",()=>{
  const a=initialCVContent(),b=initialCVContent();
  assert.equal(parseCVContent(a).success,true);
  a.sections[0].entries[0].title="Changed";
  assert.notEqual(a.sections[0].entries[0].title,b.sections[0].entries[0].title);
  assert.ok(b.sections.find(s=>s.heading==="Education"));
  assert.ok(b.sections.find(s=>s.heading==="Art exhibitions"));
});
test("online CV rejects unsafe website links, control characters and incomplete entries",()=>{
  for(const mutate of [v=>v.website="javascript:alert(1)",v=>v.website="https://user:password@example.com",v=>v.name="",v=>v.profile="bad\u0000text",v=>v.sections[0].entries[0].title="",v=>v.sections[0].heading="",v=>v.sections[0].entries=[],v=>v.sections=Array(31).fill(v.sections[0])]){const v=initialCVContent();mutate(v);assert.equal(parseCVContent(v).success,false)}
  const v=initialCVContent();v.sections[0].entries[0].details="x".repeat(6001);assert.equal(parseCVContent(v).success,false);
});
test("generated CV is a complete multi-page PDF with retained document metadata",async()=>{
  const content=initialCVContent();
  const bytes=await generateCVPDF(content);
  assert.equal(validateCV(bytes),null);
  const pdf=await PDFDocument.load(bytes);
  assert.ok(pdf.getPageCount()>=2);
  assert.equal(pdf.getAuthor(),content.name);
  assert.match(pdf.getTitle(),/Curriculum Vitae/);
});
test("long words, multiline details and supported Igbo characters generate without clipping errors",async()=>{
  const content=initialCVContent();content.name="Ọdịnala — Chioma";
  content.sections=[{heading:"Research",entries:[{date:"2026",title:"Long entry",details:("x".repeat(240)+"\n").repeat(12)}]}];
  const bytes=await generateCVPDF(content);assert.equal(validateCV(bytes),null);
});
test("unsupported emoji fail clearly rather than producing a corrupt PDF",async()=>{
  const content=initialCVContent();content.profile="Art 😀";
  await assert.rejects(generateCVPDF(content),e=>e instanceof CVPDFError&&/cannot display/.test(e.message));
});
test("draft and published records retain content separately, with public PDF and content in one record",async()=>{
  const content=initialCVContent(),bytes=await generateCVPDF(content);
  const draft=new CVEditor({content});await draft.validate();
  const published=new ArtistCV({origin:"editor",content,bytes,filename:"CV.pdf",size:bytes.length,checksum:cvChecksum(bytes)});await published.validate();
  assert.equal(cvMetadata(published).source,"editor");
  assert.equal(published.content.name,content.name);
  draft.content={...content,name:"Unpublished revision"};
  assert.equal(published.content.name,content.name);
  assert.equal(Buffer.from(published.bytes).equals(bytes),true);
});

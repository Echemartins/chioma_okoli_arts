import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import {MAX_CV_BYTES,validateCV,cvChecksum,cvMetadata} from "../lib/cv-file.js";
import ArtistCV from "../models/ArtistCV.js";
const supplied=fs.readFileSync(new URL("../public/documents/chioma-favour-okoli-cv.pdf",import.meta.url));
test("the supplied replacement is a supported PDF with a stable checksum",()=>{
  assert.equal(validateCV(supplied),null);
  assert.match(cvChecksum(supplied),/^[a-f0-9]{64}$/);
  assert.equal(cvChecksum(Buffer.from(supplied)),cvChecksum(supplied));
  const altered=Buffer.from(supplied);altered[20]^=1;
  assert.notEqual(cvChecksum(altered),cvChecksum(supplied));
});
test("empty, oversized, non-PDF and truncated uploads are rejected",()=>{
  for(const bytes of [null,Buffer.alloc(0),Buffer.alloc(MAX_CV_BYTES+1),Buffer.from("<html>not a PDF</html>"),Buffer.from("%PDF-1.7\ntruncated")])assert.ok(validateCV(bytes));
});
test("CV metadata never exposes the stored PDF bytes",()=>{
  const metadata=cvMetadata({filename:"Updated CV.pdf",size:100,updatedAt:new Date(),bytes:supplied,checksum:"private-internal-hash"});
  assert.equal(metadata.source,"uploaded");
  assert.equal(metadata.filename,"Updated CV.pdf");
  assert.equal(metadata.bytes,undefined);
  assert.equal(metadata.checksum,undefined);
  assert.equal(cvMetadata(null).source,"included");
});
test("CV storage retains the exact bytes and requires a complete document",async()=>{
  const record=new ArtistCV({_id:"current",filename:"Updated CV.pdf",bytes:supplied,size:supplied.length,checksum:cvChecksum(supplied)});
  await record.validate();
  assert.equal(Buffer.from(record.bytes).equals(supplied),true);
  assert.ok(new ArtistCV({_id:"current"}).validateSync());
});

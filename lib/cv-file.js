import {createHash} from "node:crypto";
export const MAX_CV_BYTES=4*1024*1024;
export const DEFAULT_CV_URL="/documents/chioma-favour-okoli-cv.pdf?v=20261127";
export const CV_DOWNLOAD_NAME="Chioma-Favour-Okoli-CV.pdf";
export function validateCV(bytes){
  if(!Buffer.isBuffer(bytes)||!bytes.length)return "Choose a PDF file.";
  if(bytes.length>MAX_CV_BYTES)return "The CV must be no larger than 4 MB.";
  if(bytes.toString("ascii",0,5)!=="%PDF-"||!bytes.subarray(-2048).includes(Buffer.from("%%EOF")))return "Choose a valid PDF file.";
  return null;
}
export function cvChecksum(bytes){return createHash("sha256").update(bytes).digest("hex")}
export function cvMetadata(record){return record?{filename:record.filename,size:record.size,updatedAt:record.updatedAt,source:record.origin==="editor"?"editor":"uploaded"}:{filename:CV_DOWNLOAD_NAME,size:null,updatedAt:null,source:"included"}}

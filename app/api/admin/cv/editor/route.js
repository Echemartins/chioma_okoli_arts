import {NextResponse} from "next/server";
import dbConnect from "@/lib/mongodb";
import {isContentEditor} from "@/lib/content-editor";
import ArtistCV from "@/models/ArtistCV";
import CVEditor from "@/models/CVEditor";
import {initialCVContent} from "@/lib/cv-seed";
import {parseCVContent} from "@/lib/cv-content";
import {generateCVPDF,CVPDFError} from "@/lib/cv-pdf";
import {CV_DOWNLOAD_NAME,MAX_CV_BYTES,cvChecksum,cvMetadata} from "@/lib/cv-file";
export const runtime="nodejs";
export const maxDuration=60;
export const dynamic="force-dynamic";
const json=(body,status=200)=>NextResponse.json(body,{status,headers:{"Cache-Control":"no-store"}});
export async function GET(req){
  if(!isContentEditor(req))return json({error:"Authorised editor access required"},403);
  try{await dbConnect();const draft=await CVEditor.findById("draft").lean();return json({content:draft?.content||initialCVContent(),updatedAt:draft?.updatedAt||null,seed:!draft})}
  catch{return json({error:"Could not load the CV draft. Please retry."},503)}
}
async function save(req,publish){
  if(!isContentEditor(req))return json({error:"Authorised editor access required"},403);
  if(Number(req.headers.get("content-length")||0)>700000)return json({error:"The CV is too long."},413);
  let body;try{body=await req.json()}catch{return json({error:"Send a valid CV."},400)}
  const parsed=parseCVContent(body?.content);if(!parsed.success)return json({error:parsed.error.issues[0].message},400);
  try{
    const content=parsed.data;
    const bytes=publish?await generateCVPDF(content):null;
    if(bytes&&bytes.length>MAX_CV_BYTES)return json({error:"The generated PDF exceeds 4 MB. Shorten the CV."},400);
    await dbConnect();
    const draft=await CVEditor.findByIdAndUpdate("draft",{$set:{content}},{upsert:true,new:true,runValidators:true});
    if(!publish)return json({success:true,updatedAt:draft.updatedAt});
    const record=await ArtistCV.findByIdAndUpdate("current",{$set:{content,origin:"editor",bytes,filename:CV_DOWNLOAD_NAME,size:bytes.length,checksum:cvChecksum(bytes)}},{upsert:true,new:true,runValidators:true});
    return json({success:true,...cvMetadata(record)});
  }catch(e){return json({error:e instanceof CVPDFError?e.message:publish?"Could not publish the CV. The public CV has not been replaced. Please retry.":"Could not save the draft. Please retry."},e instanceof CVPDFError?400:503)}
}
export async function PUT(req){return save(req,false)}
export async function POST(req){return save(req,true)}

import {NextResponse} from "next/server";
import dbConnect from "@/lib/mongodb";
import {isContentEditor} from "@/lib/content-editor";
import ArtistCV from "@/models/ArtistCV";
import {MAX_CV_BYTES,validateCV,cvChecksum,cvMetadata} from "@/lib/cv-file";
export const runtime="nodejs";
export const dynamic="force-dynamic";
export async function GET(req){
  if(!isContentEditor(req))return NextResponse.json({error:"Authorised editor access required"},{status:403});
  try{await dbConnect();return NextResponse.json(cvMetadata(await ArtistCV.findById("current")),{headers:{"Cache-Control":"no-store"}})}
  catch{return NextResponse.json({error:"Could not load the current CV. Please retry."},{status:503})}
}
export async function POST(req){
  if(!isContentEditor(req))return NextResponse.json({error:"Authorised editor access required"},{status:403});
  if(Number(req.headers.get("content-length")||0)>MAX_CV_BYTES+65536)return NextResponse.json({error:"The CV must be no larger than 4 MB."},{status:413});
  try{
    const data=await req.formData(),file=data.get("cv");
    if(!(file instanceof File)||!file.size)return NextResponse.json({error:"Choose a PDF file."},{status:400});
    if(file.size>MAX_CV_BYTES)return NextResponse.json({error:"The CV must be no larger than 4 MB."},{status:413});
    const bytes=Buffer.from(await file.arrayBuffer()),error=validateCV(bytes);
    if(error)return NextResponse.json({error},{status:400});
    const filename=(file.name.replace(/[\x00-\x1f\x7f/\\]/g,"_").slice(0,196)||"Artist-CV")+(/\.pdf$/i.test(file.name)?"":".pdf");
    await dbConnect();
    const record=await ArtistCV.findByIdAndUpdate("current",{$set:{bytes,filename,size:bytes.length,checksum:cvChecksum(bytes),origin:"upload",content:null}},{upsert:true,new:true,runValidators:true});
    return NextResponse.json({success:true,...cvMetadata(record)},{headers:{"Cache-Control":"no-store"}});
  }catch{return NextResponse.json({error:"CV upload failed. Your current CV is still available. Please retry."},{status:503})}
}

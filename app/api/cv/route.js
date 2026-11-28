import {NextResponse} from "next/server";
import dbConnect from "@/lib/mongodb";
import ArtistCV from "@/models/ArtistCV";
import {DEFAULT_CV_URL,CV_DOWNLOAD_NAME} from "@/lib/cv-file";
export const runtime="nodejs";
export const dynamic="force-dynamic";
export async function GET(req){
  try{
    await dbConnect();
    const record=await ArtistCV.findById("current").select("+bytes");
    if(record?.bytes){
      const download=new URL(req.url).searchParams.get("download")==="1";
      return new Response(new Uint8Array(record.bytes),{headers:{"Content-Type":"application/pdf","Content-Disposition":`${download?"attachment":"inline"}; filename="${CV_DOWNLOAD_NAME}"`,"Content-Length":String(record.bytes.length),"Cache-Control":"no-store","X-Content-Type-Options":"nosniff"}});
    }
  }catch{/* The included CV remains available when the database is temporarily offline. */}
  return NextResponse.redirect(new URL(DEFAULT_CV_URL,req.url),{status:307,headers:{"Cache-Control":"no-store"}});
}

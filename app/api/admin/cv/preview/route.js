import {NextResponse} from "next/server";
import {isContentEditor} from "@/lib/content-editor";
import {parseCVContent} from "@/lib/cv-content";
import {generateCVPDF,CVPDFError} from "@/lib/cv-pdf";
export const runtime="nodejs";
export const maxDuration=60;
export async function POST(req){
  if(!isContentEditor(req))return NextResponse.json({error:"Authorised editor access required"},{status:403});
  if(Number(req.headers.get("content-length")||0)>700000)return NextResponse.json({error:"The CV is too long."},{status:413});
  let body;try{body=await req.json()}catch{return NextResponse.json({error:"Send a valid CV."},{status:400})}
  const parsed=parseCVContent(body?.content);if(!parsed.success)return NextResponse.json({error:parsed.error.issues[0].message},{status:400});
  try{const bytes=await generateCVPDF(parsed.data);return new Response(new Uint8Array(bytes),{headers:{"Content-Type":"application/pdf","Content-Disposition":"inline; filename=CV-preview.pdf","Cache-Control":"private, no-store","X-Content-Type-Options":"nosniff"}})}
  catch(e){return NextResponse.json({error:e instanceof CVPDFError?e.message:"Could not generate the preview. Please retry."},{status:e instanceof CVPDFError?400:503})}
}

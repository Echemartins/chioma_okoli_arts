import {readFile} from "node:fs/promises";
import path from "node:path";
import {PDFDocument,rgb} from "pdf-lib";
import fontkit from "@pdf-lib/fontkit";
let fontFiles;
export class CVPDFError extends Error{}
export async function generateCVPDF(content){
  fontFiles??=Promise.all([readFile(path.join(process.cwd(),"lib/fonts/NotoSans-Regular.ttf")),readFile(path.join(process.cwd(),"lib/fonts/NotoSans-Bold.ttf"))]).catch(e=>{fontFiles=undefined;throw e});
  const [regularBytes,boldBytes]=await fontFiles;
  const pdf=await PDFDocument.create();pdf.registerFontkit(fontkit);
  const regular=await pdf.embedFont(regularBytes,{subset:true}),bold=await pdf.embedFont(boldBytes,{subset:true});
  const supported=new Set(regular.getCharacterSet());
  for(const char of JSON.stringify(content)){if(!supported.has(char.codePointAt(0))&&!/[\n\r\t]/.test(char))throw new CVPDFError(`The PDF font cannot display "${char}". Replace this character before publishing.`)}
  pdf.setTitle(`${content.name} — Curriculum Vitae`);pdf.setAuthor(content.name);pdf.setLanguage("en");
  const W=595.28,H=841.89,M=48,ink=rgb(.15,.17,.14),olive=rgb(.30,.36,.25),muted=rgb(.40,.43,.38);
  let page,y;
  function newPage(){if(pdf.getPageCount()>=100)throw new CVPDFError("This CV exceeds 100 pages. Shorten the content before publishing.");page=pdf.addPage([W,H]);y=H-M;if(pdf.getPageCount()>1){page.drawText("CURRICULUM VITAE",{x:M,y:y-4,font:bold,size:9,color:olive});y-=28}}
  function ensure(height){if(y-height<48)newPage()}
  function lines(text,font,size,width){
    const output=[];
    for(const paragraph of text.replace(/\r\n?/g,"\n").replace(/\t/g,"    ").split("\n")){
      if(!paragraph.trim()){output.push("");continue}
      let line="";
      for(const word of paragraph.trim().split(/\s+/)){
        const candidate=line?line+" "+word:word;
        if(font.widthOfTextAtSize(candidate,size)<=width){line=candidate;continue}
        if(line){output.push(line);line=""}
        for(const char of word){if(line&&font.widthOfTextAtSize(line+char,size)>width){output.push(line);line=""}line+=char}
      }
      if(line)output.push(line);
    }
    return output;
  }
  function block(text,{font=regular,size=10.5,x=M,width=W-2*M,color=ink,leading=15}={}){
    if(!text)return;
    for(const line of lines(text,font,size,width)){ensure(leading);if(line)page.drawText(line,{x,y:y-size,font,size,color});y-=leading}
  }
  newPage();block(content.name,{font:bold,size:25,leading:31});
  block(content.title,{size:12,color:olive,leading:19});
  for(const contact of [content.email,content.phone,content.location,content.website])block(contact,{size:9.5,color:muted,leading:14});
  if(content.profile){y-=18;block(content.profile)}
  for(const section of content.sections){
    ensure(100);y-=18;block(section.heading,{font:bold,size:13,color:olive,leading:20});
    page.drawLine({start:{x:M,y:y+2},end:{x:W-M,y:y+2},thickness:.5,color:rgb(.81,.84,.78)});y-=8;
    for(const entry of section.entries){
      ensure(Math.max(45,entry.date?lines(entry.date,bold,9,76).length*13+12:0));
      const top=y,startPage=pdf.getPageCount(),x=entry.date?M+90:M,width=W-M-x;
      if(entry.date)block(entry.date,{font:bold,size:9,color:muted,leading:13,width:76});
      const dateBottom=y;y=top;
      block(entry.title,{font:bold,leading:14,x,width});
      block(entry.details,{leading:14,x,width});
      if(pdf.getPageCount()===startPage)y=Math.min(y,dateBottom);
      y-=7;
    }
  }
  const pages=pdf.getPages();for(let i=0;i<pages.length;i++)pages[i].drawText(`${i+1} / ${pages.length}`,{x:W-M-30,y:24,font:regular,size:8,color:muted});
  return Buffer.from(await pdf.save());
}

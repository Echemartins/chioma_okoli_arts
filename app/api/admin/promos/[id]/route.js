import {NextResponse} from "next/server";
import {isContentEditor} from "@/lib/content-editor";
import {savePromo} from "@/lib/promo-save";
import dbConnect from "@/lib/mongodb";
import PromoSale from "@/models/PromoSale";
import {readArtworks} from "@/lib/artworks";
import {serializePromo} from "@/lib/promos";
import {restartPromoData} from "@/lib/promo-restart";
export async function PUT(req,{params}){const {id}=await params;return savePromo(req,id)}
export async function PATCH(req,{params}){
  if(!isContentEditor(req))return NextResponse.json({error:"Authorised editor access required"},{status:403});
  const {id}=await params;if(!/^[a-f0-9]{24}$/i.test(id))return NextResponse.json({error:"Invalid promo ID"},{status:400});
  let body;try{body=await req.json()}catch{return NextResponse.json({error:"Send a valid status."},{status:400})}
  if(body?.action==="restart"&&Object.keys(body).length===1){
    try{
      await dbConnect();const record=await PromoSale.findById(id).lean();if(!record)return NextResponse.json({error:"Promo not found"},{status:404});
      const {artworks}=await readArtworks({admin:true});let data;
      try{data=restartPromoData(record,artworks)}catch(e){return NextResponse.json({error:e.issues?e.issues.map(i=>i.message).join(" "):e.message},{status:400})}
      const updated=await PromoSale.findOneAndUpdate({_id:id,updatedAt:record.updatedAt},{$set:{status:"active",startsAt:data.startsAt||null,endsAt:data.endsAt||null}},{new:true,runValidators:true});
      if(!updated)return NextResponse.json({error:"This sale changed while restarting. Refresh the list and try again."},{status:409});
      return NextResponse.json({promo:serializePromo(updated.toObject()),expiredEndCleared:!!record.endsAt&&!data.endsAt},{headers:{"Cache-Control":"no-store"}});
    }catch{return NextResponse.json({error:"Could not restart the sale. Please retry."},{status:503})}
  }
  if(!["ended","draft"].includes(body?.status)||Object.keys(body).length!==1)return NextResponse.json({error:"Choose End sale, save as draft, or Restart sale for an ended promo."},{status:400});
  try{await dbConnect();const record=await PromoSale.findByIdAndUpdate(id,{$set:{status:body.status}},{new:true,runValidators:true});return record?NextResponse.json({success:true},{headers:{"Cache-Control":"no-store"}}):NextResponse.json({error:"Promo not found"},{status:404})}catch{return NextResponse.json({error:"Could not change promo status. Please retry."},{status:503})}
}

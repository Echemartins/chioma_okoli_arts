import {NextResponse} from "next/server";
import {isContentEditor} from "@/lib/content-editor";
import {savePromo} from "@/lib/promo-save";
import dbConnect from "@/lib/mongodb";
import PromoSale from "@/models/PromoSale";
export async function PUT(req,{params}){const {id}=await params;return savePromo(req,id)}
export async function PATCH(req,{params}){
  if(!isContentEditor(req))return NextResponse.json({error:"Authorised editor access required"},{status:403});
  const {id}=await params;if(!/^[a-f0-9]{24}$/i.test(id))return NextResponse.json({error:"Invalid promo ID"},{status:400});
  let body;try{body=await req.json()}catch{return NextResponse.json({error:"Send a valid status."},{status:400})}
  if(!["ended","draft"].includes(body?.status))return NextResponse.json({error:"Use the full editor to publish or reactivate a promo."},{status:400});
  try{await dbConnect();const record=await PromoSale.findByIdAndUpdate(id,{$set:{status:body.status}},{new:true,runValidators:true});return record?NextResponse.json({success:true},{headers:{"Cache-Control":"no-store"}}):NextResponse.json({error:"Promo not found"},{status:404})}catch{return NextResponse.json({error:"Could not change promo status. Please retry."},{status:503})}
}

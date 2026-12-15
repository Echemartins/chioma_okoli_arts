import {NextResponse} from "next/server";
import dbConnect from "@/lib/mongodb";
import BuyRequest from "@/models/BuyRequest";
import {isContentEditor} from "@/lib/content-editor";
import {acquisitionStatuses} from "@/lib/acquisition-filters";
export async function PATCH(req,{params}){
 if(!isContentEditor(req))return NextResponse.json({error:"Editor access required"},{status:403});
 const {id}=await params;if(!/^[a-f0-9]{24}$/i.test(id))return NextResponse.json({error:"Invalid enquiry ID."},{status:400});
 let body;try{body=await req.json()}catch{return NextResponse.json({error:"Send a valid enquiry status."},{status:400})}
 if(!body||!acquisitionStatuses.includes(body.status)||Object.keys(body).some(k=>k!=="status"))return NextResponse.json({error:"Choose a valid enquiry status."},{status:400});
 try{await dbConnect();const updated=await BuyRequest.findByIdAndUpdate(id,{$set:{status:body.status}},{new:true,runValidators:true});return updated?NextResponse.json(updated,{headers:{"Cache-Control":"no-store"}}):NextResponse.json({error:"Enquiry not found."},{status:404})}catch{return NextResponse.json({error:"Could not update the enquiry."},{status:503})}
}

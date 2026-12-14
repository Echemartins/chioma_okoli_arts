import {NextResponse} from "next/server";
import mongoose from "mongoose";
import Visitor from "@/models/Visitor";
import Visit from "@/models/Visits";
import "@/models/Artwork";
import dbConnect from "@/lib/mongodb";
import {readArtworks} from "@/lib/artworks";
import {resolvePromoWork} from "@/lib/promo-rules";
import {analyticsRange} from "@/lib/analytics-rules";
import {isContentEditor} from "@/lib/content-editor";
export const dynamic="force-dynamic";
export async function POST(){return NextResponse.json({error:"Artwork views are now recorded through the website visit tracker."},{status:410})}
export async function GET(req){
 if(!isContentEditor(req))return NextResponse.json({error:"Editor access required"},{status:403});
 const q=new URL(req.url).searchParams,source=q.get("source")==="legacy"?"legacy":"current",page=Math.max(1,Math.min(100000,Math.floor(Number(q.get("page"))||1))),limit=25;
 if(q.get("startDate"))q.set("start",q.get("startDate"));if(q.get("endDate"))q.set("end",q.get("endDate"));if(!q.get("start")&&!q.get("end"))q.set("range","all");
 let range;try{range=analyticsRange(q)}catch(e){return NextResponse.json({error:e.message},{status:400})}
 try{await dbConnect();const {artworks}=await readArtworks({admin:true});let records,total;const artwork=q.get("artworkId");
 if(source==="legacy"){
 const match={...range.match};if(artwork){if(!mongoose.isValidObjectId(artwork))return NextResponse.json({error:"Choose a valid legacy artwork ID."},{status:400});match.artworkId=artwork}
 const [rows,count]=await Promise.all([Visitor.find(match).sort({createdAt:-1,_id:-1}).skip((page-1)*limit).limit(limit).populate("artworkId","title").lean(),Visitor.countDocuments(match)]);total=count;records=rows.map(r=>({_id:String(r._id),createdAt:r.createdAt,artworkTitle:r.artworkId?.title||"Artwork no longer listed",country:r.location?.country||null,city:r.location?.city||null,source:"Older artwork tracker"}));
 }else{
 const match={...range.match,event:{$in:["pageview",null]},path:/^\/(?:selected-works|gallery)\/[^/?]+/,isBot:{$ne:true},userAgent:{$not:/bot\b|crawler|spider|headless|lighthouse|facebookexternalhit/i}};
 const rows=await Visit.aggregate([{$match:match},{$set:{path:{$arrayElemAt:[{$split:["$path","?"]},0]},key:{$arrayElemAt:[{$split:[{$arrayElemAt:[{$split:["$path","?"]},0]},"/"]},2]}}},...(artwork?[{$match:{key:artwork}}]:[]),{$facet:{records:[{$sort:{createdAt:-1,_id:-1}},{$skip:(page-1)*limit},{$limit:limit},{$project:{path:1,key:1,country:1,city:1,createdAt:1}}],total:[{$count:"count"}]}}]);total=rows[0].total[0]?.count||0;records=rows[0].records.map(r=>({...r,_id:String(r._id),artworkTitle:resolvePromoWork(r.key,artworks)?.title||r.key,source:"Website tracker"}));
 }
 return NextResponse.json({records,source,pagination:{page,limit,total,pages:Math.max(1,Math.ceil(total/limit))}},{headers:{"Cache-Control":"private, no-store"}});
 }catch(e){console.error("Artwork visitor report failed",e.name);return NextResponse.json({error:"Could not load visitor history. Please retry."},{status:503})}
}

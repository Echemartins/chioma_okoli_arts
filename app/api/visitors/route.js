import {NextResponse} from "next/server";
import Visitor from "@/models/Visitor";
import Visit from "@/models/Visits";
import dbConnect from "@/lib/mongodb";
import {readArtworks} from "@/lib/artworks";
import {resolvePromoWork} from "@/lib/promo-rules";
import {analyticsRange} from "@/lib/analytics-rules";
import {isContentEditor} from "@/lib/content-editor";
export const dynamic="force-dynamic";
export async function POST(){return NextResponse.json({error:"Artwork views are now recorded through the website visit tracker."},{status:410})}
export async function GET(req){
 if(!isContentEditor(req))return NextResponse.json({error:"Editor access required"},{status:403});
 const q=new URL(req.url).searchParams,source=["legacy","current"].includes(q.get("source"))?q.get("source"):"all",page=Math.max(1,Math.min(100000,Math.floor(Number(q.get("page"))||1))),limit=25;
 if(q.get("startDate"))q.set("start",q.get("startDate"));if(q.get("endDate"))q.set("end",q.get("endDate"));if(q.get("end")&&!q.get("start"))q.set("start","1970-01-01");if(!q.get("start")&&!q.get("end"))q.set("range","all");
 let range;try{range=analyticsRange(q)}catch(e){return NextResponse.json({error:e.message},{status:400})}
 try{
  await dbConnect();const {artworks}=await readArtworks({admin:true}),artwork=q.get("artworkId"),selected=artwork&&resolvePromoWork(artwork,artworks);
  const keys=selected?[String(selected._id),selected.slug,selected.sourceKey].filter(Boolean):[artwork];
  const old=[{$match:source==="current"?{_id:{$exists:false}}:range.match},{$project:{_id:{$concat:["artwork-",{$toString:"$_id"}]},key:{$toString:"$artworkId"},createdAt:1,country:"$location.country",city:"$location.city",source:{$literal:"artwork"}}}];
  const current=[{$match:{...range.match,event:{$in:["pageview",null]},path:/^\/(?:selected-works|gallery)\/[^/?]+/,isBot:{$ne:true},userAgent:{$not:/bot\b|crawler|spider|headless|lighthouse|facebookexternalhit/i}}},{$project:{_id:{$concat:["page-",{$toString:"$_id"}]},key:{$arrayElemAt:[{$split:[{$arrayElemAt:[{$split:["$path","?"]},0]},"/"]},2]},createdAt:1,country:1,city:1,source:{$literal:"page"}}}];
  const [result]=await Visitor.aggregate([...old,...(source!=="legacy"?[{$unionWith:{coll:Visit.collection.name,pipeline:current}}]:[]),...(artwork?[{$match:{key:{$in:keys}}}]:[]),{$facet:{records:[{$sort:{createdAt:-1,_id:-1}},{$skip:(page-1)*limit},{$limit:limit}],total:[{$count:"count"}]}}]);
  const total=result.total[0]?.count||0,records=result.records.map(r=>({...r,artworkTitle:resolvePromoWork(r.key,artworks)?.title||r.key||"Artwork no longer listed"}));
  return NextResponse.json({records,source,pagination:{page,limit,total,pages:Math.max(1,Math.ceil(total/limit))}},{headers:{"Cache-Control":"private, no-store"}});
 }catch(e){console.error("Artwork visitor report failed",e.name);return NextResponse.json({error:"Could not load visitor history. Please retry."},{status:503})}
}

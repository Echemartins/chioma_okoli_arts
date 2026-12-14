import {NextResponse} from "next/server";
import dbConnect from "@/lib/mongodb";
import Visit from "@/models/Visits";
import Visitor from "@/models/Visitor";
import {isContentEditor} from "@/lib/content-editor";
import {analyticsRange,ANALYTICS_TZ,publicVisitMatch} from "@/lib/analytics-rules";
export const dynamic="force-dynamic";
export async function GET(req){
 if(!isContentEditor(req))return NextResponse.json({error:"Editor access required"},{status:403});
 const q=new URL(req.url).searchParams;let range;try{range=analyticsRange(q)}catch(e){return NextResponse.json({error:e.message},{status:400})}
 const page=Math.max(1,Math.min(100000,Math.floor(Number(q.get("page"))||1))),limit=25;
 const base=q.get("includeInternal")==="1"?{}:publicVisitMatch();
 const bot=q.get("includeBots")==="1"?{}:{isBot:{$ne:true},userAgent:{$not:/bot\b|crawler|spider|headless|lighthouse|facebookexternalhit/i}};
 const match={...base,...bot,...range.match};
 const validSet=field=>({$size:{$setDifference:[field,[null,""]]}});
 try{await dbConnect();const [result,newRows,first,last,legacyCount]=await Promise.all([
 Visit.aggregate([{$match:match},{$set:{path:{$arrayElemAt:[{$split:[{$ifNull:["$path","/"]},"?"]},0]}}},{$facet:{
 summary:[{$group:{_id:null,pageviews:{$sum:1},visitors:{$addToSet:"$sid"},ips:{$addToSet:"$ip"},located:{$sum:{$cond:[{$gt:[{$strLenCP:{$ifNull:["$country",""]}},0]},1,0]}},identified:{$sum:{$cond:[{$gt:[{$strLenCP:{$ifNull:["$sid",""]}},0]},1,0]}}}},{$project:{_id:0,pageviews:1,located:1,identified:1,uniqueSessions:validSet("$visitors"),uniqueIPs:validSet("$ips")}}],
 timeseries:[{$group:{_id:{$dateToString:{format:"%Y-%m-%d",date:"$createdAt",timezone:ANALYTICS_TZ}},pageviews:{$sum:1},visitors:{$addToSet:"$sid"}}},{$project:{_id:0,date:"$_id",pageviews:1,sessions:validSet("$visitors")}},{$sort:{date:1}}],
 topPages:[{$group:{_id:"$path",pageviews:{$sum:1}}},{$sort:{pageviews:-1}},{$limit:10},{$project:{_id:0,path:"$_id",pageviews:1}}],
 topReferrers:[{$match:{referrer:{$nin:[null,""],$not:/^https?:\/\/(?:www\.)?(?:chiomaokoliart\.com|localhost|127\.0\.0\.1)(?::[0-9]+)?(?:\/|$)/i}}},{$group:{_id:"$referrer",pageviews:{$sum:1}}},{$sort:{pageviews:-1}},{$limit:10},{$project:{_id:0,referrer:"$_id",pageviews:1}}],
 geo:[{$group:{_id:{$cond:[{$eq:[{$ifNull:["$country",""]},""]},"Unknown","$country"]},pageviews:{$sum:1}}},{$sort:{pageviews:-1}},{$project:{_id:0,country:"$_id",pageviews:1}}],
 recentVisits:[{$sort:{createdAt:-1,_id:-1}},{$skip:(page-1)*limit},{$limit:limit},{$project:{path:1,referrer:1,country:1,countryCode:1,city:1,geoSource:1,geoUpdatedAt:1,sid:1,createdAt:1,isBot:1}}]
 }}]),
 Visit.aggregate([{$match:{...base,...bot,sid:{$nin:[null,""]}}},{$group:{_id:"$sid",firstSeen:{$min:"$createdAt"}}},...(!range.all?[{$match:{firstSeen:{$gte:range.start,$lt:range.end}}}]:[]),{$count:"count"}]),
 Visit.findOne({...base,...bot}).sort({createdAt:1}).select("createdAt").lean(),Visit.findOne({...base,...bot}).sort({createdAt:-1}).select("createdAt").lean(),Visitor.countDocuments()
 ]);
 const report=result[0],summary=report.summary[0]||{pageviews:0,uniqueSessions:0,uniqueIPs:0,located:0,identified:0};
 return NextResponse.json({...report,summary:{...summary,newVisitors:newRows[0]?.count||0,pagesPerSession:summary.uniqueSessions?+(summary.identified/summary.uniqueSessions).toFixed(2):0,unknownLocation:summary.pageviews-summary.located},pagination:{page,limit,total:summary.pageviews,pages:Math.max(1,Math.ceil(summary.pageviews/limit))},history:{first:first?.createdAt||null,latest:last?.createdAt||null,legacyCount},range:{all:range.all,start:range.startValue,end:range.endValue,timezone:ANALYTICS_TZ},generatedAt:new Date().toISOString()},{headers:{"Cache-Control":"private, no-store"}});
 }catch(e){console.error("Analytics report failed",e.name);return NextResponse.json({error:"Analytics could not be loaded. Please retry."},{status:503,headers:{"Cache-Control":"no-store"}})}
}

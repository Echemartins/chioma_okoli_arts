import {NextResponse,after} from "next/server";
import dbConnect from "@/lib/mongodb";
import Visits from "@/models/Visits";
import {trackedPath,isBot,validVisitOrigin} from "@/lib/analytics-rules";
import {requestLocation,lookupGeo} from "@/lib/analytics-geo";
export const runtime="nodejs";
export const dynamic="force-dynamic";
export async function POST(req){
 if(!validVisitOrigin(req.headers,req.url))return NextResponse.json({error:"Invalid origin"},{status:403});
 if(Number(req.headers.get("content-length")||0)>6000)return NextResponse.json({error:"Payload too large"},{status:413});
 let body;try{body=await req.json()}catch{return NextResponse.json({error:"Invalid event"},{status:400})}
 if(!body||typeof body!=="object")return NextResponse.json({error:"Invalid event"},{status:400});
 const path=trackedPath(body.path);if(!path)return NextResponse.json({ok:true,ignored:true});
 if(body.event&&body.event!=="pageview"||body.eventId&&!/^[a-zA-Z0-9-]{16,80}$/.test(body.eventId))return NextResponse.json({error:"Invalid event"},{status:400});
 const userAgent=(req.headers.get("user-agent")||"").slice(0,700),geo=requestLocation(req.headers);
 let referrer=null;try{const url=new URL(typeof body.referrer==="string"?body.referrer:"");if(["https:","http:"].includes(url.protocol)&&url.host!==new URL(req.url).host)referrer=url.origin}catch{}
 const existingSid=req.cookies.get("sid")?.value,hasSid=existingSid&&/^[a-zA-Z0-9-]{16,80}$/.test(existingSid),sid=hasSid?existingSid:crypto.randomUUID();
 const time=new Date(body.occurredAt),createdAt=Number.isFinite(time.getTime())&&Math.abs(Date.now()-time.getTime())<=86400000?time:new Date();
 try{
  await dbConnect();await Visits.init();const record=await Visits.create({event:"pageview",path,eventId:body.eventId||undefined,referrer,sid,...geo,userAgent,isBot:isBot(userAgent),createdAt});
  if(geo.ip&&(!geo.country||!geo.city))after(async()=>{try{const known=await Visits.findOne({ip:geo.ip,country:{$nin:[null,""]},city:{$nin:[null,""]},geoSource:{$in:["platform","ip-lookup","recovered-ip"]}}).sort({createdAt:-1}).select("country countryCode city").lean();const extra=known||await lookupGeo(geo.ip);if(extra&&(!geo.country||geo.country===extra.country))await Visits.updateOne({_id:record._id},{$set:{country:geo.country||extra.country,countryCode:geo.countryCode||extra.countryCode,city:geo.city||extra.city||null,geoSource:geo.country?geo.geoSource:"ip-lookup",geoUpdatedAt:new Date()}})}catch{}});
  const response=NextResponse.json({ok:true},{headers:{"Cache-Control":"no-store"}});if(!hasSid)response.cookies.set("sid",sid,{path:"/",sameSite:"lax",secure:new URL(req.url).protocol==="https:",maxAge:60*60*24*180});return response;
 }catch(e){if(e.code===11000)return NextResponse.json({ok:true,duplicate:true});console.error("Visit recording failed",e.name);return NextResponse.json({error:"Visit temporarily unavailable"},{status:503,headers:{"Cache-Control":"no-store"}})}
}

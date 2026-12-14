import {createRequire} from "node:module";
import mongoose from "mongoose";
import {publicIP} from "../lib/analytics-geo.js";
import {countryName} from "../lib/analytics-rules.js";
const require=createRequire(import.meta.url);require("@next/env").loadEnvConfig(process.cwd());
await mongoose.connect(process.env.MONGODB_URI,{serverSelectionTimeoutMS:15000});
try{
 const visits=mongoose.connection.db.collection("visits"),legacy=mongoose.connection.db.collection("visitors");
 const stats=await visits.aggregate([{$facet:{summary:[{$group:{_id:null,total:{$sum:1},first:{$min:"$createdAt"},latest:{$max:"$createdAt"},withCountry:{$sum:{$cond:[{$gt:[{$strLenCP:{$ifNull:["$country",""]}},0]},1,0]}},withCity:{$sum:{$cond:[{$gt:[{$strLenCP:{$ifNull:["$city",""]}},0]},1,0]}},withSession:{$sum:{$cond:[{$gt:[{$strLenCP:{$ifNull:["$sid",""]}},0]},1,0]}}}}],months:[{$group:{_id:{$dateToString:{date:"$createdAt",format:"%Y-%m",timezone:"Africa/Lagos"}},count:{$sum:1}}},{$sort:{_id:-1}},{$limit:8}],missingGeoIPs:[{$match:{country:{$in:[null,""]},ip:{$nin:[null,""]}}},{$group:{_id:"$ip"}},{$count:"count"}],paths:[{$group:{_id:{$arrayElemAt:[{$split:[{$ifNull:["$path",""]},"?"]},0]},count:{$sum:1}}},{$sort:{count:-1}},{$limit:12}]}}]).toArray();
 const legacyStats=await legacy.aggregate([{$group:{_id:null,total:{$sum:1},first:{$min:"$createdAt"},latest:{$max:"$createdAt"},withCountry:{$sum:{$cond:[{$gt:[{$strLenCP:{$ifNull:["$location.country",""]}},0]},1,0]}}}}]).toArray();
 const rows=await visits.find({},{projection:{ip:1,country:1,city:1,countryCode:1}}).toArray();
 const missing=rows.filter(r=>!r.country||!r.city),recoverable=missing.filter(r=>publicIP(r.ip));
 console.log(JSON.stringify({visits:stats[0],legacyVisitors:legacyStats,geoAudit:{missing:missing.length,missingWithPublicIP:recoverable.length,missingWithoutPublicIP:missing.length-recoverable.length,countryRecoverableFromCode:missing.filter(r=>!r.country&&countryName(r.countryCode)).length,locatedWithoutPublicIP:rows.filter(r=>r.country&&!publicIP(r.ip)).length}},null,2));
}finally{await mongoose.disconnect()}

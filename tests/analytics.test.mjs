import test from "node:test";
import assert from "node:assert/strict";
import {trackedPath,countryName,decodedCity,analyticsRange,isBot,validVisitOrigin} from "../lib/analytics-rules.js";
import {publicIP,requestLocation,lookupGeo} from "../lib/analytics-geo.js";
test("tracking retains public paths without contact data and excludes private navigation",()=>{
 assert.equal(trackedPath("/contact?email=private@example.com#message"),"/contact");
 for(const path of ["/admin","/admin/analytics","/login","/api/visits","//another.example","https://example.com/",null])assert.equal(trackedPath(path),null);
 assert.equal(trackedPath("/selected-works/the-choir"),"/selected-works/the-choir");
});
test("tracking accepts same-site requests through local aliases and trusted proxy protocol",()=>{
 assert.equal(validVisitOrigin(new Headers({host:"127.0.0.1:3110",origin:"http://127.0.0.1:3110"}),"http://localhost:3110/api/visits"),true);
 assert.equal(validVisitOrigin(new Headers({host:"www.chiomaokoliart.com",origin:"https://www.chiomaokoliart.com","x-forwarded-proto":"https"}),"http://localhost/api/visits"),true);
 assert.equal(validVisitOrigin(new Headers({host:"www.chiomaokoliart.com",origin:"https://other.example"}),"https://www.chiomaokoliart.com/api/visits"),false);
 assert.equal(validVisitOrigin(new Headers({origin:"null"}),"http://localhost/api/visits"),false);
});
test("report date boundaries include complete Lagos days and validate dates",()=>{
 const range=analyticsRange(new URLSearchParams({start:"2026-12-14",end:"2026-12-14"}));
 assert.equal(range.start.toISOString(),"2026-12-13T23:00:00.000Z");assert.equal(range.end.toISOString(),"2026-12-14T23:00:00.000Z");
 assert.equal(analyticsRange(new URLSearchParams(),new Date("2026-12-13T23:30:00Z")).endValue,"2026-12-14");
 assert.equal(analyticsRange(new URLSearchParams({range:"all"})).all,true);
 for(const params of [{start:"2026-12-15",end:"2026-12-14"},{start:"bad"},{end:"2026-02-30"}])assert.throws(()=>analyticsRange(new URLSearchParams(params)));
});
test("locations decode platform headers and reject local/private or missing visitor IPs",()=>{
 for(const ip of [null,"","::1","127.0.0.1","10.1.2.3","172.16.0.1","192.168.0.1","169.254.1.2","fd00::1","2001:db8::1","not-an-ip"])assert.equal(publicIP(ip),null);
 assert.equal(publicIP("::ffff:8.8.8.8"),"8.8.8.8");assert.equal(publicIP("2606:4700:4700::1111"),"2606:4700:4700::1111");
 const geo=requestLocation(new Headers({"x-forwarded-for":"8.8.8.8, 10.1.2.3","x-vercel-ip-country":"NG","x-vercel-ip-city":"Port%20Harcourt"}));
 assert.deepEqual(geo,{ip:"8.8.8.8",country:"Nigeria",countryCode:"NG",city:"Port Harcourt",geoSource:"platform"});
 assert.equal(countryName("XX"),null);assert.equal(decodedCity("%broken"),"%broken");
});
test("location lookup never guesses the server location and tolerates provider errors",async()=>{
 let calls=0;const fake=async()=>{calls++;return {ok:true,json:async()=>({country:"NG",city:"Lagos"})}};
 assert.equal(await lookupGeo(null,fake),null);assert.equal(await lookupGeo("127.0.0.1",fake),null);assert.equal(calls,0);
 assert.equal((await lookupGeo("8.8.8.8",fake)).country,"Nigeria");
 assert.equal(await lookupGeo("8.8.8.8",async()=>({ok:false})),null);
 assert.equal(await lookupGeo("8.8.8.8",async()=>({ok:true,json:async()=>({error:true,reason:"RateLimited"})})),null);
 assert.equal(await lookupGeo("8.8.8.8",async()=>{throw Error("timeout")}),null);
});
test("known automated user agents are labelled without excluding regular browsers",()=>{
 assert.equal(isBot("Mozilla/5.0 Chrome/130.0"),false);assert.equal(isBot("Googlebot/2.1"),true);assert.equal(isBot("HeadlessChrome"),true);
});

export const ANALYTICS_TZ="Africa/Lagos";
export function validVisitOrigin(headers,url){const origin=headers.get("origin");if(!origin)return true;try{const current=new URL(url),host=headers.get("host")||current.host,protocol=(headers.get("x-forwarded-proto")||current.protocol.replace(":","")).split(",")[0].trim();return ["http","https"].includes(protocol)&&new URL(origin).origin===new URL(`${protocol}://${host}`).origin}catch{return false}}
export function trackedPath(value){if(typeof value!=="string"||value.length>3000||!value.startsWith("/")||value.startsWith("//"))return null;const path=value.split(/[?#]/)[0];return /^\/(?:admin|api|_next|login|register|forgot-password)(?:\/|$)/.test(path)?null:path.slice(0,500)}
export function countryName(code){if(!/^[a-z]{2}$/i.test(code||"")||["XX","T1"].includes(code.toUpperCase()))return null;try{return new Intl.DisplayNames(["en"],{type:"region"}).of(code.toUpperCase())}catch{return null}}
export function decodedCity(value){if(!value)return null;try{return decodeURIComponent(value).trim().slice(0,150)||null}catch{return String(value).trim().slice(0,150)||null}}
export function analyticsRange(query,now=new Date()){
 const all=query.get("range")==="all",today=new Date(now.getTime()+3600000).toISOString().slice(0,10);
 const startValue=query.get("start")||new Date(new Date(today+"T00:00:00+01:00").getTime()-29*86400000+3600000).toISOString().slice(0,10),endValue=query.get("end")||today;
 for(const value of [startValue,endValue])if(!/^\d{4}-\d{2}-\d{2}$/.test(value)||new Date(value+"T00:00:00Z").toISOString().slice(0,10)!==value)throw Error("Choose valid start and end dates.");
 const start=new Date(startValue+"T00:00:00+01:00"),end=new Date(new Date(endValue+"T00:00:00+01:00").getTime()+86400000);
 if(start>=end)throw Error("The start date must not be after the end date.");
 return {all,start,end,startValue,endValue,match:all?{}:{createdAt:{$gte:start,$lt:end}}};
}
export function publicVisitMatch(){return {event:{$in:["pageview",null]},path:{$regex:"^/",$not:/^\/(?:admin|api|_next|login|register|forgot-password)(?:[/?]|$)/}}}
export function isBot(agent){return /bot\b|crawler|spider|headless|lighthouse|vercel-screenshot|facebookexternalhit/i.test(agent||"")}

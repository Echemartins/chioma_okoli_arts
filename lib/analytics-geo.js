import {isIP} from "node:net";
import {countryName,decodedCity} from "./analytics-rules.js";
export function publicIP(value){
 let ip=String(value||"").trim();if(ip.startsWith("::ffff:"))ip=ip.slice(7);
 const version=isIP(ip);if(!version)return null;
 if(version===4){const [a,b]=ip.split(".").map(Number);if(a===0||a===10||a===127||a>=224||a===169&&b===254||a===172&&b>=16&&b<=31||a===192&&(b===168||b===0||b===2)||a===100&&b>=64&&b<=127||a===198&&(b===18||b===19||b===51)||a===203&&b===0)return null}
 else if(!/^[23]/i.test(ip)||/^2001:db8:/i.test(ip))return null;
 return ip;
}
export function requestLocation(headers){
 const ip=publicIP((headers.get("x-vercel-forwarded-for")||headers.get("x-forwarded-for")||headers.get("cf-connecting-ip")||headers.get("x-real-ip")||"").split(",")[0]);
 const code=(headers.get("x-vercel-ip-country")||headers.get("cf-ipcountry")||"").toUpperCase(),country=countryName(code);
 return {ip,country,countryCode:country?code:null,city:decodedCity(headers.get("x-vercel-ip-city")||headers.get("cf-ipcity")),geoSource:country?"platform":"unknown"};
}
export async function lookupGeo(value,fetcher=fetch){const ip=publicIP(value);if(!ip)return null;try{const r=await fetcher(`https://ipapi.co/${encodeURIComponent(ip)}/json/`,{cache:"no-store",signal:AbortSignal.timeout(1800)});if(!r.ok)return null;const g=await r.json();if(g.error)return null;const countryCode=g.country_code||g.country,country=countryName(countryCode);return country?{country,countryCode,city:decodedCity(g.city),geoSource:"ip-lookup"}:null}catch{return null}}

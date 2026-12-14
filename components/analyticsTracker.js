"use client";
import {useEffect,useRef} from "react";
import {usePathname} from "next/navigation";
import {trackedPath} from "@/lib/analytics-rules";
const key="chioma-pending-pageviews";let pending=null,inFlight=false;
function queue(){if(pending)return pending;try{const saved=JSON.parse(sessionStorage.getItem(key)||"[]");pending=Array.isArray(saved)?saved.filter(e=>e&&trackedPath(e.path)&&e.eventId&&Date.now()-new Date(e.occurredAt).getTime()<86400000).slice(-50):[]}catch{pending=[]}return pending}
function persist(){try{sessionStorage.setItem(key,JSON.stringify(pending))}catch{}}
async function flush(){if(inFlight||!queue().length)return;inFlight=true;try{while(queue().length){const response=await fetch("/api/visits",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(queue()[0]),keepalive:true,signal:AbortSignal.timeout(10000)});if(!response.ok){if(response.status>=400&&response.status<500&&response.status!==429){pending.shift();persist();continue}break}pending.shift();persist()}}catch{}finally{inFlight=false}}
export default function AnalyticsTracker(){
 const pathname=usePathname(),previous=useRef(null);
 useEffect(()=>{const path=trackedPath(pathname);if(!path||previous.current===path)return;previous.current=path;queue().push({event:"pageview",path,eventId:globalThis.crypto?.randomUUID?.()||("pv-"+Date.now().toString(36)+"-"+Math.random().toString(36).slice(2)),occurredAt:new Date().toISOString(),referrer:document.referrer.slice(0,2000)});pending=pending.slice(-50);persist();flush()},[pathname]);
 useEffect(()=>{const timer=setInterval(flush,15000);const visible=()=>{if(document.visibilityState==="visible")flush()};window.addEventListener("online",flush);window.addEventListener("focus",flush);document.addEventListener("visibilitychange",visible);flush();return()=>{clearInterval(timer);window.removeEventListener("online",flush);window.removeEventListener("focus",flush);document.removeEventListener("visibilitychange",visible)}},[]);
 return null;
}

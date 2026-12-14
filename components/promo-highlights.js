"use client";
import {useEffect,useRef,useState} from "react";
import {usePathname} from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import {X,ArrowUpRight} from "lucide-react";
import {popupDue} from "@/lib/promo-rules";
export default function PromoHighlights({home=false}){
 const path=usePathname(),[promos,setPromos]=useState([]),[popup,setPopup]=useState(null),[popupRatio,setPopupRatio]=useState(4/3),dialog=useRef(null),seen=useRef(new Map());
 useEffect(()=>{const controller=new AbortController();const load=()=>fetch("/api/promos",{cache:"no-store",signal:controller.signal}).then(r=>r.ok?r.json():null).then(d=>{if(!controller.signal.aborted)setPromos(d?.highlights||[])}).catch(()=>{if(!controller.signal.aborted)setPromos([])});load();const timer=setInterval(load,60000);window.addEventListener("focus",load);return()=>{controller.abort();clearInterval(timer);window.removeEventListener("focus",load)}},[path]);
 const active=promos.filter(p=>!p.endsAt||new Date(p.endsAt)>new Date());
 const banner=active.find(p=>p.announcementEnabled),feature=active.find(p=>p.homepageEnabled);
 useEffect(()=>{
  if(home||path.startsWith("/promos")||path==="/studio-sale")return;
  const candidate=promos.find(p=>p.popupEnabled&&(!p.endsAt||new Date(p.endsAt)>new Date()));if(!candidate)return;
  const key="chioma-promo-seen:"+candidate.slug;
  const last=()=>{try{return localStorage.getItem(key)||seen.current.get(key)}catch{return seen.current.get(key)}};
  if(!popupDue(last(),candidate.popupIntervalHours))return;
  const timer=setTimeout(()=>{if(!popupDue(last(),candidate.popupIntervalHours)||document.visibilityState!=="visible"||candidate.endsAt&&new Date(candidate.endsAt)<=new Date())return;const now=Date.now();seen.current.set(key,now);try{localStorage.setItem(key,String(now))}catch{}setPopup(candidate)},5000);
  return()=>clearTimeout(timer);
 },[promos,path,home]);
 useEffect(()=>{if(popup&&dialog.current&&!dialog.current.open)dialog.current.showModal()},[popup]);
 useEffect(()=>{if(popup&&(path.startsWith("/promos")||!promos.some(p=>p.slug===popup.slug&&p.popupEnabled&&(!p.endsAt||new Date(p.endsAt)>new Date()))))setPopup(null)},[path,promos,popup]);
 if(home)return feature?<section className="home-sale-highlight wrap section" aria-labelledby="home-sale-title"><div><p className="small-label">A limited-time selection</p><h2 id="home-sale-title" className="home-section-title">{feature.title}</h2>{feature.discount&&<p className="sale-highlight-discount">{feature.discount}</p>}<p className="body-copy">{feature.description}</p><Link className="primary-button" href={"/promos/"+feature.slug}>Shop the sale <ArrowUpRight size={18} aria-hidden="true"/></Link></div><div className="home-sale-artworks">{feature.artworks.map(w=><Link key={w.id} href={"/promos/"+feature.slug}><div><Image src={w.image} alt={w.title} fill sizes="(max-width:700px) 28vw, 18vw"/></div><span>{w.title}</span></Link>)}</div></section>:null;
 return <>{banner&&<aside className="sale-announcement" aria-label="Current sale"><span>{banner.title}{banner.discount?` — ${banner.discount} selected artworks`:""}</span><Link href={"/promos/"+banner.slug}>View sale <ArrowUpRight size={16} aria-hidden="true"/></Link></aside>}{popup&&<dialog ref={dialog} className="sale-popup" style={{"--sale-image-ratio":popupRatio}} aria-labelledby="sale-popup-title" onCancel={()=>setPopup(null)} onClose={()=>setPopup(null)} onClick={e=>{if(e.target===e.currentTarget)setPopup(null)}}><div className="sale-popup-content"><button autoFocus type="button" className="sale-popup-close" aria-label="Close sale announcement" onClick={()=>setPopup(null)}><X size={24}/></button>{popup.artworks[0]&&<div className="sale-popup-image"><Image src={popup.artworks[0].image} alt={popup.artworks[0].title} fill sizes="(max-width:600px) 92vw, 520px" onLoad={e=>{const image=e.currentTarget;if(image.naturalWidth&&image.naturalHeight)setPopupRatio(image.naturalWidth/image.naturalHeight)}}/></div>}<div className="sale-popup-copy"><p className="small-label">Original art, special prices</p><h2 id="sale-popup-title">{popup.title}</h2>{popup.discount&&<p className="sale-highlight-discount">{popup.discount}</p>}<p>{popup.description}</p><Link className="primary-button" href={"/promos/"+popup.slug} onClick={()=>setPopup(null)}>View sale <ArrowUpRight size={18} aria-hidden="true"/></Link><button className="text-link" type="button" onClick={()=>setPopup(null)}>Continue browsing</button></div></div></dialog>}</>;
}

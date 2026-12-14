import Link from "next/link";
import {cookies} from "next/headers";
import {notFound} from "next/navigation";
import {readPromos} from "@/lib/promos";
import {readArtworks} from "@/lib/artworks";
import {promoState,promoItems} from "@/lib/promo-rules";
import {SESSION_COOKIE,allowedEditor} from "@/lib/admin-session";
import {verifyToken} from "@/lib/auth";
import PromoPage from "@/components/promo-page";
export const dynamic="force-dynamic";
export async function generateMetadata({params,searchParams}){const {slug}=await params,{promos}=await readPromos();const p=promos.find(p=>p.slug===slug);const q=await searchParams;return {title:p?.status==="draft"?"Promo sale":p?.title||"Promo sale",robots:q.preview==="1"||p?.status==="draft"?{index:false,follow:false}:undefined}}
async function editorPreview(q){if(q.preview!=="1")return false;try{const jar=await cookies(),user=verifyToken(jar.get(SESSION_COOKIE)?.value);return allowedEditor(user.email,process.env.CONTENT_EDITOR_EMAILS)}catch{return false}}
export default async function Promo({params,searchParams}){
  const {slug}=await params,q=await searchParams,{promos,unavailable}=await readPromos();
  if(unavailable)return <main id="main-content" className="wrap section"><h1>Sale temporarily unavailable</h1><p className="body-copy">Please return shortly or contact the artist.</p><Link href="/contact" className="text-link">Contact the artist</Link></main>;
  const p=promos.find(p=>p.slug===slug);if(!p)notFound();const preview=await editorPreview(q),state=promoState(p);
  if(state==="draft"&&!preview)notFound();
  if(state!=="active"&&!preview)return <main id="main-content" className="wrap section"><p className="eyebrow">{p.title}</p><h1>{state==="scheduled"?"This sale has not started yet.":"This sale has ended."}</h1><p className="body-copy">Explore the portfolio or contact the artist about available works.</p><Link href="/selected-works" className="primary-button">View available artworks</Link></main>;
  const result=await readArtworks();if(result.unavailable)return <main id="main-content" className="wrap section"><h1>{p.title}</h1><p className="body-copy">Sale artworks are temporarily unavailable. Please return shortly.</p></main>;
  return <PromoPage promo={p} items={promoItems(p,result.artworks)} preview={preview&&state!=="active"}/>;
}

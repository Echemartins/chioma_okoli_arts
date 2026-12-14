import {NextResponse} from "next/server";
import {readPromos} from "@/lib/promos";
import {readArtworks} from "@/lib/artworks";
import {promoState,promotionSettings,promoItems,discountHeadline} from "@/lib/promo-rules";
export const dynamic="force-dynamic";
export async function GET(){const {promos,unavailable}=await readPromos();if(unavailable)return NextResponse.json({error:"Promo sales are temporarily unavailable"},{status:503});const active=promos.filter(p=>promoState(p)==="active");const {artworks}=await readArtworks();return NextResponse.json({promos:active.map(p=>({title:p.title,navLabel:p.navLabel,slug:p.slug,navHighlightEnabled:promotionSettings(p).navHighlightEnabled})),highlights:active.map(p=>{const items=promoItems(p,artworks).filter(i=>i.available);return {title:p.title,slug:p.slug,description:p.description,endsAt:p.endsAt,...promotionSettings(p),discount:discountHeadline(items),artworks:items.slice(0,3).map(i=>({id:i.artworkId,title:i.work.title.trim(),image:i.work.imageUrl||i.work.image}))}})},{headers:{"Cache-Control":"no-store"}})}

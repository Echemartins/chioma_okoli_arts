import Link from "next/link";
import {readPromos} from "@/lib/promos";
import {promoState} from "@/lib/promo-rules";
import {PageIntro,ArrowLink} from "@/components/portfolio";
export const dynamic="force-dynamic";
export const metadata={title:"Promo sales"};
export default async function Promos(){const {promos,unavailable}=await readPromos(),active=promos.filter(p=>promoState(p)==="active");return <main id="main-content" className="wrap page-space"><PageIntro index="FROM THE STUDIO" title="Promo sales.">Explore the artist&apos;s current artwork promotions.</PageIntro>{unavailable?<p className="body-copy">Promo sales are temporarily unavailable. Please return shortly.</p>:active.length?active.map(p=><section className="section" key={p._id}><h2>{p.title}</h2><p className="body-copy">{p.description}</p><ArrowLink href={`/promos/${p.slug}`}>Explore the sale</ArrowLink></section>):<p className="body-copy">There are no active promo sales at the moment. <Link className="text-link" href="/selected-works">Explore the portfolio</Link>.</p>}</main>}

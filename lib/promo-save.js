import {NextResponse} from "next/server";
import {isContentEditor} from "@/lib/content-editor";
import dbConnect from "@/lib/mongodb";
import PromoSale from "@/models/PromoSale";
import {readArtworks} from "@/lib/artworks";
import {promoInput,promoSlug,resolvePromoWork,artworkKey,eligiblePromoWork} from "@/lib/promo-rules";
import {serializePromo} from "@/lib/promos";
export async function savePromo(req,id){
  if(!isContentEditor(req))return NextResponse.json({error:"Authorised editor access required"},{status:403});
  if(id&&!/^[a-f0-9]{24}$/i.test(id))return NextResponse.json({error:"Invalid promo ID"},{status:400});
  if(Number(req.headers.get("content-length")||0)>250000)return NextResponse.json({error:"Promo data is too large."},{status:413});
  let body;try{body=await req.json()}catch{return NextResponse.json({error:"Send valid promo data."},{status:400})}
  const parsed=promoInput.safeParse(body);if(!parsed.success)return NextResponse.json({error:parsed.error.issues.map(i=>i.message).join(" ")},{status:400});
  try{
    const {artworks}=await readArtworks({admin:true}),data=parsed.data;
    for(const i of data.items){const w=resolvePromoWork(i.artworkId,artworks);if(!w||w.deleted)return NextResponse.json({error:"A selected artwork no longer exists. Remove it or restore it in Artworks."},{status:400});i.artworkId=artworkKey(w)}
    if(new Set(data.items.map(i=>i.artworkId)).size!==data.items.length)return NextResponse.json({error:"An artwork can appear only once in a promo."},{status:400});
    if(data.heroArtworkId)data.heroArtworkId=artworkKey(resolvePromoWork(data.heroArtworkId,artworks));
    if(data.status==="active"&&!data.items.some(i=>eligiblePromoWork(resolvePromoWork(i.artworkId,artworks))))return NextResponse.json({error:"Publish at least one selected artwork before activating this promo."},{status:400});
    await dbConnect();
    let record=id?await PromoSale.findById(id):new PromoSale();if(!record)return NextResponse.json({error:"Promo not found"},{status:404});
    if(!id){const base=promoSlug(data.title);let slug=base,n=2;while(await PromoSale.exists({slug})){slug=`${base}-${n++}`}record.slug=slug}
    record.set({...data,startsAt:data.startsAt||null,endsAt:data.endsAt||null});await record.save();
    return NextResponse.json({promo:serializePromo(record.toObject())},{status:id?200:201,headers:{"Cache-Control":"no-store"}});
  }catch(e){return NextResponse.json({error:e.code===11000?"That promo name was just used. Please save again.":"Could not save the promo. Your changes have not been confirmed; please retry."},{status:e.code===11000?409:503})}
}

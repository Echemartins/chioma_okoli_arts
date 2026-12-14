import {artworkKey,promoInput} from "./promo-rules.js";
export const firstPromoSlug="end-of-year-sale";
export function initialEndOfYearSale(works){
  const definitions=[
    {id:"68748cc33662d01182313a7d",title:"the waiting",originalPrice:2700,salePrice:1350},
    {id:"68748d7959459aee176330d3",title:"the choir",originalPrice:400,salePrice:280},
    {id:"6874880b142ab03903843eda",title:"4th generation",originalPrice:2700,salePrice:1350},
  ];
  const matched=definitions.map(d=>{const work=works.find(w=>String(w._id)===d.id&&w.title.trim().toLowerCase()===d.title);if(!work||work.deleted||work.archived||work.published===false)throw Error(`Check the artwork record for ${d.title} before creating this sale.`);return {...d,work}});
  const data=promoInput.parse({title:"End of Year Sale",navLabel:"",headline:"Selected original artworks",description:"Own original art. Support an independent artistic practice.",about:"Discover a selection of original artworks at special end-of-year prices. Contact the artist directly to confirm availability, payment, and shipping arrangements for your chosen work.",status:"active",currency:"USD",shippingPolicy:"complimentary-worldwide",certificateIncluded:true,originalWorks:true,shippingNote:"Complimentary worldwide shipping on eligible artworks in this sale. Shipping arrangements are confirmed directly before purchase.",terms:"All prices are in US Dollars. Buyers are responsible for any applicable import duties and taxes. Availability, payment, and shipping arrangements are confirmed directly with the artist.",heroArtworkId:artworkKey(matched[0].work),items:matched.map(d=>({artworkId:artworkKey(d.work),originalPrice:d.originalPrice,salePrice:d.salePrice,available:true}))});
  return {data,referenceUpdates:matched.map(d=>({_id:d.id,title:d.work.title.trim(),previousPrice:d.work.price,price:d.originalPrice}))};
}

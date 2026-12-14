import {createRequire} from "node:module";
import fs from "node:fs/promises";
import mongoose from "mongoose";
import Artwork from "../models/Artwork.js";
import PromoSale from "../models/PromoSale.js";
import {mergeArtworks} from "../lib/artwork-records.js";
import {firstPromoSlug,initialEndOfYearSale} from "../lib/promo-initial.js";
const require=createRequire(import.meta.url);require("@next/env").loadEnvConfig(process.cwd());
try{
  await mongoose.connect(process.env.MONGODB_URI,{serverSelectionTimeoutMS:15000});
  const existing=await PromoSale.findOne({slug:firstPromoSlug}).lean();
  if(existing){console.log("End of Year Sale already exists. Its status, prices and artwork selection were preserved.")}
  else{
    const {data,referenceUpdates}=initialEndOfYearSale(mergeArtworks(await Artwork.find({}).lean()));
    if(!process.argv.includes("--apply"))console.log(JSON.stringify({mode:"review-only",promo:{slug:firstPromoSlug,...data},referenceUpdates},null,2));
    else{
      await PromoSale.init();
      const session=await mongoose.startSession();let created;
      try{await session.withTransaction(async()=>{
        if(await PromoSale.findOne({slug:firstPromoSlug}).session(session))throw Error("The promo was created in another session; no changes applied.");
        for(const change of referenceUpdates){const r=await Artwork.updateOne({_id:change._id},{$set:{price:change.price}},{session,runValidators:true});if(r.matchedCount!==1)throw Error("An artwork record changed; no changes applied.")}
        [created]=await PromoSale.create([{...data,slug:firstPromoSlug,startsAt:null,endsAt:null}],{session});
      })}finally{await session.endSession()}
      await fs.mkdir("tmp/promo-review",{recursive:true});await fs.writeFile("tmp/promo-review/initial-sale-result.json",JSON.stringify({promoId:String(created._id),slug:created.slug,referenceUpdates},null,2));
      console.log(JSON.stringify({created:created.title,slug:created.slug,status:created.status,selectedArtworks:created.items.length,referenceUpdates},null,2));
    }
  }
}catch(e){console.error("Could not create End of Year Sale:",e.code||e.name,e.message?.includes("Check the artwork")?e.message:"");process.exitCode=1}finally{await mongoose.disconnect()}

import fs from "node:fs/promises";
import {createRequire} from "node:module";
import mongoose from "mongoose";
import Artwork from "../models/Artwork.js";
import {mergeArtworks} from "../lib/artwork-records.js";
const require=createRequire(import.meta.url);require("@next/env").loadEnvConfig(process.cwd());
try{
  await mongoose.connect(process.env.MONGODB_URI,{serverSelectionTimeoutMS:15000});
  const documents=await Artwork.find({}).select("title imageUrl price year medium dimensions published archived deleted sourceKey sortOrder").lean();
  const rows=mergeArtworks(documents).map(({_id,slug,title,imageUrl,price,year,medium,dimensions,published,archived,deleted})=>({_id,slug,title,imageUrl,price,year,medium,dimensions,published,archived,deleted}));
  await fs.mkdir("tmp/promo-review",{recursive:true});await fs.writeFile("tmp/promo-review/catalog.json",JSON.stringify(rows,null,2));
  console.log(JSON.stringify(rows.map(({_id,slug,title,price,year,medium,dimensions,published,archived,deleted})=>({_id,slug,title,price,year,medium,dimensions,published,archived,deleted})),null,2));
}catch(e){console.error("Artwork lookup failed:",e.code||e.name);process.exitCode=1}finally{await mongoose.disconnect()}

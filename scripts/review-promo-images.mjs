import fs from "node:fs/promises";
const rows=JSON.parse(await fs.readFile("tmp/promo-review/catalog.json","utf8"));
for(const [title,name] of [["The waiting","waiting"],["The choir","choir"],["4th generation","generation"]]){
  const work=rows.find(w=>w.title.trim().toLowerCase()===title.toLowerCase());
  if(!work)throw Error("Missing "+title);
  if(work.imageUrl.startsWith("/")){await fs.copyFile("public"+work.imageUrl,`tmp/promo-review/${name}.jpg`);continue}
  const r=await fetch(work.imageUrl,{signal:AbortSignal.timeout(20000)});if(!r.ok)throw Error("Could not read artwork image");
  await fs.writeFile(`tmp/promo-review/${name}.jpg`,new Uint8Array(await r.arrayBuffer()));
  console.log("Saved preview for "+work.title.trim());
}

import fs from "node:fs/promises";
const files=[
  ["NotoSans-Regular.ttf","hinted/ttf/NotoSans/NotoSans-Regular.ttf"],
  ["NotoSans-Bold.ttf","hinted/ttf/NotoSans/NotoSans-Bold.ttf"],
  ["LICENSE_NOTO.txt","LICENSE"],
];
for(const [name,source] of files){
  const r=await fetch("https://raw.githubusercontent.com/notofonts/noto-fonts/main/"+source,{signal:AbortSignal.timeout(20000)});
  if(!r.ok)throw Error(`Font download failed: ${r.status}`);
  await fs.writeFile("lib/fonts/"+name,new Uint8Array(await r.arrayBuffer()));
  console.log("Saved "+name);
}

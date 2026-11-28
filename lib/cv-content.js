import {z} from "zod";
const text=(max)=>z.string().trim().max(max).regex(/^[^\x00-\x08\x0b\x0c\x0e-\x1f\x7f]*$/,"Remove unsupported control characters.");
export const cvContentSchema=z.object({
  name:text(120).min(1,"Enter the artist's name."),
  title:text(180),email:z.union([z.literal(""),z.string().trim().email().max(254)]),
  phone:text(180),location:text(300),website:text(300),profile:text(6000),
  sections:z.array(z.object({heading:text(180).min(1,"Give every section a heading."),entries:z.array(z.object({date:text(100),title:text(500).min(1,"Give every entry a title."),details:text(6000)})).min(1,"Add an entry or remove the empty section.").max(100)})).max(30),
}).superRefine((v,ctx)=>{
  if(JSON.stringify(v).length>100000)ctx.addIssue({code:"custom",message:"The CV is too long. Keep the total text under 100,000 characters."});
  if(v.website&&!/^https?:\/\//i.test(v.website))ctx.addIssue({code:"custom",path:["website"],message:"Use a full website URL beginning with https://."});
  if(v.website){try{const u=new URL(v.website);if(!["https:","http:"].includes(u.protocol)||u.username||u.password)throw Error()}catch{ctx.addIssue({code:"custom",path:["website"],message:"Enter a valid public website URL."})}}
});
export function parseCVContent(value){return cvContentSchema.safeParse(value)}

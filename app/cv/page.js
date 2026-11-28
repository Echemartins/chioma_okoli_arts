import {PageIntro} from "@/components/portfolio";
import CVDownloads from "@/components/cv-downloads";
import dbConnect from "@/lib/mongodb";
import ArtistCV from "@/models/ArtistCV";
import {parseCVContent} from "@/lib/cv-content";
export const metadata={title:"CV & Exhibitions"};
export const dynamic="force-dynamic";
async function publishedContent(){
  try{await dbConnect();const record=await ArtistCV.findById("current").select("content origin").lean();if(record?.origin==="editor"){const parsed=parseCVContent(record.content);if(parsed.success)return parsed.data}}
  catch{/* The PDF preview still offers the included CV if storage is unavailable. */}
  return null;
}
export default async function CV(){
  const content=await publishedContent();
  return <main id="main-content" className="wrap page-space"><PageIntro index="PROFESSIONAL JOURNEY" title="CV & exhibitions.">{content?`${content.name} · ${content.title}`:"Chioma Favour Okoli · Contemporary Artist & Curator"}</PageIntro><CVDownloads/>{content?<article className="cv-online"><div className="cv-online-contact">{content.email&&<a className="text-link" href={`mailto:${content.email}`}>{content.email}</a>}{content.phone&&<p>{content.phone}</p>}{content.location&&<p>{content.location}</p>}{content.website&&<a className="text-link" href={content.website} target="_blank" rel="noopener noreferrer">{content.website}</a>}</div>{content.profile&&<p className="body-copy preserve-lines">{content.profile}</p>}{content.sections.map((section,si)=><section className="cv-section section" key={si}><h2>{section.heading}</h2>{section.entries.map((entry,ei)=><div className="cv-row" key={ei}><span>{entry.date}</span><div><h3>{entry.title}</h3>{entry.details&&<p className="note preserve-lines">{entry.details}</p>}</div></div>)}</section>)}</article>:<><p className="note cv-source-note">Explore the artist’s education, exhibitions, curatorial work, and professional experience in the current CV below. You can also open or download the PDF.</p><iframe className="cv-document-preview" src="/api/cv#view=FitH" title="Chioma Favour Okoli — current curriculum vitae"/><p className="note">If the preview does not display on your device, use “View CV PDF” above.</p></>}</main>;
}

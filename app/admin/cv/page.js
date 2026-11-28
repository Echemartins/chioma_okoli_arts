"use client";
import {useEffect,useRef,useState} from "react";
import {FileText,Upload,ExternalLink} from "lucide-react";
import CVContentEditor from "@/components/cv-content-editor";
import {adminFetch} from "@/lib/admin-fetch";
export default function ManageCV(){
  const [current,setCurrent]=useState(null),[file,setFile]=useState(null),[loading,setLoading]=useState(true),[busy,setBusy]=useState(false),[status,setStatus]=useState("");
  const input=useRef(null);
  useEffect(()=>{let active=true;adminFetch("/api/admin/cv").then(async r=>{const d=await r.json();if(!r.ok)throw Error(d.error);if(active)setCurrent(d)}).catch(e=>{if(active)setStatus(e.message||"Could not load CV details.")}).finally(()=>{if(active)setLoading(false)});return()=>{active=false}},[]);
  async function upload(e){e.preventDefault();if(!file)return;setBusy(true);setStatus("");try{
    if(file.size>4*1024*1024)throw Error("Choose a PDF no larger than 4 MB.");
    const data=new FormData();data.append("cv",file);
    const r=await adminFetch("/api/admin/cv",{method:"POST",body:data});
    const d=await r.json();if(!r.ok)throw Error(d.error||"Could not upload the CV.");
    setCurrent(d);setFile(null);if(input.current)input.current.value="";
    setStatus("CV updated. Visitors can now view and download the new PDF.");
  }catch(e){setStatus(e.message||"Could not upload the CV. Please retry.")}finally{setBusy(false)}}
  return <main id="main-content"><p className="eyebrow">PROFESSIONAL PROFILE</p><h1>Artist CV.</h1><p className="body-copy">Edit your CV online, or upload a PDF prepared elsewhere.</p><section className="admin-panel"><h2><FileText size={21} aria-hidden="true"/> Current CV</h2>{loading?<p className="note">Loading CV details…</p>:current&&<><p>{current.filename}</p><p className="note">{current.source==="included"?"CV included with the website.":current.source==="editor"?"Published from the online CV editor.":`Uploaded ${new Date(current.updatedAt).toLocaleDateString("en-GB",{timeZone:"Africa/Lagos"})} · ${Math.ceil(current.size/1024)} KB`}</p></>}<a className="text-link" href="/api/cv" target="_blank" rel="noopener noreferrer">View current CV <ExternalLink size={16} aria-hidden="true"/></a></section><h2>Edit CV online</h2><CVContentEditor onPublished={setCurrent}/><details className="admin-panel cv-upload-alternative"><summary>Upload a PDF instead</summary><form className="cv-upload-form" onSubmit={upload}><label htmlFor="cv-file">New CV PDF</label><p className="note" id="cv-upload-help">PDF only, up to 4 MB. Uploading publishes the replacement immediately.</p><input ref={input} id="cv-file" type="file" accept="application/pdf,.pdf" aria-describedby="cv-upload-help" disabled={busy} onChange={e=>{setFile(e.target.files?.[0]||null);setStatus("")}} required/>{file&&<p className="note">Selected: {file.name}</p>}<button className="primary-button" disabled={!file||busy}><Upload size={17} aria-hidden="true"/>{busy?"Uploading…":"Upload and publish CV"}</button></form></details><p role="status" aria-live="polite" className="note">{status}</p></main>;
}

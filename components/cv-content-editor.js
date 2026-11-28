"use client";
import {useEffect,useRef,useState} from "react";
import {Plus,Trash2,ArrowUp,ArrowDown,Save,Eye,Send} from "lucide-react";
import {adminFetch} from "@/lib/admin-fetch";
const emptyEntry=()=>({date:"",title:"",details:""});
function Reorder({index,count,move,label}){return <><button type="button" className="secondary-button" disabled={index===0} onClick={()=>move(index,index-1)} aria-label={`Move ${label} up`}><ArrowUp size={16}/></button><button type="button" className="secondary-button" disabled={index===count-1} onClick={()=>move(index,index+1)} aria-label={`Move ${label} down`}><ArrowDown size={16}/></button></>}
export default function CVContentEditor({onPublished}){
  const [content,setContent]=useState(null),[busy,setBusy]=useState(""),[status,setStatus]=useState(""),[error,setError]=useState(""),[dirty,setDirty]=useState(false),[preview,setPreview]=useState("");
  const previewUrl=useRef("");
  useEffect(()=>{let active=true;adminFetch("/api/admin/cv/editor").then(async r=>{const d=await r.json();if(!r.ok)throw Error(d.error);if(active){setContent(d.content);if(d.seed)setStatus("Starting draft transcribed from your supplied CV. Review the entries before publishing.")}}).catch(e=>{if(active)setError(e.message||"Could not load the CV draft.")});return()=>{active=false;if(previewUrl.current)URL.revokeObjectURL(previewUrl.current)}},[]);
  useEffect(()=>{if(!dirty)return;const warn=e=>{e.preventDefault();e.returnValue=""};window.addEventListener("beforeunload",warn);return()=>window.removeEventListener("beforeunload",warn)},[dirty]);
  function change(update){setContent(v=>update(v));setDirty(true);setStatus("");setError("");if(previewUrl.current){URL.revokeObjectURL(previewUrl.current);previewUrl.current="";setPreview("")}}
  function field(key,value){change(v=>({...v,[key]:value}))}
  function section(index,update){change(v=>({...v,sections:v.sections.map((s,i)=>i===index?update(s):s)}))}
  function entry(si,ei,key,value){section(si,s=>({...s,entries:s.entries.map((e,i)=>i===ei?{...e,[key]:value}:e)}))}
  function reorder(items,from,to){const result=[...items];result.splice(to,0,result.splice(from,1)[0]);return result}
  async function action(kind){
    setBusy(kind);setError("");setStatus("");
    try{
      const url=kind==="preview"?"/api/admin/cv/preview":"/api/admin/cv/editor";
      const r=await adminFetch(url,{method:kind==="draft"?"PUT":"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({content})});
      if(!r.ok){const d=await r.json();throw Error(d.error||"Could not save the CV.")}
      if(kind==="preview"){
        if(previewUrl.current)URL.revokeObjectURL(previewUrl.current);
        previewUrl.current=URL.createObjectURL(await r.blob());setPreview(previewUrl.current);
        setStatus("Preview ready below. This has not published your changes.");
      }else{
        const d=await r.json();setDirty(false);
        if(kind==="publish"){onPublished(d);setStatus("CV published. The website and downloadable PDF now use these details.")}
        else setStatus("Draft saved. The public CV is unchanged.");
      }
    }catch(e){setError(e.message||"Could not complete the action. Please retry.")}finally{setBusy("")}
  }
  if(!content)return <section className="admin-panel"><p role={error?"alert":"status"}>{error||"Loading CV editor…"}</p>{error&&<button type="button" className="secondary-button" onClick={()=>window.location.reload()}>Reload editor</button>}</section>;
  return <form className="cv-editor" noValidate onSubmit={e=>{e.preventDefault();action("publish")}}>
    <p className="body-copy">Edit the details below, then preview or publish. Saving a draft keeps your changes private. Uploading a PDF separately leaves this draft available for later editing.</p>
    <fieldset disabled={!!busy} className="cv-editor-fields"><legend>Artist profile</legend><div className="cv-editor-profile">{[["name","Artist name",120],["title","Professional title",180],["email","Email",254],["phone","Phone",180],["location","Address or location",300],["website","Website URL",300]].map(([key,label,max])=><label key={key}>{label}<input type={key==="email"?"email":key==="website"?"url":"text"} value={content[key]} onChange={e=>field(key,e.target.value)} maxLength={max} required={key==="name"}/></label>)}</div><label>Profile / introduction<textarea rows={5} maxLength={6000} value={content.profile} onChange={e=>field("profile",e.target.value)}/></label></fieldset>
    <fieldset disabled={!!busy} className="cv-editor-fields"><legend>CV sections</legend>{content.sections.map((s,si)=><details className="cv-editor-section" key={si} open={si===0||undefined}><summary>{s.heading||"New section"} <span className="note">({s.entries.length} entries)</span></summary><div className="cv-editor-section-top"><label>Section heading<input value={s.heading} maxLength={180} required onChange={e=>section(si,s=>({...s,heading:e.target.value}))}/></label><div className="cv-editor-actions"><Reorder index={si} count={content.sections.length} label={`section ${s.heading||si+1}`} move={(from,to)=>change(v=>({...v,sections:reorder(v.sections,from,to)}))}/><button type="button" className="secondary-button" onClick={()=>change(v=>({...v,sections:v.sections.filter((_,i)=>i!==si)}))}><Trash2 size={16}/>Remove section</button></div></div>{s.entries.map((row,ei)=><div className="cv-editor-entry" key={ei}><div className="cv-editor-entry-fields"><label>Date / year<input value={row.date} maxLength={100} onChange={e=>entry(si,ei,"date",e.target.value)}/></label><label>Title / qualification / role<input value={row.title} maxLength={500} required onChange={e=>entry(si,ei,"title",e.target.value)}/></label><label className="cv-editor-entry-details">Details / institution / location<textarea rows={3} maxLength={6000} value={row.details} onChange={e=>entry(si,ei,"details",e.target.value)}/></label></div><div className="cv-editor-actions"><Reorder index={ei} count={s.entries.length} label={`entry ${row.title||ei+1}`} move={(from,to)=>section(si,s=>({...s,entries:reorder(s.entries,from,to)}))}/><button type="button" className="secondary-button" onClick={()=>section(si,s=>({...s,entries:s.entries.filter((_,i)=>i!==ei)}))}><Trash2 size={16}/>Remove entry</button></div></div>)}<button type="button" className="secondary-button" disabled={s.entries.length>=100} onClick={()=>section(si,s=>({...s,entries:[...s.entries,emptyEntry()]}))}><Plus size={16}/>Add entry</button></details>)}<button type="button" className="secondary-button" disabled={content.sections.length>=30} onClick={()=>change(v=>({...v,sections:[...v.sections,{heading:"",entries:[emptyEntry()]}]}))}><Plus size={16}/>Add section</button></fieldset>
    <div className="cv-editor-save"><p className="note">{dirty?"Unsaved changes":"Draft ready"}</p><div className="cv-editor-actions"><button type="button" className="secondary-button" disabled={!!busy} onClick={()=>action("draft")}><Save size={16}/>{busy==="draft"?"Saving…":"Save draft"}</button><button type="button" className="secondary-button" disabled={!!busy} onClick={()=>action("preview")}><Eye size={16}/>{busy==="preview"?"Generating…":"Preview PDF"}</button><button type="submit" className="primary-button" disabled={!!busy}><Send size={16}/>{busy==="publish"?"Publishing…":"Publish CV"}</button></div><p className="note" role="status" aria-live="polite">{status}</p>{error&&<p className="admin-error" role="alert">{error}</p>}</div>
    {preview&&<section className="admin-panel"><h2>Draft PDF preview</h2><a href={preview} target="_blank" rel="noopener noreferrer" className="text-link">Open draft PDF in a new tab</a><iframe src={preview} className="cv-document-preview" title="Unpublished CV draft preview"/></section>}
  </form>;
}

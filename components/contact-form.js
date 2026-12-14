"use client";
import {ArrowUpRight} from "lucide-react";
import WhatsAppIcon from "@/components/whatsapp-icon";
import {useState} from "react";
import Image from "next/image";
import {enquiryMessage,initialEnquiryMessage,whatsappEnquiryUrl} from "@/lib/artwork-enquiry";
export default function ContactForm({context=null,whatsappPhone="",channel="",notice=""}){
 const [state,setState]=useState(""),[busy,setBusy]=useState(false),[sent,setSent]=useState(false);
 const [name,setName]=useState(""),[email,setEmail]=useState(""),[subject,setSubject]=useState(context?"Artwork acquisition":"Exhibition enquiry"),[message,setMessage]=useState(()=>initialEnquiryMessage(context));
 const composed=enquiryMessage({context,name,email,subject,message});
 const whatsapp=whatsappEnquiryUrl(whatsappPhone,composed),waFirst=channel==="whatsapp";
 async function submit(e){e.preventDefault();setBusy(true);setState("");const website=new FormData(e.currentTarget).get("website");try{const r=await fetch("/api/contact",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({name,email,message:composed,website})});if(!r.ok)throw Error();setState("Thank you. Your enquiry has been received. The artist will reply using your email address.");setSent(true)}catch{setState("Your message could not be sent. Please try again, use WhatsApp, or email the artist.")}finally{setBusy(false)}}
 return <form className="contact-form artwork-enquiry-form" onSubmit={submit}>
 {context&&<section className="enquiry-artwork-summary" aria-labelledby="enquiry-artwork-title">{context.image&&<Image src={context.image} alt={context.title} width={140} height={140}/>}<div><p className="eyebrow">YOUR ARTWORK ENQUIRY</p><h2 id="enquiry-artwork-title">{context.title}</h2>{[context.year,context.medium,context.dimensions,context.series].filter(Boolean).map((text,i)=><p key={i}>{text}</p>)}{context.promo&&<p>{context.promo}</p>}{context.price&&<p><strong>{context.price}</strong></p>}<p className="note">Availability and payment arrangements will be confirmed by the artist.</p></div></section>}
 {notice&&<p className="note" role="status">{notice}</p>}
 <p className="note">{waFirst?"Review the prefilled details, add anything you would like to ask, then continue to WhatsApp. Your name and email are optional for WhatsApp.":context?"Your selected artwork details will be included automatically. Send your enquiry here or continue on WhatsApp.":"Send your enquiry using this form, or continue on WhatsApp."}</p>
 <label>Your name<input name="name" value={name} onChange={e=>setName(e.target.value)} required minLength={2} maxLength={120} autoComplete="name"/></label>
 <label>Email address<input name="email" type="email" value={email} onChange={e=>setEmail(e.target.value)} required maxLength={254} autoComplete="email"/></label>
 <label>Enquiry type<select name="subject" value={subject} onChange={e=>setSubject(e.target.value)}>{["Exhibition enquiry","Gallery representation","Residency or collaboration","Museum or institutional partnership","Artwork acquisition","Curatorial opportunity","Press or other enquiry"].map(s=><option key={s}>{s}</option>)}</select></label>
 <label htmlFor="contact-message">Your message<span id="contact-message-help" className="note contact-message-help">{context?"Add your questions about this artwork. You can include your location when asking about shipping.":"Tell me about your enquiry. If relevant, include the dates, location, and a brief description of your project."}</span><textarea id="contact-message" name="message" value={message} onChange={e=>setMessage(e.target.value)} aria-describedby="contact-message-help" required minLength={10} maxLength={4000}/></label>
 <label className="honey" aria-hidden="true">Website<input name="website" tabIndex={-1} autoComplete="off"/></label>
 <div className={"enquiry-submit-actions"+(waFirst?" whatsapp-first":"")}><button disabled={busy||sent} type="submit">{busy?"Sending…":sent?"Enquiry sent":"Send enquiry"}{!busy&&<ArrowUpRight size={18} aria-hidden="true"/>}</button>{whatsapp&&<a className="secondary-button enquiry-whatsapp" href={whatsapp} target="_blank" rel="noopener noreferrer"><WhatsAppIcon size={18} aria-hidden="true"/>Continue on WhatsApp</a>}</div>
 {whatsapp&&<p className="note">WhatsApp opens with your artwork details and message ready to review. Press Send in WhatsApp to share it. This does not submit the website form.</p>}<p role="status" className="note">{state}</p>
 </form>;
}

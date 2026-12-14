import Link from "next/link";
import WhatsAppIcon from "@/components/whatsapp-icon";
import {enquiryPath,enquiryMessage,initialEnquiryMessage,whatsappEnquiryUrl} from "@/lib/artwork-enquiry";
import {WHATSAPP_PHONE} from "@/lib/contact-details";
export default function ArtworkEnquiryActions({context,label="Enquire to purchase"}){
 const whatsapp=whatsappEnquiryUrl(WHATSAPP_PHONE,enquiryMessage({context,message:initialEnquiryMessage(context)}));
 return <div className="artwork-enquiry-actions"><Link className="primary-button" href={enquiryPath(context)}>{label}</Link><a className="secondary-button" href={whatsapp} target="_blank" rel="noopener noreferrer"><WhatsAppIcon size={18} aria-hidden="true"/>Enquire on WhatsApp</a></div>;
}

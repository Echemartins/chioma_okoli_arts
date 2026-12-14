import assert from "node:assert/strict";
const origin="http://127.0.0.1:3110";
async function page(path){const r=await fetch(origin+path);assert.equal(r.status,200);return (await r.text()).replace(/<!--.*?-->/gs,"")}
function whatsapp(html){const href=html.match(/href="(https:\/\/wa\.me\/[^\"]+)"/);assert.ok(href,"WhatsApp handoff exists");return new URL(href[1].replaceAll("&amp;","&"))}
const promo=await page("/promos/end-of-year-sale");assert.ok(promo.includes("/contact?artwork=the-choir&amp;sale=end-of-year-sale"));assert.ok(!promo.includes("channel=whatsapp"));const direct=whatsapp(promo);assert.equal(direct.pathname,"/2348165685370");assert.match(direct.searchParams.get("text"),/Artwork: The waiting/);assert.match(direct.searchParams.get("text"),/Listed sale price: \$1,350/);
const enquiry=await page("/contact?artwork=the-choir&sale=end-of-year-sale&price=999&channel=whatsapp");
assert.match(enquiry,/YOUR ARTWORK ENQUIRY/);assert.match(enquiry,/<option[^>]*selected[^>]*>Artwork acquisition<\/option>/);assert.match(enquiry,/r49far8rimtwoyk2pdk4/);assert.match(enquiry,/2 × 3 ft/);assert.match(enquiry,/Hello Chioma/);
let wa=whatsapp(enquiry),message=wa.searchParams.get("text");assert.equal(wa.pathname,"/2348165685370");assert.match(message,/Artwork: The choir/);assert.match(message,/Listed sale price: \$280/);assert.match(message,/Sale: End of Year Sale/);assert.ok(!message.includes("999"));assert.match(message,/https:\/\/www.chiomaokoliart.com\/selected-works\/the-choir/);
const expired=await page("/contact?artwork=the-choir&sale=no-longer-active");assert.match(expired,/promotional offer is no longer available/);assert.ok(!whatsapp(expired).searchParams.get("text").includes("Listed sale price"));
const legacy=await page("/contact?work=The%20choir&promo=End%20of%20Year%20Sale");assert.match(whatsapp(legacy).searchParams.get("text"),/Listed sale price: \$280/);
const general=await page("/contact");assert.ok(!whatsapp(general).searchParams.get("text").includes("Artwork:"));
const missing=await page("/contact?artwork=missing-work");assert.match(missing,/artwork is no longer listed/);
console.log("Enquiry prefill, live sale price, legacy links, WhatsApp recipient/message, general contact and expired/missing artwork checks passed. No submissions or external messages sent.");

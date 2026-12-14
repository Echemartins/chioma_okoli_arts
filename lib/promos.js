import {cache} from "react";
import dbConnect from "@/lib/mongodb";
import PromoSale from "@/models/PromoSale";
export function serializePromo(p){return {...p,_id:String(p._id),startsAt:p.startsAt?new Date(p.startsAt).toISOString():"",endsAt:p.endsAt?new Date(p.endsAt).toISOString():"",createdAt:p.createdAt?new Date(p.createdAt).toISOString():null,updatedAt:p.updatedAt?new Date(p.updatedAt).toISOString():null}}
export const readPromos=cache(async()=>{try{await dbConnect();return {promos:(await PromoSale.find({}).sort({sortOrder:1,createdAt:-1}).lean()).map(serializePromo),unavailable:false}}catch{return {promos:[],unavailable:true}}});

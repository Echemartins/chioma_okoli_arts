import {NextResponse} from "next/server";
import {isContentEditor} from "@/lib/content-editor";
import {readPromos} from "@/lib/promos";
import {savePromo} from "@/lib/promo-save";
export const dynamic="force-dynamic";
export async function GET(req){if(!isContentEditor(req))return NextResponse.json({error:"Authorised editor access required"},{status:403});const {promos,unavailable}=await readPromos();return unavailable?NextResponse.json({error:"Could not load promo sales. Please retry."},{status:503}):NextResponse.json({promos},{headers:{"Cache-Control":"no-store"}})}
export async function POST(req){return savePromo(req)}

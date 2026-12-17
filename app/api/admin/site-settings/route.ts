import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/admin-auth";
import { getSiteSettings, saveSiteSettings } from "@/lib/site-settings";

export async function GET() {
  if (!await isAdmin()) return NextResponse.json({ok:false},{status:401});
  try { return NextResponse.json({ok:true,settings:await getSiteSettings()}); }
  catch { return NextResponse.json({ok:false,message:"Impossible de charger les réglages."},{status:500}); }
}
export async function PUT(request:Request) {
  if (!await isAdmin()) return NextResponse.json({ok:false},{status:401});
  try {
    const body=await request.json();
    if (!body || typeof body!=="object" || Array.isArray(body)) return NextResponse.json({ok:false,message:"Données invalides."},{status:400});
    const settings=await saveSiteSettings(body);
    return NextResponse.json({ok:true,settings});
  } catch(error) {
    return NextResponse.json({ok:false,message:error instanceof Error?error.message:"Enregistrement impossible."},{status:400});
  }
}

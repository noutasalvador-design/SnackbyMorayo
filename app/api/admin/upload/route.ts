import { NextResponse } from "next/server";
import { put } from "@vercel/blob";
import { isAdmin } from "@/lib/admin-auth";

export const runtime = "nodejs";
export async function POST(request:Request) {
  if (!await isAdmin()) return NextResponse.json({ok:false,message:"Accès refusé."},{status:401});
  if (!process.env.BLOB_READ_WRITE_TOKEN) return NextResponse.json({ok:false,message:"Le stockage photo n’est pas encore configuré dans Vercel (BLOB_READ_WRITE_TOKEN). Les URL d’images restent utilisables."},{status:503});
  try {
    const form=await request.formData();
    const file=form.get("file");
    if (!(file instanceof File)) return NextResponse.json({ok:false,message:"Aucun fichier reçu."},{status:400});
    if (!["image/jpeg","image/png","image/webp","image/avif"].includes(file.type)) return NextResponse.json({ok:false,message:"Formats acceptés : JPG, PNG, WEBP et AVIF."},{status:415});
    if (file.size>5*1024*1024) return NextResponse.json({ok:false,message:"La photo ne doit pas dépasser 5 Mo."},{status:413});
    const safeName=file.name.normalize("NFKD").replace(/[^a-zA-Z0-9._-]+/g,"-").slice(-90) || "photo";
    const blob=await put("snackbymorayo/"+Date.now()+"-"+safeName,file,{access:"public",addRandomSuffix:true});
    return NextResponse.json({ok:true,url:blob.url});
  } catch {
    return NextResponse.json({ok:false,message:"Échec de l’envoi de la photo."},{status:500});
  }
}

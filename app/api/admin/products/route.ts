import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { isAdmin } from "@/lib/admin-auth";

export async function GET() {
  if (!await isAdmin()) return NextResponse.json({ ok: false }, { status: 401 });
  const result = await db.query("select id,name,slug,description,image_url,retail_price_xof,wholesale_price_xof,wholesale_min_quantity,active,sort_order from products order by sort_order,id");
  return NextResponse.json({ ok: true, products: result.rows });
}

export async function POST(request: Request) {
  if (!await isAdmin()) return NextResponse.json({ ok: false }, { status: 401 });
  try {
    const b = await request.json();
    const name = String(b.name || "").trim();
    const slug = String(b.slug || "").trim().toLowerCase();
    const description = String(b.description || "").trim();
    const imageUrl = String(b.image_url || "").trim();
    const retail = b.retail_price_xof === "" || b.retail_price_xof == null ? null : Number(b.retail_price_xof);
    const wholesale = b.wholesale_price_xof === "" || b.wholesale_price_xof == null ? null : Number(b.wholesale_price_xof);
    const minQty = Number(b.wholesale_min_quantity || 12);
    if (!name || !/^[a-z0-9-]+$/.test(slug) || (retail !== null && (!Number.isInteger(retail) || retail < 0)) || (wholesale !== null && (!Number.isInteger(wholesale) || wholesale < 0)) || !Number.isInteger(minQty) || minQty < 1) {
      return NextResponse.json({ ok: false, message: "Vérifie le nom, l’identifiant et les prix." }, { status: 400 });
    }
    const result = await db.query(
      "insert into products(name,slug,description,image_url,retail_price_xof,wholesale_price_xof,wholesale_min_quantity,active,sort_order) values($1,$2,$3,$4,$5,$6,$7,$8,$9) returning *",
      [name,slug,description,imageUrl,retail,wholesale,minQty,b.active !== false,Number(b.sort_order || 0)]
    );
    return NextResponse.json({ ok: true, product: result.rows[0] }, { status: 201 });
  } catch (error) {
    const code = (error as { code?: string })?.code;
    return NextResponse.json({ ok: false, message: code === "23505" ? "Cet identifiant de produit existe déjà." : "Impossible d’enregistrer le produit." }, { status: 400 });
  }
}

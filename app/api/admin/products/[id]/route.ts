import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { isAdmin } from "@/lib/admin-auth";

type Context = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, context: Context) {
  if (!await isAdmin()) return NextResponse.json({ ok: false }, { status: 401 });
  const { id } = await context.params;
  try {
    const b = await request.json();
    const fields = ["name","slug","description","image_url","retail_price_xof","wholesale_price_xof","wholesale_min_quantity","active","sort_order"] as const;
    const values: unknown[] = [];
    const sets: string[] = [];
    for (const field of fields) {
      if (Object.prototype.hasOwnProperty.call(b, field)) {
        values.push(b[field] === "" && (field === "retail_price_xof" || field === "wholesale_price_xof") ? null : b[field]);
        sets.push(field + "=$" + values.length);
      }
    }
    if (!sets.length) return NextResponse.json({ ok: false, message: "Aucune modification reçue." }, { status: 400 });
    values.push(id);
    const result = await db.query("update products set " + sets.join(",") + ",updated_at=now() where id=$" + values.length + " returning *", values);
    if (!result.rowCount) return NextResponse.json({ ok: false, message: "Produit introuvable." }, { status: 404 });
    return NextResponse.json({ ok: true, product: result.rows[0] });
  } catch {
    return NextResponse.json({ ok: false, message: "Modification impossible. Vérifie les données." }, { status: 400 });
  }
}

export async function DELETE(_request: Request, context: Context) {
  if (!await isAdmin()) return NextResponse.json({ ok: false }, { status: 401 });
  const { id } = await context.params;
  const result = await db.query("update products set active=false,updated_at=now() where id=$1 returning id", [id]);
  if (!result.rowCount) return NextResponse.json({ ok: false, message: "Produit introuvable." }, { status: 404 });
  return NextResponse.json({ ok: true });
}

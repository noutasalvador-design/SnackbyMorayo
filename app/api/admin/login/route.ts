import { NextResponse } from "next/server";
import { createAdminSession, verifyAdminPassword } from "@/lib/admin-auth";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");
    const adminEmail = (process.env.ADMIN_EMAIL || "").trim().toLowerCase();
    if (!adminEmail || email !== adminEmail || !verifyAdminPassword(password)) {
      return NextResponse.json({ ok: false, message: "Identifiants incorrects." }, { status: 401 });
    }
    await createAdminSession(adminEmail);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false, message: "Connexion administrateur indisponible." }, { status: 503 });
  }
}

import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { isAdmin } from "@/lib/admin-auth";

export async function GET() {
  if(!await isAdmin()) return NextResponse.json({ok:false},{status:401});
  const result=await db.query("select o.id,o.order_number,o.customer_name,o.customer_phone,o.delivery_address,o.delivery_city,o.order_type,o.status,o.payment_method,o.payment_status,o.total_xof,o.created_at,coalesce(json_agg(json_build_object('name',i.product_name,'quantity',i.quantity,'line_total_xof',i.line_total_xof)) filter(where i.id is not null),'[]') as items from orders o left join order_items i on i.order_id=o.id group by o.id order by o.created_at desc limit 200");
  return NextResponse.json({ok:true,orders:result.rows});
}

export async function PATCH(request:Request) {
  if(!await isAdmin()) return NextResponse.json({ok:false},{status:401});
  try {
    const b=await request.json();
    const id=String(b.id||"");
    const status=String(b.status||"");
    const paymentStatus=b.payment_status===undefined?null:String(b.payment_status);
    const allowed=["pending","confirmed","preparing","ready","out_for_delivery","delivered","cancelled"];
    const payAllowed=["unpaid","pending","paid","failed","refunded"];
    if(!id||!allowed.includes(status)||(paymentStatus!==null&&!payAllowed.includes(paymentStatus))) return NextResponse.json({ok:false,message:"Statut invalide."},{status:400});
    const result=await db.query("update orders set status=$2,payment_status=coalesce($3,payment_status),updated_at=now() where id=$1 returning id,status,payment_status",[id,status,paymentStatus]);
    if(!result.rowCount) return NextResponse.json({ok:false,message:"Commande introuvable."},{status:404});
    return NextResponse.json({ok:true,order:result.rows[0]});
  } catch {return NextResponse.json({ok:false,message:"Mise à jour impossible."},{status:400});}
}

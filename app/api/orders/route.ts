import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { randomUUID } from "node:crypto";

export async function POST(request:Request) {
  let client;
  try {
    const b=await request.json();
    const name=String(b.customer_name||"").trim();
    const phone=String(b.customer_phone||"").trim();
    const address=String(b.delivery_address||"").trim();
    const city=String(b.delivery_city||"").trim();
    const method=String(b.payment_method||"cash_on_delivery");
    const items=Array.isArray(b.items)?b.items:[];
    if(!name||!phone||!address||!city||!items.length||items.length>30||!["saspay","cash_on_delivery","cash_pickup"].includes(method)) {
      return NextResponse.json({ok:false,message:"Informations de commande incomplètes."},{status:400});
    }
    const ids=items.map((x:any)=>String(x.product_id||""));
    if(ids.some((x:string)=>!x)||new Set(ids).size!==ids.length) return NextResponse.json({ok:false,message:"Liste de produits invalide."},{status:400});
    const quantities=items.map((x:any)=>Number(x.quantity));
    if(quantities.some((q:number)=>!Number.isInteger(q)||q<1||q>500)) return NextResponse.json({ok:false,message:"Quantité invalide."},{status:400});
    client=await db.connect();
    await client.query("begin");
    const found=await client.query("select id,name,retail_price_xof,wholesale_price_xof,wholesale_min_quantity from products where id=any($1::uuid[]) and active=true",[ids]);
    if(found.rowCount!==ids.length) {await client.query("rollback");return NextResponse.json({ok:false,message:"Un produit n’est plus disponible."},{status:409});}
    const byId=new Map(found.rows.map((p:any)=>[p.id,p]));
    if(found.rows.some((p:any)=>p.retail_price_xof===null && !(quantities[ids.indexOf(p.id)]>=p.wholesale_min_quantity && p.wholesale_price_xof!==null))) {await client.query("rollback");return NextResponse.json({ok:false,message:"Le prix de l’un des produits doit d’abord être défini par SnackbyMorayo."},{status:409});}
    const lines=items.map((item:any,i:number)=>{
      const p=byId.get(ids[i]) as any; const qty=quantities[i];
      const unit=qty>=p.wholesale_min_quantity&&p.wholesale_price_xof!==null?Number(p.wholesale_price_xof):Number(p.retail_price_xof);
      return {product:p,quantity:qty,unit,line:unit*qty};
    });
    const subtotal=lines.reduce((s:number,x:any)=>s+x.line,0);
    const deliveryFee=0;
    const total=subtotal+deliveryFee;
    const reference="SNACK-"+randomUUID();
    const order=await client.query(
      "insert into orders(customer_name,customer_phone,delivery_address,delivery_city,delivery_note,order_type,payment_method,payment_status,subtotal_xof,delivery_fee_xof,total_xof,event_type,event_date,event_people) values($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14) returning id,order_number,total_xof",
      [name,phone,address,city,String(b.delivery_note||""),String(b.order_type||"retail"),method,method==="saspay"?"pending":"unpaid",subtotal,deliveryFee,total,b.event_type||null,b.event_date||null,b.event_people?Number(b.event_people):null]
    );
    for(const line of lines) await client.query("insert into order_items(order_id,product_id,product_name,quantity,unit_price_xof,line_total_xof) values($1,$2,$3,$4,$5,$6)",[order.rows[0].id,line.product.id,line.product.name,line.quantity,line.unit,line.line]);
    await client.query("commit");
    return NextResponse.json({ok:true,order:order.rows[0],reference},{status:201});
  } catch {
    if(client) await client.query("rollback").catch(()=>{});
    return NextResponse.json({ok:false,message:"Impossible d’enregistrer la commande."},{status:500});
  } finally {client?.release();}
}

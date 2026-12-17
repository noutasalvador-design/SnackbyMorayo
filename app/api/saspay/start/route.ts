import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { db } from "@/lib/db";

const API="https://api.saspay.me/api/v1/checkout-sessions/";

export async function POST(request:Request) {
  const apiKey=process.env.SASPAY_API_KEY;
  if(!apiKey) return NextResponse.json({ok:false,message:"Le paiement mobile n’est pas encore configuré."},{status:503});
  let client;
  try {
    const b=await request.json();
    const orderId=String(b.order_id||"");
    client=await db.connect();
    const order=await client.query("select id,order_number,customer_name,customer_phone,total_xof,payment_method,payment_status from orders where id=$1",[orderId]);
    const o=order.rows[0];
    if(!o||o.payment_method!=="saspay"||o.payment_status!=="pending") return NextResponse.json({ok:false,message:"Commande ou mode de paiement invalide."},{status:404});
    const reference="SNACK-"+randomUUID();
    const tx=await client.query("insert into payment_transactions(order_id,reference,amount_xof,currency,status,payload) values($1,$2,$3,'XOF','pending',$4::jsonb) returning id",[o.id,reference,o.total_xof,JSON.stringify({purpose:"order_payment"})]);
    const origin=(process.env.NEXT_PUBLIC_SITE_URL||"").replace(/\/$/,"");
    if(!origin) return NextResponse.json({ok:false,message:"NEXT_PUBLIC_SITE_URL n’est pas configurée."},{status:503});
    const response=await fetch(API,{method:"POST",headers:{Authorization:"Bearer "+apiKey,"Content-Type":"application/json",Accept:"application/json"},body:JSON.stringify({
      amount:Number(o.total_xof).toFixed(2),currency:"XOF",customer_name:o.customer_name,customer_phone:o.customer_phone,country:"BJ",
      description:"SnackbyMorayo — commande #"+o.order_number,reference,return_url:origin+"/commande/retour",
      metadata:{local_reference:reference,order_id:o.id,purpose:"order_payment"}
    }),cache:"no-store"});
    const result=await response.json().catch(()=>({}));
    const session=result?.data&&typeof result.data==="object"?result.data:result;
    const url=[result?.checkout_url,session?.checkout_url,session?.checkoutUrl,session?.payment_url,session?.url].find((v:any)=>typeof v==="string");
    const sessionId=[result?.id,session?.id,session?.session_id,session?.checkout_session_id].find((v:any)=>typeof v==="string");
    if(!response.ok||typeof url!=="string"||!/^https:\/\//i.test(url)||typeof sessionId!=="string"){
      await client.query("update payment_transactions set status='failed',payload=$2::jsonb where id=$1",[tx.rows[0].id,JSON.stringify({http_status:response.status,provider_response:result})]);
      return NextResponse.json({ok:false,message:"SasPay n’a pas pu créer le paiement. Réessaie ou choisis le paiement à la livraison."},{status:502});
    }
    await client.query("update payment_transactions set provider_session_id=$2,payload=$3::jsonb where id=$1",[tx.rows[0].id,sessionId,JSON.stringify({checkout_session_id:sessionId})]);
    return NextResponse.json({ok:true,checkout_url:url});
  } catch {
    return NextResponse.json({ok:false,message:"Impossible de préparer le paiement SasPay."},{status:502});
  } finally {client?.release();}
}

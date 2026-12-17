import { createHmac,timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function POST(request:Request) {
  const secret=process.env.SASPAY_CALLBACK_SECRET;
  const apiKey=process.env.SASPAY_API_KEY;
  if(!secret||!apiKey) return NextResponse.json({ok:false},{status:503});
  const signature=request.headers.get("X-Webhook-Signature")||"";
  const timestamp=request.headers.get("X-Webhook-Timestamp")||"";
  const eventHeader=request.headers.get("X-Webhook-Event")||"";
  const raw=await request.text();
  if(!/^\d+$/.test(timestamp)||!/^([a-fA-F0-9]{64})$/.test(signature)||!eventHeader) return NextResponse.json({ok:false},{status:401});
  const seconds=Number(timestamp);
  if(!Number.isSafeInteger(seconds)||Math.abs(Math.floor(Date.now()/1000)-seconds)>300) return NextResponse.json({ok:false},{status:401});
  const expected=createHmac("sha256",secret).update(timestamp+"."+raw).digest();
  const received=Buffer.from(signature,"hex");
  if(received.length!==expected.length||!timingSafeEqual(received,expected)) return NextResponse.json({ok:false},{status:401});
  let body:any;try{body=JSON.parse(raw)}catch{return NextResponse.json({ok:false},{status:400})}
  const event=body.event??body.type??eventHeader;
  if(event!==eventHeader) return NextResponse.json({ok:false},{status:400});
  if(event!=="transaction.success") return NextResponse.json({ok:true,ignored:true});
  const data=body.data&&typeof body.data==="object"?body.data:{};
  const nested=data.checkout_session&&typeof data.checkout_session==="object"?data.checkout_session:data;
  const sessionId=nested.checkout_session_id??nested.session_id??nested.checkoutSessionId??nested.checkout_session?.id??(typeof nested.id==="string"&&/^(cs_|sess_|checkout_)/i.test(nested.id)?nested.id:undefined);
  const reference=nested.metadata?.local_reference??nested.metadata?.localReference??data.metadata?.local_reference??data.metadata?.localReference??nested.local_reference??nested.localReference??nested.reference??data.reference;
  if(typeof reference!=="string"&&!sessionId) return NextResponse.json({ok:false},{status:400});
  try {
    const found=typeof reference==="string"
      ? await db.query("select * from payment_transactions where reference=$1 and provider='SasPay' limit 1",[reference])
      : await db.query("select * from payment_transactions where provider_session_id=$1 and provider='SasPay' limit 1",[sessionId]);
    const payment=found.rows[0];
    if(!payment) return NextResponse.json({ok:false,message:"Transaction non corrélée."},{status:503});
    if(sessionId&&payment.provider_session_id&&payment.provider_session_id!==sessionId) return NextResponse.json({ok:false},{status:400});
    const id=payment.provider_session_id||sessionId;
    if(!id) return NextResponse.json({ok:false},{status:503});
    const statusResponse=await fetch("https://api.saspay.me/api/v1/checkout-sessions/"+encodeURIComponent(id)+"/status/",{headers:{Authorization:"Bearer "+apiKey,Accept:"application/json"},cache:"no-store"});
    if(!statusResponse.ok) return NextResponse.json({ok:false},{status:502});
    const statusJson=await statusResponse.json();
    const status=statusJson?.data&&typeof statusJson.data==="object"?statusJson.data:statusJson;
    const normalized=String(status?.status??status?.payment_status??"").toUpperCase();
    const transaction=String(status?.transaction_status??status?.transactionStatus??"").toUpperCase();
    const paid=["PAID","SUCCESS","SUCCEEDED","COMPLETED"].includes(normalized)&&(!transaction||["SUCCESS","SUCCEEDED","COMPLETED","PAID"].includes(transaction));
    if(!paid) return NextResponse.json({ok:true,paid:false});
    const amount=status?.amount??status?.requested_amount??status?.amounts?.requested;
    if(amount===undefined||Number(amount)!==Number(payment.amount_xof)||!Number.isFinite(Number(amount))) return NextResponse.json({ok:false,message:"Montant non conforme."},{status:400});
    if(status?.currency&&String(status.currency).toUpperCase()!=="XOF") return NextResponse.json({ok:false},{status:400});
    const c=await db.connect();
    try {
      await c.query("begin");
      await c.query("update payment_transactions set status='paid',paid_at=coalesce(paid_at,now()),payload=$2::jsonb where id=$1",[payment.id,JSON.stringify({verified_status:status,webhook_event:event})]);
      await c.query("update orders set payment_status='paid',updated_at=now() where id=$1",[payment.order_id]);
      await c.query("commit");
    } catch(e) {await c.query("rollback");throw e} finally {c.release()}
    return NextResponse.json({ok:true,paid:true});
  } catch {
    return NextResponse.json({ok:false},{status:500});
  }
}

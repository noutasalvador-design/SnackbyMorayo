import { db } from "@/lib/db";
import CheckoutForm from "./checkout-form";
export const dynamic="force-dynamic";
export default async function CommanderPage(){
 const result=await db.query("select id,name,retail_price_xof,wholesale_price_xof,wholesale_min_quantity from products where active=true order by sort_order,id");
 return <main style={{minHeight:"100vh",background:"#fff9e9",padding:"35px 18px"}}>
  <div style={{maxWidth:850,margin:"auto"}}><a href="/" style={{color:"#245b34",fontSize:13}}>← Retour à la boutique</a><h1 style={{fontFamily:"Playfair Display",color:"#173d25",fontSize:42}}>Finaliser ma commande</h1><p style={{color:"#68736a",lineHeight:1.7}}>Choisis tes boissons et quantités, puis indique les informations de livraison. Les frais de livraison seront confirmés avant validation.</p><CheckoutForm products={result.rows}/></div>
 </main>;
}

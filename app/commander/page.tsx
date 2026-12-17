import { db } from "@/lib/db";
import CheckoutForm from "./checkout-form";
import ThemeToggle from "../theme-toggle";
export const dynamic="force-dynamic";
export default async function CommanderPage(){
 const result=await db.query("select id,name,retail_price_xof,wholesale_price_xof,wholesale_min_quantity from products where active=true order by sort_order,id");
 return <main className="order-page">
  <div className="order-shell"><div className="order-topbar"><a className="order-back" href="/">← Retour à la boutique</a><ThemeToggle/></div>
   <div className="order-intro"><div className="order-step">SNACKBYMORAYO · COMMANDE EN LIGNE</div><h1>Votre sélection,<br/><em>à votre façon.</em></h1><p>Commandez au détail ou en gros, renseignez votre adresse et votre téléphone, puis envoyez le récapitulatif directement sur WhatsApp.</p><div className="order-perks"><span>À partir de 100 FCFA</span><span>Gros & détail</span><span>Livraison à domicile</span></div></div>
   <CheckoutForm products={result.rows}/>
  </div>
 </main>;
}

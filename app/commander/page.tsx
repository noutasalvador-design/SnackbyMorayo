import { db } from "@/lib/db";
import CheckoutForm from "./checkout-form";
import ThemeToggle from "../theme-toggle";
import { getSiteSettings } from "@/lib/site-settings";
export const dynamic="force-dynamic";
export default async function CommanderPage(){
 const [result,s]=await Promise.all([
  db.query("select id,name,retail_price_xof,wholesale_price_xof,wholesale_min_quantity from products where active=true order by sort_order,id"),
  getSiteSettings()
 ]);
 const style={"--forest":s.color_forest,"--forest2":s.color_forest,"--gold":s.color_gold,"--coral":s.color_coral,"--cream":s.color_cream} as React.CSSProperties;
 return <main className="order-page" style={style}>
  <div className="order-shell"><div className="order-topbar"><a className="order-back" href="/">← Retour à {s.brand_name}</a><ThemeToggle/></div>
   <div className="order-intro"><div className="order-step">{s.brand_name} · COMMANDE EN LIGNE</div><h1>Votre sélection,<br/><em>à votre façon.</em></h1><p>Commandez au détail ou en gros, renseignez votre adresse et votre téléphone, puis envoyez le récapitulatif directement sur WhatsApp.</p><div className="order-perks"><span>{s.hero_price}</span><span>Gros & détail</span><span>Livraison à domicile</span></div></div>
   <CheckoutForm products={result.rows}/>
  </div>
 </main>;
}

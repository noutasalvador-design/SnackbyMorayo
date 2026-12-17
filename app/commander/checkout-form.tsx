"use client";
import {useMemo,useState} from "react";
type Product={id:string;name:string;retail_price_xof:number|null;wholesale_price_xof:number|null;wholesale_min_quantity:number};
export default function CheckoutForm({products,whatsappPhone,settings}:{products:Product[];whatsappPhone:string;settings:Record<string,string>}){
 const [cart,setCart]=useState<Record<string,number>>({});
 const [busy,setBusy]=useState(false);const [error,setError]=useState("");const [done,setDone]=useState("");
 const [form,setForm]=useState({customer_name:"",customer_phone:"",delivery_address:"",delivery_city:"Porto-Novo",delivery_note:"",payment_method:"cash_on_delivery"});
 const chosen=useMemo(()=>products.filter(p=>(cart[p.id]||0)>0).map(p=>{const quantity=cart[p.id];const wholesale=quantity>=p.wholesale_min_quantity&&p.wholesale_price_xof!==null;const unit=wholesale?p.wholesale_price_xof:p.retail_price_xof;return {...p,quantity,wholesale,unit,line:unit===null?0:unit*quantity}}),[products,cart]);
 const total=chosen.reduce((s,p)=>s+p.line,0);
 function set(k:string,v:string){setForm(x=>({...x,[k]:v}))}
 function sendWhatsApp(){
  setError("");
  if(!chosen.length){setError("Ajoute au moins une boisson au panier.");return;}
  if(!form.customer_name.trim()||!form.customer_phone.trim()||!form.delivery_address.trim()){setError("Renseigne ton nom, ton téléphone et ton adresse de livraison.");return;}
  const lines=chosen.map(p=>"- "+p.name+" : "+p.quantity+" unité(s)"+(p.wholesale?" (tarif de gros)":"")+(p.unit===null?" (prix à confirmer)":" — "+p.line.toLocaleString("fr-FR")+" FCFA"));
  const message=["Bonjour "+settings.brand_name+", je souhaite passer une commande.","","PRODUITS :",...lines,"","INFORMATIONS CLIENT :","Nom : "+form.customer_name,"Téléphone : "+form.customer_phone,"Ville : "+form.delivery_city,"Adresse de livraison : "+form.delivery_address,"Précisions / événement : "+(form.delivery_note||"Aucune"),"Mode de paiement souhaité : "+(form.payment_method==="cash_on_delivery"?"À la livraison":form.payment_method==="cash_pickup"?"Au retrait":"Mobile Money via SasPay"),"","Sous-total indicatif : "+(chosen.some(p=>p.unit===null)?"À confirmer":total.toLocaleString("fr-FR")+" FCFA"),"Merci de confirmer la disponibilité, le tarif définitif et les frais de livraison."].join("\n");
  window.open("https://wa.me/"+(whatsappPhone||"2290159778619").replace(/\\D/g,"")+"?text="+encodeURIComponent(message),"_blank","noopener,noreferrer");
 }
 async function submit(e:React.FormEvent){e.preventDefault();setBusy(true);setError("");setDone("");try{
  if(!chosen.length)throw new Error("Ajoute au moins une boisson au panier.");
  if(chosen.some(p=>p.unit===null))throw new Error("Le prix d’un produit doit être confirmé avant l’enregistrement en ligne. Utilise WhatsApp pour demander le tarif.");
  const r=await fetch("/api/orders",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({...form,order_type:chosen.some(p=>p.wholesale)?"wholesale":"retail",items:chosen.map(p=>({product_id:p.id,quantity:p.quantity}))})});
  const d=await r.json();if(!r.ok)throw new Error(d.message||"Commande impossible.");
  if(form.payment_method==="saspay"){
   const pay=await fetch("/api/saspay/start",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({order_id:d.order.id})});
   const pd=await pay.json();if(!pay.ok)throw new Error(pd.message||"Paiement indisponible.");
   window.location.assign(pd.checkout_url);return;
  }
  setDone("Commande #"+d.order.order_number+" enregistrée. "+settings.brand_name+" te contactera pour confirmer la disponibilité et les frais de livraison.");setCart({});
 }catch(e){setError(e instanceof Error?e.message:"Une erreur est survenue.");}finally{setBusy(false)}}
 return <form onSubmit={submit} className="order-form">
  <section className="order-card"><div className="order-step">ÉTAPE 01</div><h2>{settings.checkout_step1_title}</h2><p className="order-help">{settings.checkout_step1_help}</p>
   <div className="order-products">{products.map(p=><div className="order-product" key={p.id}><div><strong>{p.name}</strong><small>{p.retail_price_xof===null?"Tarif communiqué à la confirmation":Number(p.retail_price_xof).toLocaleString("fr-FR")+" FCFA / unité"}{p.wholesale_min_quantity>1?" · Tarif de gros selon quantité":""}</small></div><label className="quantity-control"><span>{settings.checkout_qty_label}</span><input aria-label={"Quantité "+p.name} type="number" min="0" max="500" value={cart[p.id]||0} onChange={e=>setCart(x=>({...x,[p.id]:Math.max(0,Number(e.target.value))}))}/></label></div>)}</div>
   <div className="order-total"><span>{settings.checkout_total_label}</span><strong>{chosen.some(p=>p.unit===null)?"À confirmer":total.toLocaleString("fr-FR")+" FCFA"}</strong></div><p className="order-fineprint">{settings.checkout_delivery_note}</p>
  </section>
  <section className="order-card"><div className="order-step">ÉTAPE 02</div><h2>{settings.checkout_step2_title}</h2><p className="order-help">{settings.checkout_step2_help}</p>
   <div className="checkout-fields"><label>{settings.checkout_name_label}<input required autoComplete="name" value={form.customer_name} onChange={e=>set("customer_name",e.target.value)} placeholder="Votre nom"/></label><label>{settings.checkout_phone_label}<input required type="tel" autoComplete="tel" value={form.customer_phone} onChange={e=>set("customer_phone",e.target.value)} placeholder="Ex. 01 XX XX XX XX"/></label><label>{settings.checkout_city_label}<select value={form.delivery_city} onChange={e=>set("delivery_city",e.target.value)}><option>Porto-Novo</option><option>Cotonou</option><option>Environs</option></select></label><label>{settings.checkout_address_label}<input required autoComplete="street-address" value={form.delivery_address} onChange={e=>set("delivery_address",e.target.value)} placeholder="Quartier, rue, repère…"/></label><label className="wide">{settings.checkout_note_label}<textarea value={form.delivery_note} onChange={e=>set("delivery_note",e.target.value)} placeholder={settings.checkout_note_placeholder}/></label></div>
  </section>
  <section className="order-card"><div className="order-step">ÉTAPE 03</div><h2>{settings.checkout_step3_title}</h2><p className="order-help">{settings.checkout_step3_help}</p>
   <div className="payment-options"><label><input type="radio" checked={form.payment_method==="cash_on_delivery"} onChange={()=>set("payment_method","cash_on_delivery")}/> {settings.checkout_cash_delivery}</label><label><input type="radio" checked={form.payment_method==="cash_pickup"} onChange={()=>set("payment_method","cash_pickup")}/> {settings.checkout_cash_pickup}</label><label><input type="radio" checked={form.payment_method==="saspay"} onChange={()=>set("payment_method","saspay")}/> {settings.checkout_saspay}</label></div>
  </section>
  {error&&<p role="alert" className="order-error">{error}</p>}{done&&<p role="status" className="order-success">{done}</p>}
  <button type="button" className="order-whatsapp" onClick={sendWhatsApp} disabled={!chosen.length}>{settings.checkout_whatsapp_button} <span>↗</span></button>
  <button className="order-submit" disabled={busy||!chosen.length}>{busy?"Traitement…":form.payment_method==="saspay"?settings.checkout_saspay_button+" · "+total.toLocaleString("fr-FR")+" FCFA" :settings.checkout_submit_button}</button>
  <p className="order-privacy">{settings.checkout_privacy}</p>
 </form>;
}

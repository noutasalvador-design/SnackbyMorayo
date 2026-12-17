"use client";
import {useMemo,useState} from "react";
type Product={id:string;name:string;retail_price_xof:number|null;wholesale_price_xof:number|null;wholesale_min_quantity:number};
export default function CheckoutForm({products}:{products:Product[]}){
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
  const message=["Bonjour SnackbyMorayo, je souhaite passer une commande.","","PRODUITS :",...lines,"","INFORMATIONS CLIENT :","Nom : "+form.customer_name,"Téléphone : "+form.customer_phone,"Ville : "+form.delivery_city,"Adresse de livraison : "+form.delivery_address,"Précisions / événement : "+(form.delivery_note||"Aucune"),"Mode de paiement souhaité : "+(form.payment_method==="cash_on_delivery"?"À la livraison":form.payment_method==="cash_pickup"?"Au retrait":"Mobile Money via SasPay"),"","Sous-total indicatif : "+(chosen.some(p=>p.unit===null)?"À confirmer":total.toLocaleString("fr-FR")+" FCFA"),"Merci de confirmer la disponibilité, le tarif définitif et les frais de livraison."].join("\n");
  window.open("https://wa.me/2290159778619?text="+encodeURIComponent(message),"_blank","noopener,noreferrer");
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
  setDone("Commande #"+d.order.order_number+" enregistrée. SnackbyMorayo te contactera pour confirmer la disponibilité et les frais de livraison.");setCart({});
 }catch(e){setError(e instanceof Error?e.message:"Une erreur est survenue.");}finally{setBusy(false)}}
 return <form onSubmit={submit} className="order-form">
  <section className="order-card"><div className="order-step">ÉTAPE 01</div><h2>Composez votre panier</h2><p className="order-help">Choisissez vos boissons et indiquez les quantités souhaitées, à l’unité ou en grande quantité.</p>
   <div className="order-products">{products.map(p=><div className="order-product" key={p.id}><div><strong>{p.name}</strong><small>{p.retail_price_xof===null?"Tarif communiqué à la confirmation":Number(p.retail_price_xof).toLocaleString("fr-FR")+" FCFA / unité"}{p.wholesale_min_quantity>1?" · Tarif de gros selon quantité":""}</small></div><label className="quantity-control"><span>Qté</span><input aria-label={"Quantité "+p.name} type="number" min="0" max="500" value={cart[p.id]||0} onChange={e=>setCart(x=>({...x,[p.id]:Math.max(0,Number(e.target.value))}))}/></label></div>)}</div>
   <div className="order-total"><span>Sous-total indicatif</span><strong>{chosen.some(p=>p.unit===null)?"À confirmer":total.toLocaleString("fr-FR")+" FCFA"}</strong></div><p className="order-fineprint">Les tarifs de gros s’appliquent selon les seuils définis pour chaque boisson. Les frais de livraison sont calculés séparément.</p>
  </section>
  <section className="order-card"><div className="order-step">ÉTAPE 02</div><h2>Où vous livrer ?</h2><p className="order-help">Laissez vos coordonnées pour que l’équipe puisse vous joindre et préparer la livraison.</p>
   <div className="checkout-fields"><label>Nom complet<input required autoComplete="name" value={form.customer_name} onChange={e=>set("customer_name",e.target.value)} placeholder="Votre nom"/></label><label>Numéro de téléphone<input required type="tel" autoComplete="tel" value={form.customer_phone} onChange={e=>set("customer_phone",e.target.value)} placeholder="Ex. 01 XX XX XX XX"/></label><label>Ville<select value={form.delivery_city} onChange={e=>set("delivery_city",e.target.value)}><option>Porto-Novo</option><option>Cotonou</option><option>Environs</option></select></label><label>Adresse de livraison<input required autoComplete="street-address" value={form.delivery_address} onChange={e=>set("delivery_address",e.target.value)} placeholder="Quartier, rue, repère…"/></label><label className="wide">Précisions, date ou type d’événement (facultatif)<textarea value={form.delivery_note} onChange={e=>set("delivery_note",e.target.value)} placeholder="Ex. commande pour anniversaire, cérémonie, date souhaitée, consignes…"/></label></div>
  </section>
  <section className="order-card"><div className="order-step">ÉTAPE 03</div><h2>Mode de paiement</h2><p className="order-help">Choisissez le mode qui vous convient. La confirmation finale se fait avec SnackbyMorayo.</p>
   <div className="payment-options"><label><input type="radio" checked={form.payment_method==="cash_on_delivery"} onChange={()=>set("payment_method","cash_on_delivery")}/> Paiement à la livraison</label><label><input type="radio" checked={form.payment_method==="cash_pickup"} onChange={()=>set("payment_method","cash_pickup")}/> Paiement au retrait</label><label><input type="radio" checked={form.payment_method==="saspay"} onChange={()=>set("payment_method","saspay")}/> Mobile Money via SasPay</label></div>
  </section>
  {error&&<p role="alert" className="order-error">{error}</p>}{done&&<p role="status" className="order-success">{done}</p>}
  <button type="button" className="order-whatsapp" onClick={sendWhatsApp} disabled={!chosen.length}>Envoyer ma commande sur WhatsApp <span>↗</span></button>
  <button className="order-submit" disabled={busy||!chosen.length}>{busy?"Traitement…":form.payment_method==="saspay"?"Continuer vers SasPay · "+total.toLocaleString("fr-FR")+" FCFA":"Enregistrer ma commande"}</button>
  <p className="order-privacy">En envoyant votre demande, vous autorisez SnackbyMorayo à vous contacter au sujet de cette commande.</p>
 </form>;
}

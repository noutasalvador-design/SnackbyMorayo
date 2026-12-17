"use client";
import {useMemo,useState} from "react";
type Product={id:string;name:string;retail_price_xof:number|null;wholesale_price_xof:number|null;wholesale_min_quantity:number};
export default function CheckoutForm({products}:{products:Product[]}){
 const [cart,setCart]=useState<Record<string,number>>({});
 const [busy,setBusy]=useState(false);const [error,setError]=useState("");const [done,setDone]=useState("");
 const [form,setForm]=useState({customer_name:"",customer_phone:"",delivery_address:"",delivery_city:"Porto-Novo",delivery_note:"",payment_method:"cash_on_delivery",order_type:"retail"});
 const chosen=useMemo(()=>products.filter(p=>(cart[p.id]||0)>0).map(p=>{const quantity=cart[p.id];const unit=quantity>=p.wholesale_min_quantity&&p.wholesale_price_xof!==null?p.wholesale_price_xof:p.retail_price_xof;return {...p,quantity,unit,line:unit===null?0:unit*quantity}}),[products,cart]);
 const total=chosen.reduce((s,p)=>s+p.line,0);
 function set(k:string,v:string){setForm(x=>({...x,[k]:v}))}
 function sendWhatsApp(){
  if(!chosen.length){setError("Ajoute au moins une boisson au panier.");return;}
  if(!form.customer_name.trim()||!form.customer_phone.trim()||!form.delivery_address.trim()){setError("Renseigne ton nom, ton téléphone et ton adresse de livraison.");return;}
  const lines=chosen.map(p=>"- "+p.name+" : "+p.quantity+" unité(s)"+(p.unit===null?" (prix à confirmer)":" — "+p.line.toLocaleString("fr-FR")+" FCFA"));
  const message=["Bonjour SnackbyMorayo, je souhaite passer une commande.", "", "PRODUITS :", ...lines, "", "INFORMATIONS CLIENT :", "Nom : "+form.customer_name, "Téléphone : "+form.customer_phone, "Ville : "+form.delivery_city, "Adresse de livraison : "+form.delivery_address, "Précisions : "+(form.delivery_note||"Aucune"), "", "Merci de me confirmer la disponibilité, le montant et les frais de livraison."].join("\\n");
  window.open("https://wa.me/2290159778619?text="+encodeURIComponent(message),"_blank","noopener,noreferrer");
 }
 async function submit(e:React.FormEvent){e.preventDefault();setBusy(true);setError("");setDone("");try{
  if(!chosen.length)throw new Error("Ajoute au moins une boisson au panier.");
  if(chosen.some(p=>p.unit===null))throw new Error("Le prix de l’un des produits doit d’abord être confirmé par SnackbyMorayo.");
  const r=await fetch("/api/orders",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({...form,order_type:chosen.some(p=>p.quantity>=p.wholesale_min_quantity&&p.wholesale_price_xof!==null)?"wholesale":"retail",items:chosen.map(p=>({product_id:p.id,quantity:p.quantity}))})});
  const d=await r.json();if(!r.ok)throw new Error(d.message||"Commande impossible.");
  if(form.payment_method==="saspay"){
   const pay=await fetch("/api/saspay/start",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({order_id:d.order.id})});
   const pd=await pay.json();if(!pay.ok)throw new Error(pd.message||"Paiement indisponible.");
   window.location.assign(pd.checkout_url);return;
  }
  setDone("Commande #"+d.order.order_number+" enregistrée. SnackbyMorayo te contactera pour confirmer la disponibilité et les frais de livraison.");
  setCart({});
 }catch(e){setError(e instanceof Error?e.message:"Une erreur est survenue.");}finally{setBusy(false)}}
 const input:React.CSSProperties={width:"100%",padding:12,border:"1px solid #e8e8dc",borderRadius:9,marginTop:6};
 return <form onSubmit={submit} style={{display:"grid",gap:18}}>
  <section style={card}><h2 style={h}>1. Choisir les boissons</h2>{products.map(p=><div key={p.id} style={{display:"flex",justifyContent:"space-between",gap:12,alignItems:"center",padding:"11px 0",borderBottom:"1px solid #eee"}}><div><strong>{p.name}</strong><div style={{fontSize:12,color:"#68736a"}}>{p.retail_price_xof===null?"Prix à confirmer":Number(p.retail_price_xof).toLocaleString("fr-FR")+" FCFA / unité"}</div></div><input aria-label={"Quantité "+p.name} type="number" min="0" max="500" value={cart[p.id]||0} onChange={e=>setCart(x=>({...x,[p.id]:Math.max(0,Number(e.target.value))}))} style={{...input,width:90,margin:0}}/></div>)}<p style={{textAlign:"right",fontWeight:800,color:"#b83a31"}}>Sous-total : {total.toLocaleString("fr-FR")} FCFA</p><p style={{fontSize:11,color:"#68736a"}}>Le tarif de gros s’applique automatiquement lorsque la quantité minimale configurée pour le produit est atteinte. Livraison non incluse.</p></section>
  <section style={card}><h2 style={h}>2. Informations de livraison</h2><div className="checkout-fields"><label>Nom complet<input required value={form.customer_name} onChange={e=>set("customer_name",e.target.value)} style={input}/></label><label>Téléphone<input required value={form.customer_phone} onChange={e=>set("customer_phone",e.target.value)} style={input}/></label><label>Ville<select value={form.delivery_city} onChange={e=>set("delivery_city",e.target.value)} style={input}><option>Porto-Novo</option><option>Cotonou</option><option>Environs</option></select></label><label>Adresse<input required value={form.delivery_address} onChange={e=>set("delivery_address",e.target.value)} style={input}/></label><label className="wide">Précisions<textarea value={form.delivery_note} onChange={e=>set("delivery_note",e.target.value)} style={{...input,minHeight:75}}/></label></div></section>
  <section style={card}><h2 style={h}>3. Paiement</h2><label style={choice}><input type="radio" checked={form.payment_method==="saspay"} onChange={()=>set("payment_method","saspay")}/> Mobile Money via SasPay</label><label style={choice}><input type="radio" checked={form.payment_method==="cash_on_delivery"} onChange={()=>set("payment_method","cash_on_delivery")}/> Paiement à la livraison</label><label style={choice}><input type="radio" checked={form.payment_method==="cash_pickup"} onChange={()=>set("payment_method","cash_pickup")}/> Paiement au retrait</label></section>
  {error&&<p role="alert" style={{color:"#b83a31"}}>{error}</p>}{done&&<p role="status" style={{background:"#eaf4e4",padding:14,borderRadius:10,color:"#245b34"}}>{done}</p>}
  <button type="button" className="btn" onClick={sendWhatsApp} disabled={!chosen.length} style={{background:"#1d9b61"}}>Envoyer ma commande sur WhatsApp ↗</button>\n  <button className="btn" disabled={busy||!chosen.length}>{busy?"Traitement…":form.payment_method==="saspay"?"Continuer vers SasPay · "+total.toLocaleString("fr-FR")+" FCFA":"Confirmer ma commande"}</button>
  <style>{`.checkout-fields{display:grid;grid-template-columns:1fr 1fr;gap:13px}.checkout-fields label{font-size:12px;font-weight:700;color:#173d25}.checkout-fields .wide{grid-column:1/-1}@media(max-width:600px){.checkout-fields{grid-template-columns:1fr}.checkout-fields .wide{grid-column:auto}}`}</style>
 </form>;
}
const card:React.CSSProperties={background:"#fff",padding:22,borderRadius:16,border:"1px solid #e8e8dc"};
const h:React.CSSProperties={fontFamily:"Playfair Display",color:"#173d25",marginTop:0};
const choice:React.CSSProperties={display:"flex",gap:10,alignItems:"center",padding:"10px 0",fontSize:14};

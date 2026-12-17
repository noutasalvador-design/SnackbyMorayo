"use client";
import { useState } from "react";

type Product={id:string;name:string;slug:string;description:string;image_url:string;retail_price_xof:number|null;wholesale_price_xof:number|null;wholesale_min_quantity:number;active:boolean;sort_order:number};
const empty={name:"",slug:"",description:"",image_url:"",retail_price_xof:"",wholesale_price_xof:"",wholesale_min_quantity:12,active:true,sort_order:10};
export default function ProductManager({initial}:{initial:Product[]}) {
  const [items,setItems]=useState(initial);
  const [form,setForm]=useState<any>(empty);
  const [editing,setEditing]=useState<string|null>(null);
  const [message,setMessage]=useState("");
  const [busy,setBusy]=useState(false);
  const update=(k:string,v:any)=>setForm((p:any)=>({...p,[k]:v}));
  async function save(e:React.FormEvent){e.preventDefault();setBusy(true);setMessage("");try{
    const url=editing?"/api/admin/products/"+editing:"/api/admin/products";
    const r=await fetch(url,{method:editing?"PATCH":"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(form)});
    const d=await r.json();if(!r.ok)throw new Error(d.message||"Enregistrement impossible.");
    if(editing)setItems(p=>p.map(x=>x.id===editing?d.product:x));else setItems(p=>[...p,d.product]);
    setForm(empty);setEditing(null);setMessage("Produit enregistré.");
  }catch(e){setMessage(e instanceof Error?e.message:"Erreur.");}finally{setBusy(false);}}
  async function uploadPhoto(file?:File){if(!file)return;setMessage("Envoi de la photo…");const body=new FormData();body.set("file",file);try{const r=await fetch("/api/admin/upload",{method:"POST",body});const d=await r.json();if(!r.ok)throw new Error(d.message||"Envoi impossible.");update("image_url",d.url);setMessage("Photo envoyée. Enregistre le produit pour publier.");}catch(e){setMessage(e instanceof Error?e.message:"Envoi impossible.");}}
  function edit(p:Product){setEditing(p.id);setForm({...p,retail_price_xof:p.retail_price_xof??"",wholesale_price_xof:p.wholesale_price_xof??""});window.scrollTo({top:0,behavior:"smooth"});}
  async function toggle(p:Product){const r=await fetch("/api/admin/products/"+p.id,{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify({active:!p.active})});const d=await r.json();if(r.ok)setItems(xs=>xs.map(x=>x.id===p.id?d.product:x));}
  async function hide(p:Product){if(!confirm("Désactiver ce produit ?"))return;const r=await fetch("/api/admin/products/"+p.id,{method:"DELETE"});if(r.ok)setItems(xs=>xs.map(x=>x.id===p.id?{...x,active:false}:x));}
  return <div style={{display:"grid",gap:24}}>
    <form onSubmit={save} style={panel}>
      <h2 style={heading}>{editing?"Modifier le produit":"Ajouter un produit"}</h2>
      <div className="admin-fields">
        <label>Nom<input required value={form.name} onChange={e=>update("name",e.target.value)}/></label>
        <label>Identifiant URL<input required pattern="[a-z0-9-]+" value={form.slug} onChange={e=>update("slug",e.target.value)} placeholder="jus-ananas"/></label>
        <label className="wide">Description<textarea value={form.description} onChange={e=>update("description",e.target.value)}/></label>
        <label className="wide">Photo du produit<input value={form.image_url} onChange={e=>update("image_url",e.target.value)} placeholder="Colle une URL d’image ou téléverse une photo"/><input type="file" accept="image/jpeg,image/png,image/webp,image/avif" onChange={e=>uploadPhoto(e.target.files?.[0])}/>{form.image_url&&<img src={form.image_url} alt="Aperçu du produit" style={{width:150,height:110,objectFit:"cover",borderRadius:10,marginTop:8}}/>}</label>
        <label>Prix détail (FCFA)<input type="number" min="0" value={form.retail_price_xof} onChange={e=>update("retail_price_xof",e.target.value===""?"":Number(e.target.value))}/></label>
        <label>Prix gros (FCFA)<input type="number" min="0" value={form.wholesale_price_xof} onChange={e=>update("wholesale_price_xof",e.target.value)}/></label>
        <label>Quantité minimum gros<input type="number" min="1" value={form.wholesale_min_quantity} onChange={e=>update("wholesale_min_quantity",Number(e.target.value))}/></label>
        <label>Ordre d’affichage<input type="number" value={form.sort_order} onChange={e=>update("sort_order",Number(e.target.value))}/></label>
      </div>
      <div style={{display:"flex",gap:10,alignItems:"center",marginTop:16,flexWrap:"wrap"}}><button className="btn" disabled={busy}>{busy?"Enregistrement…":editing?"Enregistrer les changements":"Ajouter au catalogue"}</button>{editing&&<button type="button" className="smallbtn" onClick={()=>{setEditing(null);setForm(empty)}}>Annuler</button>}{message&&<span style={{fontSize:13,color:"#245b34"}}>{message}</span>}</div>
    </form>
    <section style={panel}><h2 style={heading}>Catalogue ({items.length})</h2><div style={{display:"grid",gap:12}}>{items.map(p=><article key={p.id} style={{display:"grid",gridTemplateColumns:"76px 1fr auto",gap:14,alignItems:"center",padding:"12px 0",borderBottom:"1px solid #e8e8dc"}}><img src={p.image_url} alt="" style={{width:76,height:66,objectFit:"cover",borderRadius:10,background:"#edf2df"}}/><div><strong>{p.name}</strong><div style={{fontSize:12,color:"#68736a",marginTop:4}}>{p.retail_price_xof===null?"Prix à confirmer":p.retail_price_xof.toLocaleString("fr-FR")+" FCFA"} · {p.active?"Actif":"Désactivé"}</div></div><div style={{display:"flex",gap:6,flexWrap:"wrap",justifyContent:"flex-end"}}><button className="smallbtn" onClick={()=>edit(p)}>Modifier</button><button className="smallbtn" onClick={()=>toggle(p)}>{p.active?"Désactiver":"Activer"}</button><button className="smallbtn" onClick={()=>hide(p)}>Masquer</button></div></article>)}</div></section>
  </div>;
}
const panel:React.CSSProperties={background:"#fff",padding:22,borderRadius:16,border:"1px solid #e8e8dc"};
const heading:React.CSSProperties={fontFamily:"Playfair Display",color:"#173d25",margin:"0 0 18px"};

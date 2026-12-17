"use client";
import { useEffect, useState } from "react";

type Settings=Record<string,string>;
const groups:{title:string;description:string;fields:{key:string;label:string;type?:"image"|"color"|"textarea"}[]}[]=[
 {title:"Identité et navigation",description:"Nom de la marque, bandeau supérieur et liens du menu.",fields:[
  {key:"brand_name",label:"Nom de la boutique"},{key:"brand_tag",label:"Signature sous le nom"},{key:"top_line",label:"Bandeau supérieur",type:"textarea"},
  {key:"nav_home",label:"Menu : accueil"},{key:"nav_catalog",label:"Menu : catalogue"},{key:"nav_bulk",label:"Menu : commandes en gros"},{key:"nav_events",label:"Menu : événements"},{key:"nav_delivery",label:"Menu : livraison"},{key:"nav_order",label:"Menu : commander"}]},
 {title:"Accueil et bannière principale",description:"Tous les textes et la grande photo du premier écran.",fields:[
  {key:"hero_eyebrow",label:"Petit titre"},{key:"hero_title",label:"Titre principal — première partie"},{key:"hero_highlight",label:"Titre principal — partie mise en valeur"},{key:"hero_description",label:"Description",type:"textarea"},
  {key:"hero_cta_catalog",label:"Bouton catalogue"},{key:"hero_cta_order",label:"Bouton commande"},{key:"hero_price",label:"Texte du prix d’appel"},{key:"hero_image",label:"Photo principale",type:"image"}]},
 {title:"Catalogue",description:"Présentation du catalogue. Les produits, prix et photos individuelles se gèrent dans l’onglet Catalogue.",fields:[
  {key:"catalog_eyebrow",label:"Petit titre"},{key:"catalog_title",label:"Titre"},{key:"catalog_description",label:"Description",type:"textarea"},{key:"catalog_notice",label:"Note sous les produits",type:"textarea"}]},
 {title:"Commandes en gros",description:"Textes et bouton de la section dédiée aux commandes en quantité.",fields:[
  {key:"bulk_eyebrow",label:"Petit titre"},{key:"bulk_title",label:"Titre"},{key:"bulk_description",label:"Description",type:"textarea"},{key:"bulk_detail",label:"Ligne complémentaire"},{key:"bulk_cta",label:"Texte du bouton"}]},
 {title:"Fêtes et cérémonies",description:"Contenu et photo de la section événements.",fields:[
  {key:"event_eyebrow",label:"Petit titre"},{key:"event_title",label:"Titre"},{key:"event_description",label:"Description",type:"textarea"},{key:"event_highlight",label:"Phrase mise en avant"},{key:"event_cta",label:"Texte du bouton"},{key:"event_side_title",label:"Titre du bloc secondaire"},{key:"event_side_description",label:"Texte du bloc secondaire",type:"textarea"},{key:"event_image",label:"Photo de la section (facultative)",type:"image"}]},
 {title:"Livraison",description:"Informations affichées sur les zones et le service de livraison.",fields:[
  {key:"delivery_eyebrow",label:"Petit titre"},{key:"delivery_title",label:"Titre"},{key:"delivery_description",label:"Description",type:"textarea"},{key:"delivery_zones",label:"Zones desservies"},{key:"delivery_cta",label:"Texte du bouton"}]},
 {title:"Les quatre engagements",description:"Titres et descriptions des quatre blocs illustrés.",fields:[
  {key:"feature1_title",label:"Bloc 1 — titre"},{key:"feature1_description",label:"Bloc 1 — description",type:"textarea"},{key:"feature2_title",label:"Bloc 2 — titre"},{key:"feature2_description",label:"Bloc 2 — description",type:"textarea"},
  {key:"feature3_title",label:"Bloc 3 — titre"},{key:"feature3_description",label:"Bloc 3 — description",type:"textarea"},{key:"feature4_title",label:"Bloc 4 — titre"},{key:"feature4_description",label:"Bloc 4 — description",type:"textarea"}]},
 {title:"Pied de page et contacts",description:"Coordonnées utilisées sur la page et les boutons WhatsApp.",fields:[
  {key:"footer_description",label:"Texte de présentation",type:"textarea"},{key:"footer_nav_title",label:"Titre navigation"},{key:"footer_contact_title",label:"Titre contact"},{key:"footer_tagline",label:"Signature du pied de page"},
  {key:"whatsapp_phone",label:"Numéro WhatsApp (indicatif pays inclus, chiffres seulement)"},{key:"contact_display",label:"Numéro affiché"},{key:"copyright",label:"Mention de copyright"}]},
 {title:"Couleurs de la boutique",description:"Choisis les couleurs principales. Les changements s’appliquent à la boutique.",fields:[
  {key:"color_forest",label:"Vert principal",type:"color"},{key:"color_gold",label:"Doré",type:"color"},{key:"color_coral",label:"Corail",type:"color"},{key:"color_cream",label:"Fond crème",type:"color"}]}
];
const card:React.CSSProperties={background:"#fff",border:"1px solid #e8e8dc",borderRadius:16,padding:22};
export default function SiteEditor(){
 const [settings,setSettings]=useState<Settings>({}); const [busy,setBusy]=useState(false); const [loading,setLoading]=useState(true); const [message,setMessage]=useState("");
 useEffect(()=>{fetch("/api/admin/site-settings").then(r=>r.json()).then(d=>{if(d.ok)setSettings(d.settings);else setMessage(d.message||"Chargement impossible.");}).catch(()=>setMessage("Chargement impossible.")).finally(()=>setLoading(false));},[]);
 function change(key:string,value:string){setSettings(s=>({...s,[key]:value}));}
 async function upload(key:string,file?:File){if(!file)return;setMessage("Envoi de la photo…");const body=new FormData();body.set("file",file);try{const r=await fetch("/api/admin/upload",{method:"POST",body});const d=await r.json();if(!r.ok)throw new Error(d.message||"Envoi impossible.");change(key,d.url);setMessage("Photo envoyée. Enregistre ensuite les modifications.");}catch(e){setMessage(e instanceof Error?e.message:"Envoi impossible.");}}
 async function save(){setBusy(true);setMessage("");try{const r=await fetch("/api/admin/site-settings",{method:"PUT",headers:{"Content-Type":"application/json"},body:JSON.stringify(settings)});const d=await r.json();if(!r.ok)throw new Error(d.message||"Enregistrement impossible.");setSettings(d.settings);setMessage("Personnalisation enregistrée. Recharge la boutique pour voir les changements.");}catch(e){setMessage(e instanceof Error?e.message:"Erreur.");}finally{setBusy(false);}}
 if(loading)return <section style={card}>Chargement des paramètres du site…</section>;
 return <section style={{display:"grid",gap:15}}>
  <div style={{...card,display:"flex",justifyContent:"space-between",alignItems:"center",gap:15,flexWrap:"wrap"}}><div><div style={{fontSize:11,letterSpacing:".15em",fontWeight:900,color:"#bd6047"}}>ÉDITEUR DU SITE</div><h2 style={{fontFamily:"Playfair Display",color:"#173d25",margin:"6px 0"}}>Personnaliser toute la boutique</h2><p style={{fontSize:12,color:"#68736a",margin:0}}>Modifie les textes, les photos, les contacts et les couleurs sans toucher au code.</p></div><button className="btn" type="button" onClick={save} disabled={busy}>{busy?"Enregistrement…":"Publier les modifications"}</button></div>
  {groups.map(group=><details key={group.title} open={group.title==="Identité et navigation"||group.title==="Accueil et bannière principale"} style={card}><summary style={{cursor:"pointer",fontWeight:900,color:"#173d25",fontSize:17}}>{group.title}</summary><p style={{fontSize:12,color:"#68736a",margin:"8px 0 18px"}}>{group.description}</p><div className="admin-fields">{group.fields.map(field=><label key={field.key} className={field.type==="textarea"||field.type==="image"?"wide":""}>{field.label}
    {field.type==="textarea"?<textarea value={settings[field.key]||""} onChange={e=>change(field.key,e.target.value)}/>:field.type==="color"?<div style={{display:"flex",alignItems:"center",gap:10}}><input type="color" value={/^#[0-9a-f]{6}$/i.test(settings[field.key]||"")?settings[field.key]:"#163d32"} onChange={e=>change(field.key,e.target.value)} style={{width:60,height:42,padding:3}}/><span style={{fontSize:12,color:"#68736a"}}>{settings[field.key]}</span></div>:field.type==="image"?<div style={{display:"grid",gap:8}}><input value={settings[field.key]||""} onChange={e=>change(field.key,e.target.value)} placeholder="URL de la photo ou téléversement"/><input type="file" accept="image/jpeg,image/png,image/webp,image/avif" onChange={e=>upload(field.key,e.target.files?.[0])}/>{settings[field.key]&&<img src={settings[field.key]} alt="Aperçu" style={{width:"100%",maxWidth:360,height:150,objectFit:"cover",borderRadius:10}}/>}</div>:<input value={settings[field.key]||""} onChange={e=>change(field.key,e.target.value)}/>}
   </label>)}</div></details>)}
  {message&&<p role="status" style={{fontSize:13,color:"#245b34",background:"#eaf4e4",padding:12,borderRadius:10}}>{message}</p>}
  <div style={{display:"flex",justifyContent:"flex-end"}}><button className="btn" type="button" onClick={save} disabled={busy}>{busy?"Enregistrement…":"Enregistrer et publier"}</button></div>
 </section>;
}

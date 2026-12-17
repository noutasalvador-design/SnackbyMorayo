import { db } from "@/lib/db";
import ThemeToggle from "./theme-toggle";
import { getSiteSettings } from "@/lib/site-settings";

const tags:Record<string,string>={"jus-ananas":"FRUITÉ & ENSOLEILLÉ","jus-baobab":"SAVEUR LOCALE","jus-citron":"VIF & RAFRAÎCHISSANT","bissap":"DOUCEUR FLORALE","yaourt":"ONCTUEUX","jus-tamarin":"SAVEUR AUTHENTIQUE"};
function FeatureIcon({kind}:{kind:"fresh"|"benin"|"bulk"|"delivery"}) {
 const common={width:30,height:30,viewBox:"0 0 32 32",fill:"none",stroke:"currentColor",strokeWidth:1.7,strokeLinecap:"round" as const,strokeLinejoin:"round" as const,"aria-hidden":true as const};
 if(kind==="fresh")return <svg {...common}><path d="M25.5 5.5C14 5.5 6.5 10 6.5 19a7 7 0 0 0 7 7c9 0 13.5-7.5 12-20.5Z"/><path d="M5 27c4-7 9-11 16-15"/></svg>;
 if(kind==="benin")return <svg {...common}><path d="M16 28s10-9.1 10-16A10 10 0 0 0 6 12c0 6.9 10 16 10 16Z"/><circle cx="16" cy="12" r="3"/><path d="M16 9v6"/></svg>;
 if(kind==="bulk")return <svg {...common}><path d="m16 4 11 6-11 6-11-6 11-6Z"/><path d="m5 16 11 6 11-6M5 22l11 6 11-6M16 16v12"/></svg>;
 return <svg {...common}><path d="M3 9h17v14H3zM20 14h5l4 5v4h-9z"/><circle cx="9" cy="24" r="2.5"/><circle cx="24" cy="24" r="2.5"/><path d="M23 14v5h6"/></svg>;
}
export const dynamic="force-dynamic";
export default async function Home(){
 const [result,s]=await Promise.all([
  db.query("select name,slug,description,image_url,retail_price_xof from products where active=true order by sort_order,id"),
  getSiteSettings()
 ]);
 const wa=(message:string)=>"https://wa.me/"+(s.whatsapp_phone||"2290159778619").replace(/\D/g,"")+"?text="+encodeURIComponent(message);
 const rootStyle={"--forest":s.color_forest,"--forest2":s.color_forest,"--gold":s.color_gold,"--coral":s.color_coral,"--cream":s.color_cream} as React.CSSProperties;
 const features=[["fresh","feature1_title","feature1_description"],["benin","feature2_title","feature2_description"],["bulk","feature3_title","feature3_description"],["delivery","feature4_title","feature4_description"]] as const;
 return <div className="site-content" style={rootStyle}>
  <div className="topline">{s.top_line}</div>
  <header>
   <a className="brand" href="#accueil"><div className="brandmark">{s.brand_logo_image?<img src={s.brand_logo_image} alt={s.brand_name+" logo"} style={{width:"100%",height:"100%",objectFit:"contain",borderRadius:15}}/>:"M"}</div><div><div className="brandname">{s.brand_name}</div><div className="brandtag">{s.brand_tag}</div></div></a>
   <nav className="nav"><a href="#accueil">{s.nav_home}</a><a href="#catalogue">{s.nav_catalog}</a><a href="#gros">{s.nav_bulk}</a><a href="#ceremonies">{s.nav_events}</a><a href="#livraison">{s.nav_delivery}</a><a href="/commander">{s.nav_order}</a></nav>
   <div className="header-actions"><ThemeToggle/><a className="btn" href="/commander">{s.header_cta}</a></div>
  </header>
  <main>
   <section className="hero" id="accueil">
    <div className="hero-copy"><div className="eyebrow">{s.hero_eyebrow}</div><h1>{s.hero_title} <em>{s.hero_highlight}</em></h1><p>{s.hero_description}</p>
     <div className="hero-actions"><a className="btn gold" href="#catalogue">{s.hero_cta_catalog}</a><a className="btn ghost" href="/commander">{s.hero_cta_order}</a></div>
     <div className="hero-note"><strong>{s.hero_price}</strong><br/>{s.hero_note}</div>
    </div>
    <div className="hero-visual" style={s.hero_image?{backgroundImage:"linear-gradient(120deg,#163d32 0%,transparent 30%),url("+JSON.stringify(s.hero_image)+")"}:undefined}><div className="hero-stamp"><span>{s.hero_stamp_value}</span><small>{s.hero_stamp_label}</small></div></div>
   </section>
   <section className="section" id="catalogue"><div className="section-head"><div className="kicker">{s.catalog_eyebrow}</div><h2>{s.catalog_title}</h2><p>{s.catalog_description}</p></div>
    <div className="products">{result.rows.map((p:any)=><article className="product" key={p.id}><div className="product-photo"><img loading="lazy" src={p.image_url} alt={p.name}/><span className="tag">{tags[p.slug]||"BOISSON SNACKBYMORAYO"}</span></div><div className="product-body"><h3>{p.name}</h3><p>{p.description}</p><div className="product-foot"><span className="price">{p.retail_price_xof===null?"Prix à confirmer":Number(p.retail_price_xof).toLocaleString("fr-FR")+" FCFA"}</span><a className="smallbtn" href="/commander">{s.product_cta}</a></div></div></article>)}</div>
    <p className="notice">{s.catalog_notice}</p>
   </section>
   <section className="section features">{features.map(([icon,title,description])=><div className="feature" key={title}><div className="feature-icon"><FeatureIcon kind={icon}/></div><h3>{s[title]}</h3><p>{s[description]}</p></div>)}</section>
   <section className="section bulk" id="gros"><div className="bulk-content"><div className="kicker">{s.bulk_eyebrow}</div><h2>{s.bulk_title}</h2><p>{s.bulk_description}</p><p className="bulk-detail">{s.bulk_detail}</p><a className="btn gold" href={wa("Bonjour SnackbyMorayo, je souhaite connaître vos tarifs pour une commande. Voici les boissons et quantités souhaitées :")}>{s.bulk_cta}</a></div></section>
   <section className="section event" id="ceremonies"><div className="event-wrap"><div className="event-copy"><div className="kicker">{s.event_eyebrow}</div><h2>{s.event_title}</h2><p>{s.event_description}</p><p><strong>{s.event_highlight}</strong></p><a className="btn" href={wa("Bonjour SnackbyMorayo, je souhaite un devis pour un événement.")}>{s.event_cta}</a></div><div style={s.event_image?{backgroundImage:"linear-gradient(#173d2580,#173d2580),url("+JSON.stringify(s.event_image)+")",backgroundSize:"cover",backgroundPosition:"center"}:undefined}><h2>{s.event_side_title}</h2><p>{s.event_side_description}</p></div></div></section>
   <section className="section delivery" id="livraison"><div className="kicker">{s.delivery_eyebrow}</div><h2>{s.delivery_title}</h2><p>Zones desservies : <strong>{s.delivery_zones}</strong><br/>{s.delivery_description}</p><a className="btn" href={wa("Bonjour SnackbyMorayo, je souhaite organiser une livraison.")}>{s.delivery_cta}</a></section>
  </main>
  <footer><div className="footer-grid"><div><div className="brand"><div className="brandmark">{s.brand_logo_image?<img src={s.brand_logo_image} alt={s.brand_name+" logo"} style={{width:"100%",height:"100%",objectFit:"contain",borderRadius:15}}/>:"M"}</div><div><div className="brandname" style={{color:"#fff"}}>{s.brand_name}</div><div className="brandtag" style={{color:"#cbd8c5"}}>{s.brand_tag}</div></div></div><p>{s.footer_description}</p></div><div><h3>{s.footer_nav_title}</h3><p><a href="#catalogue">{s.nav_catalog}</a><br/><a href="#gros">{s.nav_bulk}</a><br/><a href="#ceremonies">{s.nav_events}</a><br/><a href="#livraison">{s.nav_delivery}</a></p></div><div><h3>{s.footer_contact_title}</h3><p>WhatsApp : <a href={wa("Bonjour SnackbyMorayo.")}>{s.contact_display}</a><br/>{s.delivery_zones}<br/>{s.footer_business_line}</p></div></div><div className="copyright"><span>{s.copyright}</span><span>{s.footer_tagline}</span></div></footer>
  <a className="floating" href={wa("Bonjour SnackbyMorayo, je souhaite commander.")}>{s.floating_cta}</a>
 </div>;
}

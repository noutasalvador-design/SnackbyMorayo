import { db } from "@/lib/db";
import ThemeToggle from "./theme-toggle";

const phone = "2290159778619";
const tags:Record<string,string>={"jus-ananas":"FRUITÉ & ENSOLEILLÉ","jus-baobab":"SAVEUR LOCALE","jus-citron":"VIF & RAFRAÎCHISSANT","bissap":"DOUCEUR FLORALE","yaourt":"ONCTUEUX","jus-tamarin":"SAVEUR AUTHENTIQUE"};
const wa = (message:string) => `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;

function FeatureIcon({kind}:{kind:"fresh"|"benin"|"bulk"|"delivery"}) {
  const common={width:30,height:30,viewBox:"0 0 32 32",fill:"none",stroke:"currentColor",strokeWidth:1.7,strokeLinecap:"round" as const,strokeLinejoin:"round" as const, "aria-hidden":true as const};
  if(kind==="fresh") return <svg {...common}><path d="M25.5 5.5C14 5.5 6.5 10 6.5 19a7 7 0 0 0 7 7c9 0 13.5-7.5 12-20.5Z"/><path d="M5 27c4-7 9-11 16-15"/></svg>;
  if(kind==="benin") return <svg {...common}><path d="M16 28s10-9.1 10-16A10 10 0 0 0 6 12c0 6.9 10 16 10 16Z"/><circle cx="16" cy="12" r="3"/><path d="M16 9v6"/></svg>;
  if(kind==="bulk") return <svg {...common}><path d="m16 4 11 6-11 6-11-6 11-6Z"/><path d="m5 16 11 6 11-6M5 22l11 6 11-6M16 16v12"/></svg>;
  return <svg {...common}><path d="M3 9h17v14H3zM20 14h5l4 5v4h-9z"/><circle cx="9" cy="24" r="2.5"/><circle cx="24" cy="24" r="2.5"/><path d="M23 14v5h6"/></svg>;
}

export const dynamic = "force-dynamic";

export default async function Home() {
  const result=await db.query("select name,slug,description,image_url,retail_price_xof from products where active=true order by sort_order,id");
  const products=result.rows;
  return <>
    <div className="topline">FABRIQUÉ AU BÉNIN · <strong>COMMANDES EN GROS ET AU DÉTAIL</strong> · LIVRAISON À PORTO-NOVO ET COTONOU</div>
    <header>
      <a className="brand" href="#accueil"><div className="brandmark">M</div><div><div className="brandname">SnackbyMorayo</div><div className="brandtag">MADE IN BÉNIN · GOÛT AUTHENTIQUE</div></div></a>
      <nav className="nav"><a href="#accueil">Accueil</a><a href="#catalogue">Nos boissons</a><a href="#gros">Commandes en gros</a><a href="#ceremonies">Événements</a><a href="#livraison">Livraison</a><a href="/commander">Commander</a></nav>
      <div className="header-actions"><ThemeToggle/><a className="btn" href="/commander">Composer ma commande ↗</a></div>
    </header>
    <main>
      <section className="hero" id="accueil">
        <div className="hero-copy"><div className="eyebrow">BOISSONS FRAÎCHES · SAVEURS DU BÉNIN</div><h1>La différence se trouve <em>dans le goût.</em></h1><p>Découvrez les saveurs de SnackbyMorayo : des boissons inspirées des fruits et traditions du Bénin, préparées pour accompagner vos journées et vos moments de partage.</p><div className="hero-actions"><a className="btn gold" href="#catalogue">Découvrir les boissons ↓</a><a className="btn ghost" href="/commander">Composer ma commande</a></div><div className="hero-note"><strong>Dès 100 FCFA</strong><br/>Vente en gros · Vente au détail · Commandes événementielles</div></div>
        <div className="hero-visual"><div className="hero-stamp"><span>100 F</span><small>À PARTIR DE</small></div></div>
      </section>
      <section className="section" id="catalogue"><div className="section-head"><div className="kicker">Le catalogue SnackbyMorayo</div><h2>Nos boissons, chacune sa saveur.</h2><p>Jus d’ananas, bissap, baobab, citron, tamarin et yaourt : composez votre sélection, du petit achat aux grandes quantités.</p></div>
        <div className="products">{products.map((p)=><article className="product" key={p.name}><div className="product-photo"><img loading="lazy" src={p.image_url} alt={p.name}/><span className="tag">{tags[p.slug] || "BOISSON SNACKBYMORAYO"}</span></div><div className="product-body"><h3>{p.name}</h3><p>{p.description}</p><div className="product-foot"><span className="price">{p.retail_price_xof===null?"Prix à confirmer":Number(p.retail_price_xof).toLocaleString("fr-FR")+" FCFA"}</span><a className="smallbtn" href="/commander">Commander</a></div></div></article>)}</div>
        <p className="notice">Photos d’illustration provenant de sites externes. Elles ne représentent pas nécessairement les bouteilles ou recettes exactes de SnackbyMorayo. Les tarifs précis et formats sont confirmés lors de la commande.</p>
      </section>
      <section className="section features"><div className="feature"><div className="feature-icon"><FeatureIcon kind="fresh"/></div><h3>Fraîcheur</h3><p>Des boissons aux saveurs fruitées et authentiques.</p></div><div className="feature"><div className="feature-icon"><FeatureIcon kind="benin"/></div><h3>Made in Bénin</h3><p>Une marque fière de ses saveurs locales.</p></div><div className="feature"><div className="feature-icon"><FeatureIcon kind="bulk"/></div><h3>Détail & gros</h3><p>Commandez selon vos besoins et vos quantités.</p></div><div className="feature"><div className="feature-icon"><FeatureIcon kind="delivery"/></div><h3>Livraison</h3><p>Porto-Novo, Cotonou et environs.</p></div></section>
      <section className="section bulk" id="gros"><div className="bulk-content"><div className="kicker">Pour particuliers et professionnels</div><h2>Des commandes adaptées à vos besoins.</h2><p>Que vous achetiez quelques bouteilles ou en grande quantité, composez votre panier en ligne. Les tarifs de gros et les disponibilités sont confirmés selon les quantités.</p><p className="bulk-detail">Vente en gros · Vente au détail · Plusieurs parfums disponibles</p><a className="btn gold" href={wa("Bonjour SnackbyMorayo, je souhaite connaître vos tarifs pour une commande. Voici les boissons et quantités souhaitées :")}>Obtenir un tarif sur WhatsApp ↗</a></div></section>
      <section className="section event" id="ceremonies"><div className="event-wrap"><div className="event-copy"><div className="kicker">Vos moments spéciaux</div><h2>Vos fêtes, cérémonies et événements ont leurs boissons.</h2><p>Anniversaire, mariage, baptême, cérémonie familiale, réunion ou événement professionnel : demandez une proposition adaptée à vos invités.</p><p><strong>Décrivez votre événement directement sur WhatsApp.</strong></p><a className="btn" href={wa("Bonjour SnackbyMorayo, je souhaite un devis pour un événement.")}>Demander un devis ↗</a></div><div><h2>Un événement à organiser ?</h2><p>Précisez la date, le lieu, le nombre de personnes et les boissons souhaitées dans votre message WhatsApp.</p></div></div></section>
      <section className="section delivery" id="livraison"><div className="kicker">Service de livraison</div><h2>Nous livrons chez vous.</h2><p>Zones desservies : <strong>Porto-Novo, Cotonou et environs.</strong><br/>Indiquez votre numéro de téléphone, votre ville et votre adresse dans le formulaire. Les frais de livraison sont confirmés avant validation.</p><a className="btn" href={wa("Bonjour SnackbyMorayo, je souhaite organiser une livraison.")}>Organiser ma livraison ↗</a></section>
    </main>
    <footer><div className="footer-grid"><div><div className="brand"><div className="brandmark">M</div><div><div className="brandname" style={{color:"#fff"}}>SnackbyMorayo</div><div className="brandtag" style={{color:"#cbd8c5"}}>MADE IN BÉNIN</div></div></div><p>La différence se trouve dans le goût.<br/>Des jus naturels et savoureux.</p></div><div><h3>Navigation</h3><p><a href="#catalogue">Nos boissons</a><br/><a href="#gros">Commandes en gros</a><br/><a href="#ceremonies">Fêtes & cérémonies</a><br/><a href="#livraison">Livraison</a></p></div><div><h3>Contact</h3><p>WhatsApp : <a href={`https://wa.me/${phone}`}>01 59 77 86 19</a><br/>Porto-Novo · Cotonou et environs<br/>Commandes en gros et au détail</p></div></div><div className="copyright"><span>© 2026 SnackbyMorayo. Tous droits réservés.</span><span>La différence se trouve dans le goût.</span></div></footer>
    <a className="floating" href={wa("Bonjour SnackbyMorayo, je souhaite commander.")}>WhatsApp ↗</a>
  </>;
}

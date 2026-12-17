import { db } from "@/lib/db";

const phone = "2290159778619";
const tags:Record<string,string>={"jus-ananas":"FRUITÉ & ENSOLEILLÉ","jus-baobab":"SAVEUR LOCALE","jus-citron":"VIF & RAFRAÎCHISSANT","bissap":"DOUCEUR FLORALE","yaourt":"ONCTUEUX","jus-tamarin":"SAVEUR AUTHENTIQUE"};
const wa = (message:string) => `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;

export const dynamic = "force-dynamic";

export default async function Home() {
  const result=await db.query("select name,slug,description,image_url,retail_price_xof from products where active=true order by sort_order,id");
  const products=result.rows;
  return <>
    <div className="topline">FABRIQUÉ AU BÉNIN · <strong>COMMANDES AU DÉTAIL ET EN GROS</strong> · LIVRAISON À PORTO-NOVO ET COTONOU</div>
    <header>
      <a className="brand" href="#accueil"><div className="brandmark">M</div><div><div className="brandname">SnackbyMorayo</div><div className="brandtag">MADE IN BÉNIN · GOÛT AUTHENTIQUE</div></div></a>
      <nav className="nav"><a href="#accueil">Accueil</a><a href="#catalogue">Nos boissons</a><a href="#gros">Commandes en gros</a><a href="#ceremonies">Événements</a><a href="#livraison">Livraison</a></nav>
      <a className="btn" href={wa("Bonjour SnackbyMorayo, je souhaite passer une commande.")}>Commander ↗</a>
    </header>
    <main>
      <section className="hero" id="accueil">
        <div className="hero-copy"><div className="eyebrow">Des jus naturels et savoureux</div><h1>La différence se trouve <em>dans le goût.</em></h1><p>Découvrez les saveurs de SnackbyMorayo : des boissons inspirées des fruits et traditions du Bénin, préparées pour accompagner vos journées et vos moments de partage.</p><div className="hero-actions"><a className="btn gold" href="#catalogue">Découvrir les boissons ↓</a><a className="btn ghost" href={wa("Bonjour SnackbyMorayo, je souhaite commander.")}>Commander sur WhatsApp</a></div><div className="hero-note"><strong>À partir de 100 FCFA</strong><br/>Vente au détail · Vente en gros · Commandes événementielles</div></div>
        <div className="hero-visual"><div className="hero-stamp"><span>100 F</span><small>À PARTIR DE</small></div></div>
      </section>
      <section className="section" id="catalogue"><div className="section-head"><div className="kicker">Le catalogue SnackbyMorayo</div><h2>Nos boissons, chacune sa saveur.</h2><p>Choisissez votre boisson préférée. Chaque produit possède sa propre fiche pour vous permettre de commander facilement.</p></div>
        <div className="products">{products.map((p)=><article className="product" key={p.name}><div className="product-photo"><img loading="lazy" src={p.image} alt={p.name}/><span className="tag">{tags[p.slug] || "BOISSON SNACKBYMORAYO"}</span></div><div className="product-body"><h3>{p.name}</h3><p>{p.description}</p><div className="product-foot"><span className="price">{p.retail_price_xof===null?"Prix à confirmer":Number(p.retail_price_xof).toLocaleString("fr-FR")+" FCFA"}</span><a className="smallbtn" href="/commander">Commander</a></div></div></article>)}</div>
        <p className="notice">Photos d’illustration provenant de sites externes. Elles ne représentent pas nécessairement les bouteilles ou recettes exactes de SnackbyMorayo. Les tarifs précis et formats sont confirmés lors de la commande.</p>
      </section>
      <section className="section features"><div className="feature"><div className="feature-icon">🌿</div><h3>Fraîcheur</h3><p>Des boissons aux saveurs fruitées et authentiques.</p></div><div className="feature"><div className="feature-icon">🇧🇯</div><h3>Made in Bénin</h3><p>Une marque fière de ses saveurs locales.</p></div><div className="feature"><div className="feature-icon">📦</div><h3>Détail & gros</h3><p>Commandez selon vos besoins et vos quantités.</p></div><div className="feature"><div className="feature-icon">🚚</div><h3>Livraison</h3><p>Porto-Novo, Cotonou et environs.</p></div></section>
      <section className="section bulk" id="gros"><div><div className="kicker">Pour particuliers et professionnels</div><h2>Besoin de plusieurs bouteilles ?</h2><p>SnackbyMorayo prend vos commandes au détail comme en gros. Contactez-nous pour préciser les boissons, les quantités et le lieu de livraison. Nous vous confirmerons les tarifs et la disponibilité.</p><div className="bulk-list"><span>✓ Commandes individuelles</span><span>✓ Commandes en quantité</span><span>✓ Plusieurs parfums</span><span>✓ Livraison à convenir</span></div><a className="btn gold" href={wa("Bonjour SnackbyMorayo, je souhaite une commande en gros.")}>Demander un tarif de gros ↗</a></div><div className="bulk-panel"><h3>Une commande simple</h3><p>Envoyez-nous votre liste de boissons et vos quantités. L’équipe vous répondra sur WhatsApp avec le prix, la disponibilité et les modalités de livraison.</p><a className="btn" href={wa("Bonjour SnackbyMorayo, je souhaite des informations.")}>Écrire à SnackbyMorayo ↗</a></div></section>
      <section className="section event" id="ceremonies"><div className="event-wrap"><div className="event-copy"><div className="kicker">Vos moments spéciaux</div><h2>Vos fêtes méritent de bonnes saveurs.</h2><p>Anniversaire, mariage, cérémonie, réunion ou événement professionnel : demandez un devis pour vos boissons.</p><p><strong>Décrivez votre événement directement sur WhatsApp.</strong></p><a className="btn" href={wa("Bonjour SnackbyMorayo, je souhaite un devis pour un événement.")}>Demander un devis ↗</a></div><div><h2>Un événement à organiser ?</h2><p>Précisez la date, le lieu, le nombre de personnes et les boissons souhaitées dans votre message WhatsApp.</p></div></div></section>
      <section className="section delivery" id="livraison"><div className="kicker">Service de livraison</div><h2>Nous livrons chez vous.</h2><p>Zones desservies : <strong>Porto-Novo, Cotonou et environs.</strong><br/>Les frais de livraison sont communiqués avant confirmation de la commande.</p><a className="btn" href={wa("Bonjour SnackbyMorayo, je souhaite organiser une livraison.")}>Organiser ma livraison ↗</a></section>
    </main>
    <footer><div className="footer-grid"><div><div className="brand"><div className="brandmark">M</div><div><div className="brandname" style={{color:"#fff"}}>SnackbyMorayo</div><div className="brandtag" style={{color:"#cbd8c5"}}>MADE IN BÉNIN</div></div></div><p>La différence se trouve dans le goût.<br/>Des jus naturels et savoureux.</p></div><div><h3>Navigation</h3><p><a href="#catalogue">Nos boissons</a><br/><a href="#gros">Commandes en gros</a><br/><a href="#ceremonies">Fêtes & cérémonies</a><br/><a href="#livraison">Livraison</a></p></div><div><h3>Contact</h3><p>WhatsApp : <a href={`https://wa.me/${phone}`}>01 59 77 86 19</a><br/>Porto-Novo · Cotonou et environs<br/>Commandes au détail et en gros</p></div></div><div className="copyright"><span>© 2026 SnackbyMorayo. Tous droits réservés.</span><span>La différence se trouve dans le goût.</span></div></footer>
    <a className="floating" href={wa("Bonjour SnackbyMorayo, je souhaite commander.")}>WhatsApp ↗</a>
  </>;
}

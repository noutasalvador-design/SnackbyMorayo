import { db } from "@/lib/db";

export const defaultSiteSettings: Record<string, string> = {
  brand_name: "SnackbyMorayo", brand_logo_image: "", header_cta: "Composer ma commande ↗", product_cta: "Commander", floating_cta: "WhatsApp ↗", brand_tag: "MADE IN BÉNIN · GOÛT AUTHENTIQUE",
  top_line: "FABRIQUÉ AU BÉNIN · COMMANDES EN GROS ET AU DÉTAIL · LIVRAISON À PORTO-NOVO ET COTONOU",
  nav_home: "Accueil", nav_catalog: "Nos boissons", nav_bulk: "Commandes en gros", nav_events: "Événements", nav_delivery: "Livraison", nav_order: "Commander",
  hero_eyebrow: "BOISSONS FRAÎCHES · SAVEURS DU BÉNIN", hero_title: "La différence se trouve", hero_highlight: "dans le goût.",
  hero_description: "Découvrez les saveurs de SnackbyMorayo : des boissons inspirées des fruits et traditions du Bénin, préparées pour accompagner vos journées et vos moments de partage.",
  hero_cta_catalog: "Découvrir les boissons ↓", hero_cta_order: "Composer ma commande", hero_price: "Dès 100 FCFA", hero_stamp_value: "100 F", hero_stamp_label: "À PARTIR DE", hero_note: "Vente en gros · Vente au détail · Commandes événementielles", hero_image: "https://images.pexels.com/photos/5817623/pexels-photo-5817623.jpeg?auto=compress&dpr=1&h=900&w=1400",
  catalog_eyebrow: "Le catalogue SnackbyMorayo", catalog_title: "Nos boissons, chacune sa saveur.",
  catalog_description: "Jus d’ananas, bissap, baobab, citron, tamarin et yaourt : composez votre sélection, du petit achat aux grandes quantités.",
  catalog_notice: "Photos d’illustration. Les tarifs précis et formats sont confirmés lors de la commande.",
  bulk_eyebrow: "Pour particuliers et professionnels", bulk_title: "Des commandes adaptées à vos besoins.",
  bulk_description: "Que vous achetiez quelques bouteilles ou en grande quantité, composez votre panier en ligne. Les tarifs de gros et les disponibilités sont confirmés selon les quantités.",
  bulk_detail: "Vente en gros · Vente au détail · Plusieurs parfums disponibles", bulk_cta: "Obtenir un tarif sur WhatsApp ↗",
  event_eyebrow: "Vos moments spéciaux", event_title: "Vos fêtes, cérémonies et événements ont leurs boissons.",
  event_description: "Anniversaire, mariage, baptême, cérémonie familiale, réunion ou événement professionnel : demandez une proposition adaptée à vos invités.",
  event_highlight: "Décrivez votre événement directement sur WhatsApp.", event_cta: "Demander un devis ↗",
  event_side_title: "Un événement à organiser ?", event_side_description: "Précisez la date, le lieu, le nombre de personnes et les boissons souhaitées dans votre message WhatsApp.",
  event_image: "", delivery_eyebrow: "Service de livraison", delivery_title: "Nous livrons chez vous.",
  delivery_description: "Indiquez votre numéro de téléphone, votre ville et votre adresse dans le formulaire. Les frais de livraison sont confirmés avant validation.",
  delivery_zones: "Porto-Novo, Cotonou et environs.", delivery_cta: "Organiser ma livraison ↗",
  feature1_title: "Fraîcheur", feature1_description: "Des boissons aux saveurs fruitées et authentiques.",
  feature2_title: "Made in Bénin", feature2_description: "Une marque fière de ses saveurs locales.",
  feature3_title: "Détail & gros", feature3_description: "Commandez selon vos besoins et vos quantités.",
  feature4_title: "Livraison", feature4_description: "Porto-Novo, Cotonou et environs.",
  footer_description: "La différence se trouve dans le goût. Des jus naturels et savoureux.", footer_business_line: "Commandes en gros et au détail",
  footer_nav_title: "Navigation", footer_contact_title: "Contact", footer_tagline: "La différence se trouve dans le goût.",
  order_title_line1: "Votre sélection,", order_title_line2: "à votre façon.", order_description: "Commandez au détail ou en gros, renseignez votre adresse et votre téléphone, puis envoyez le récapitulatif directement sur WhatsApp.", order_perk1: "Dès 100 FCFA", order_perk2: "Gros & détail", order_perk3: "Livraison à domicile", checkout_step1_title: "Composez votre panier", checkout_step1_help: "Choisissez vos boissons et indiquez les quantités souhaitées, à l’unité ou en grande quantité.", checkout_step2_title: "Où vous livrer ?", checkout_step2_help: "Laissez vos coordonnées pour que l’équipe puisse vous joindre et préparer la livraison.", checkout_step3_title: "Mode de paiement", checkout_step3_help: "Choisissez le mode qui vous convient. La confirmation finale se fait avec SnackbyMorayo.", checkout_qty_label: "Qté", checkout_total_label: "Sous-total indicatif", checkout_delivery_note: "Les tarifs de gros s’appliquent selon les seuils définis pour chaque boisson. Les frais de livraison sont calculés séparément.", checkout_name_label: "Nom complet", checkout_phone_label: "Numéro de téléphone", checkout_city_label: "Ville", checkout_address_label: "Adresse de livraison", checkout_note_label: "Précisions, date ou type d’événement (facultatif)", checkout_note_placeholder: "Ex. commande pour anniversaire, cérémonie, date souhaitée, consignes…", checkout_cash_delivery: "Paiement à la livraison", checkout_cash_pickup: "Paiement au retrait", checkout_saspay: "Mobile Money via SasPay", checkout_whatsapp_button: "Envoyer ma commande sur WhatsApp", checkout_submit_button: "Enregistrer ma commande", checkout_saspay_button: "Continuer vers SasPay", checkout_privacy: "En envoyant votre demande, vous autorisez SnackbyMorayo à vous contacter au sujet de cette commande.", whatsapp_phone: "2290159778619", contact_display: "01 59 77 86 19", copyright: "© 2026 SnackbyMorayo. Tous droits réservés.",
  color_forest: "#163d32", color_gold: "#f4bd55", color_coral: "#bd6047", color_cream: "#fffaf1"
};

let ready: Promise<void> | null = null;
async function ensureTable() {
  if (!ready) ready = (async () => {
    await db.query("create table if not exists site_settings (id integer primary key default 1 check (id=1), settings jsonb not null default '{}'::jsonb, updated_at timestamptz not null default now())");
    await db.query("insert into site_settings(id,settings) values(1,$1::jsonb) on conflict(id) do nothing", [JSON.stringify(defaultSiteSettings)]);
  })();
  try { await ready; } catch (error) { ready = null; throw error; }
}
export async function getSiteSettings(): Promise<Record<string,string>> {
  await ensureTable();
  const result = await db.query("select settings from site_settings where id=1");
  return { ...defaultSiteSettings, ...(result.rows[0]?.settings || {}) };
}
export async function saveSiteSettings(input: Record<string, unknown>) {
  await ensureTable();
  const current = await getSiteSettings();
  const next = { ...current };
  for (const key of Object.keys(defaultSiteSettings)) {
    if (Object.prototype.hasOwnProperty.call(input,key)) {
      const value = String(input[key] ?? "").trim();
      if (value.length > 4000) throw new Error("Un champ dépasse la limite autorisée.");
      next[key] = value;
    }
  }
  await db.query("update site_settings set settings=$1::jsonb,updated_at=now() where id=1",[JSON.stringify(next)]);
  return next;
}

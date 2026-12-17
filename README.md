# SnackbyMorayo

Boutique e-commerce Next.js de boissons locales, Made in Bénin.

## Stack
- Next.js App Router
- Neon PostgreSQL
- SasPay (Mobile Money checkout)
- Vercel

## Développement
```bash
npm install
npm run dev
```

## Base de données
1. Créer une base PostgreSQL sur Neon.
2. Exécuter le fichier `database/schema.sql` dans le SQL Editor Neon.
3. Ajouter `DATABASE_URL` dans les variables d’environnement.

## Variables privées Vercel
Configurer les variables décrites dans `.env.example`. Ne jamais committer de secrets.

## Paiements SasPay
Le parcours prévu utilise l’API checkout SasPay `/api/v1/checkout-sessions/`, avec vérification serveur du webhook et relecture du statut chez SasPay avant de marquer une commande payée. Les clés et le secret de webhook sont requis avant activation du paiement en production.

## Catalogue
Les six produits initiaux sont insérés par `database/schema.sql`. Les tarifs sont provisoires et doivent être confirmés par l’administrateur. Les photos externes sont des illustrations et chaque produit garde sa propre image.

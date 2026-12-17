# SnackbyMorayo

Boutique e-commerce Next.js de boissons locales, Made in Bénin.

## Stack
- Next.js App Router
- Neon PostgreSQL
- SasPay pour Mobile Money
- Vercel

## Développement
```bash
npm install
npm run dev
npm run typecheck
npm run build
```

## Base Neon
1. Créer une base PostgreSQL sur Neon.
2. Exécuter une seule fois `database/schema.sql` dans le SQL Editor Neon.
3. Ajouter la chaîne de connexion dans `DATABASE_URL`.

Le schéma initialise les six boissons avec des prix non renseignés : aucun prix de 100 FCFA n’est attribué automatiquement à tous les produits. L’administrateur doit définir chaque tarif individuellement. La communication « à partir de 100 FCFA » reste le prix d’appel général. Chaque photo est également indépendante et modifiable dans l’administration. Les frais de livraison restent à confirmer et ne sont pas ajoutés automatiquement au sous-total.

## Administration
- Page privée : `/admin/login`
- Le compte administrateur est défini par `ADMIN_EMAIL` et `ADMIN_PASSWORD_HASH`.
- Le mot de passe est stocké sous forme de hash scrypt, jamais en clair.
- Pour générer le hash localement avec Node.js :
```bash
node -e 'const c=require("crypto");const p=process.argv[1];const s=c.randomBytes(16).toString("hex");console.log("scrypt$"+s+"$"+c.scryptSync(p,s,64).toString("hex"))' 'VOTRE_MOT_DE_PASSE'
```
Copier uniquement la sortie dans la variable privée `ADMIN_PASSWORD_HASH` de Vercel.

L'administration permet de modifier les textes de toutes les sections de la boutique et de la page de commande, le menu, le logo, les couleurs, les coordonnées, les photos de bannière et d'événement, les photos individuelles du catalogue, les prix, les produits et les commandes. Accès privé sur `/admin/login`. Les paramètres éditoriaux sont créés automatiquement dans la table `site_settings` au premier chargement.

## Commandes et paiements
- `/commander` : panier, coordonnées et choix du paiement.
- `POST /api/orders` : calcule les tarifs côté serveur à partir du catalogue Neon.
- `POST /api/saspay/start` : crée une session checkout.
- `POST /api/saspay/callback` : vérifie la signature, puis relit le statut, le montant et la devise chez SasPay avant de marquer la commande payée.
- Les paiements à la livraison et au retrait sont également proposés.

Dans SasPay, configurer le webhook vers `https://VOTRE-DOMAINE/api/saspay/callback`. Le code attend l'événement `transaction.success` et les en-têtes `X-Webhook-Signature`, `X-Webhook-Timestamp`, `X-Webhook-Event`. Confirmer ces paramètres avec le tableau de bord marchand SasPay avant les paiements réels.

## Variables Vercel
Configurer les variables de `.env.example` dans Vercel. Pour le téléversement direct des photos, créer un stockage Vercel Blob depuis le tableau de bord Vercel et le connecter au projet. Vercel peut fournir l'authentification OIDC automatiquement ; si le stockage utilise un jeton classique, ajouter `BLOB_READ_WRITE_TOKEN` dans les variables du projet. Les images envoyées par le formulaire sont limitées à 4 Mo. L'administrateur peut aussi coller une URL d'image hébergée ailleurs. Ne jamais committer de secrets. Après ajout ou modification des variables, redéployer le projet.

## Photos
Les photos initiales sont des illustrations externes distinctes par boisson et ne prétendent pas représenter les bouteilles exactes de SnackbyMorayo. Les URL d'images sont remplaçables dans l'administration.
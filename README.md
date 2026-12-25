# MK Pizza

Site Next.js 15, React, Three.js et Stripe Checkout. Node 24 recommandé. Les routes sont rendues côté serveur par le routeur Pages. La scène est chargée séparément. Les données publiques sont séparées des codes promotionnels, sessions, messages et commandes.

## Lancement

1. Installer les dépendances avec `npm ci`.
2. Créer un fichier local `.env.local` contenant `ADMIN_PASSWORD=<mot-de-passe-long-et-unique>`. Dans le workspace, ce fichier existe déjà et le mot de passe est généré aléatoirement. Il est exclu de l’archive.
3. Démarrer avec `npm run dev` ou compiler avec `npm run build` puis lancer `npm start`.
4. Ouvrir `http://localhost:3000` et `/admin`. Sans mot de passe configuré, les connexions administrateur sont refusées.

En local, SQLite conserve les données dans `mk.sqlite` par défaut. La variable serveur `MK_DB` permet d’utiliser un autre fichier. Le serveur de présentation dans le workspace utilise `demo.sqlite`. Ne pas placer ces fichiers dans public.

## Configuration avant ouverture

- Dans Catalogue, vérifier chaque fiche, renseigner la composition exacte, les allergènes et les risques de contamination avec le restaurant. Les images WebP sont des illustrations générées. Comparer les recettes, conditionnements et portions aux produits réels et remplacer les images via leur chemin public ou leur URL HTTPS. Le modèle de la Pepperoni utilise la texture originale tant que son image est /4.webp.
- Dans Réglages, les champs structurés sont édités en JSON. Les prix des fiches sont saisis en euros, les suppléments et frais en centimes. Les tailles et formats sont des écarts au prix de base. Conserver l’ordre Junior, Senior, Mega. Pour renseigner les contenances des glaces, compléter les libellés de glaces. La disponibilité se règle par parfum, les formats sont communs.
- Les menus 41 à 44 utilisent les pizzas classiques et les boissons identifiées par les descriptions exactes « 33 cl » et « Grande bouteille ». Le prix de base est fixe pour les choix classiques, seuls les extras changent le total. Les compositions fixes et dépendances des menus figurent dans price.js.
- Exemple de syntaxe pour zones `{"Zone A":250}` et promos `{"EXEMPLE":10}` pour une remise en pourcentage hors livraison. Aucune zone réelle n’est préremplie. La zone est sélectionnée par le client et doit être contrôlée avec l’adresse lors de l’acceptation. Régler livraisonEspeces selon le service proposé.
- Renseigner adresse, telephone, retrait, horaires et reseaux. N’ajouter que des avis et images autorisés. Compléter legal avec les textes approuvés. Examiner la confidentialité de la carte Google intégrée avant de renseigner l’adresse. Aucun outil publicitaire ou analytique n’est installé.
- Régler creneaux avec une liste de dates ISO 8601 incluant le décalage horaire. Affichage en heure de Paris. Les créneaux sont gérés manuellement, indépendamment du texte des horaires, sans plafond de capacité. Vérifier régulièrement la liste. En mode demo, les créneaux d’essai glissent automatiquement. Ne passer demo à false qu’après recette et validation commerciale.
- Les commandes et messages sont consultables dans /admin. Actualisation des commandes toutes les quatre secondes et du suivi toutes les cinq secondes. Le client doit conserver sa référence. Aucun e-mail, SMS ou ticket de caisse externe n’est envoyé. Un refus après encaissement nécessite un remboursement séparé dans Stripe.

## Hébergement

Pour Vercel, utiliser PostgreSQL persistant, par exemple Supabase avec son pooler. Exécuter schema.sql avec le propriétaire de la base, conserver le schéma mk privé et configurer DATABASE_URL côté serveur avec TLS et un compte habilité. Ne pas utiliser SQLite sur un système de fichiers éphémère. Le modèle SQL stocke les documents JSON dans mk.records. Prévoir sauvegardes, règles de conservation et purge des sessions, messages et commandes. Configurer ADMIN_PASSWORD en secret et SITE_URL avec l’origine HTTPS sans barre finale. Déployer sur Node 24.

Pour Stripe, configurer STRIPE_SECRET_KEY et STRIPE_WEBHOOK_SECRET. Faire pointer les événements checkout.session.completed et checkout.session.async_payment_succeeded vers /api/stripe. En démonstration, seules les clés sk_test_ sont acceptées. Vérifier le retour client et la réception du webhook signé en environnement de test, y compris si le client ferme Checkout. Les portefeuilles Apple Pay et Google Pay dépendent des paramètres Stripe et de l’appareil. Vérifier les obligations de facturation, de TVA, de consentement et de sécurité avant toute ouverture.

## Vérification

- `npm test` contrôle les 45 références, les options et les tarifs.
- `npm run build` compile la production.
- Uniquement sur une base de test isolée, démarrer localhost:3000 avec MK_DB pointant vers un fichier neuf et sans DATABASE_URL. Les scripts integration.mjs et flow.mjs créent des commandes et modifient les réglages de test. Utiliser un .env.local de test contenant uniquement ADMIN_PASSWORD. Lancer `node integration.mjs`, puis `node flow.mjs`. Les scripts Chromium utilisent /usr/bin/chromium. Le test phones.mjs utilise aussi WebKit via Playwright. check.mjs enregistre les captures dans /tmp.
- model.py permet de régénérer le GLB à partir de la texture avec Pillow, NumPy, SciPy et trimesh. Le modèle livré est déjà prêt. Il s’agit d’un maillage en relief texturé avec croûte et épaisseur. Les garnitures sont intégrées à la surface, sans objets 3D individuels.

## Comportement mobile

Sur écran tactile, le navigateur affiche la texture optimisée puis charge la scène 3D au premier contact ou défilement. Le rendu mobile est plafonné à 690 pixels et environ 25 images par seconde. La réduction des animations, le mode économie de données ou un processeur limité conservent la version 2D. Le rendu WebGL s’arrête hors du champ visible.

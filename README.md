<div align="center">

# ⌨️ FriendsTyping

**Le jeu de dactylographie en ligne : teste ta vitesse, défie tes amis, grimpe au classement et décroche des certifications.**

![Next.js](https://img.shields.io/badge/Next.js-15-black?logo=nextdotjs) ![React](https://img.shields.io/badge/React-19-61dafb?logo=react&logoColor=white) ![TypeScript](https://img.shields.io/badge/TypeScript-5-3178c6?logo=typescript&logoColor=white) ![Tailwind](https://img.shields.io/badge/Tailwind-4-38bdf8?logo=tailwindcss&logoColor=white) ![Déployé sur](https://img.shields.io/badge/Vercel-ready-000?logo=vercel)

Un produit [OpenNumeric](https://opennumeric.com) · Auteur : **Nestor COMPAORE** · Ouagadougou, Burkina Faso

</div>

---

## ✨ Ce que fait l'application

| | Fonctionnalité | Détails |
|---|---|---|
| ⌨️ | **Test de frappe solo** | 60 thèmes (10 catégories) en français et en anglais, 1 à 5 paragraphes, durée libre **validée selon la longueur du texte** (jamais 1 s ni 2 h). |
| ⚔️ | **Duels** | Défi par pseudo, **code joueur** ou **e-mail** ; duel **aléatoire** avec une vraie file d'attente (annulable) ; modes *minuteur* et *premier à finir*. |
| 🏆 | **Compétitions** | Inscriptions, rappel **5 minutes avant le départ** (fenêtre d'alerte cliquable), pas de chevauchement, reprise en cours de route, possibilité de quitter en **gardant son score**. |
| 🏅 | **Certifications** | Bronze → Platine : vitesse, précision, **victoires** et **points** requis — impossible sans avoir gagné de duels/compétitions. |
| 📊 | **Points & rangs** | Barème détaillé côté serveur (thème, langue, durée, précision, contexte…). Un joueur qui ne tape rien ne gagne rien. |
| 🎵 | **Ambiance** | Musiques douces, sons de touches, ses propres morceaux (fichier ou lien). |
| 🎨 | **Thèmes** | Clair / sombre / système, animations désactivables. |
| 👤 | **Profil** | Photo de profil, pseudo unique, code joueur copiable, statistiques. |

## 🧱 Architecture

```
src/
├── app/                    Routes (App Router)
│   ├── (home)/             Pages publiques : accueil, guide, à propos, contact, connexion, inscription, reset mot de passe
│   ├── (main)/             Espace connecté : dashboard, typing-test, duel, competitions, certifications, profil, paramètres
│   ├── sitemap.ts robots.ts manifest.ts opengraph-image.tsx icon.tsx   SEO & PWA
├── components/             UI (Modal, Toast, Avatar, BackButton…), TypingArea, DuelRoom, ActivityAlerts…
├── context/                Auth (session en cache + refresh glissant), Thème, Musique, Toasts
├── hooks/                  useTyper (capture clavier), useParagraphs (textes chargés à la demande)
├── lib/                    catalogue des thèmes, certifications, durées, image, SEO (site.ts)
├── services/               Couche d'accès à l'API (contrats typés + clients HTTP)
└── types/                  DTOs et modèles partagés
```

- **Toutes les données** passent par `src/services` (clients HTTP vers l'API NestJS [`typerace-api`](https://github.com/open-tech-stack/typerace-api)). Le serveur est l'unique source de vérité : **les statistiques, points, rangs et certificats sont calculés côté serveur** à partir des données brutes envoyées.
- **Session** : jeton JWT stocké côté navigateur, renouvelé automatiquement (session glissante), invalidé côté serveur à la déconnexion globale ou au changement de mot de passe.

## 🚀 Démarrage

```bash
npm install
cp .env.example .env.local        # puis ajuste les valeurs
npm run dev                       # http://localhost:3000
```

Prérequis : le backend doit tourner (par défaut `http://localhost:4000/api`, voir son README).

> ⚡ **Performance** : `npm run dev` compile chaque page à la première visite, ce qui peut sembler lent. Pour juger la vraie vitesse : `npm run build && npm start`.

### Variables d'environnement

| Variable | Obligatoire | Rôle |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | ✅ en production | URL de l'API, préfixe `/api` inclus (ex. `https://api.mon-domaine.com/api`) |
| `NEXT_PUBLIC_APP_URL` | ✅ en production | URL publique du site : sitemap, canonical, Open Graph, JSON-LD |
| `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` | facultatif | Valeur de la balise de vérification Google Search Console |

## 🔎 SEO (déjà intégré)

- Métadonnées complètes (titre/modèle, description, mots-clés, canonical, Open Graph, Twitter Card) et **données structurées JSON-LD** (Organization, WebSite, WebApplication).
- `/sitemap.xml`, `/robots.txt` (l'espace connecté est exclu), `manifest.webmanifest`, image de partage générée, icônes.
- Espace connecté en `noindex`, ancienne URL `/welcome` redirigée en 301 vers `/`.
- Pages publiques rendues côté serveur, sans image lourde, polices optimisées, en-têtes de sécurité et de cache.

### ✅ À faire de ton côté après le déploiement

1. Renseigner `NEXT_PUBLIC_APP_URL` (ton vrai domaine) puis redéployer.
2. Ajouter le site dans **Google Search Console** (propriété « Préfixe d'URL »), copier le code de vérification dans `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION`, valider, puis **soumettre `https://ton-domaine/sitemap.xml`**.
3. Idem dans **Bing Webmaster Tools** (importable depuis Search Console).
4. Vérifier le partage avec l'aperçu WhatsApp/Facebook et lancer un test PageSpeed Insights.
5. Backlinks : lien depuis [opennumeric.com](https://opennumeric.com) (le footer pointe déjà vers lui).

## ☁️ Déploiement sur Vercel

1. Importer le dépôt GitHub dans Vercel (framework détecté : Next.js).
2. Ajouter les variables d'environnement ci-dessus (Production **et** Preview).
3. Côté backend, autoriser l'origine du frontend : `CORS_ORIGINS=https://ton-domaine` et `APP_URL=https://ton-domaine` (liens des e-mails).
4. Déployer. Brancher ensuite ton domaine dans *Settings → Domains*.

## 🔐 Sécurité

- Aucun secret côté frontend : seules des variables `NEXT_PUBLIC_*` (publiques par nature).
- En-têtes `Strict-Transport-Security`, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`.
- Jeton de réinitialisation retiré de l'URL dès l'ouverture de la page, `referrer: no-referrer` sur cette page.
- Les rôles (admin/expert) et les droits de création de compétition sont vérifiés **par le serveur**.

## 🧪 Scripts

| Commande | Action |
|---|---|
| `npm run dev` | Serveur de développement |
| `npm run build` / `npm start` | Build et serveur de production |
| `npx tsc --noEmit` | Vérification des types |

## 📄 Licence & contact

© FriendsTyping — [OpenNumeric](https://opennumeric.com) · tech00.02in@gmail.com · Ouagadougou, Burkina Faso

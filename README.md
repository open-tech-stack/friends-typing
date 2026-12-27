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

## 🛠️ Installation en local (pas à pas)

### 1. Prérequis
Node.js **22+** (`node -v`), npm 10+, Git, et **le backend** [typerace-api](https://github.com/open-tech-stack/typerace-api) qui tourne (son README explique la base de données).

### 2. Lancer le tout (deux terminaux)
```bash
# Terminal 1 — l'API (http://localhost:4000)
cd typerace-api && npm install && cp .env.example .env   # renseigne DATABASE_URL, JWT_SECRET…
npm run db:migrate && npm run db:seed && npm run start:dev

# Terminal 2 — le frontend (http://localhost:3000)
cd friends-typing && npm install
cp .env.example .env.local        # Windows PowerShell : copy .env.example .env.local
npm run dev
```
Ouvre http://localhost:3000, inscris-toi. Pour être **administrateur**, inscris-toi avec une adresse listée dans `ADMIN_EMAILS` du backend.

> 🧑‍🤝‍🧑 **Tester un duel seul** : ouvre un second profil de navigateur (ou une fenêtre de navigation privée), crée un 2ᵉ compte, puis lance un « duel aléatoire » dans les deux fenêtres : vous êtes appariés en quelques secondes. Sinon, défie un joueur simulé (Marie, Jean, Alex…) depuis la page Duel.

> ⚡ **Performance** : `npm run dev` compile chaque page à la première visite (c'est normal que ce soit plus lent). Pour juger la vraie vitesse : `npm run build && npm start`.

### Variables d'environnement
Copie `.env.example` en `.env.local` (jamais commité).

| Variable | Obligatoire | Rôle |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | ✅ | URL de l'API, préfixe `/api` inclus (local : `http://localhost:4000/api`) |
| `NEXT_PUBLIC_APP_URL` | ✅ en production | URL publique du site : sitemap, canonical, Open Graph, JSON-LD |
| `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` | facultatif | Valeur de la balise de vérification Google Search Console |

⚠️ Les variables `NEXT_PUBLIC_*` sont **intégrées au code au moment du build** : après les avoir modifiées (sur Vercel aussi), il faut **rebuilder / redéployer**.

### Scripts
| Commande | Action |
|---|---|
| `npm run dev` | Serveur de développement (Turbopack) |
| `npm run build` · `npm start` | Build et serveur de production |
| `npx tsc --noEmit` | Vérification des types |
| `npm run lint` | Analyse ESLint |

## 🗺️ Parcours et pages

| Zone | Pages |
|---|---|
| **Publiques** | `/` accueil · `/revision` guide du clavier · `/about` · `/contact` · `/login` · `/register` · `/forgot-password` · `/reset-password` · `/terms` |
| **Espace connecté** | `/dashboard` accueil et identité · `/typing-test` puis `/typing-test/solo` · `/duel` (défis, en ligne, historique) · `/duel/challenge` · `/duel/random` · `/duel/[id]` · `/competitions` (+ `/join`, `/create`, `/history`, `/[id]`) · `/certifications` · `/profile` · `/settings` |

### Comment ça se passe côté joueur
- **Test solo** : choix d'un thème parmi les 60 (liste groupée par catégorie), langue, 1 à 5 paragraphes, durée **tapée librement** (ex. `90`, `1:30`, `2m`) et validée selon la longueur du texte. Le serveur recalcule vitesse, précision et points.
- **Duel** : défi par pseudo / code joueur / e-mail, ou duel aléatoire (file d'attente, annulable). Le duel se termine par une fenêtre de résultat (vainqueur, points) puis le détail des deux joueurs.
- **Compétitions** : onglets *Mes compétitions / En cours / À venir / Terminées*. Une fenêtre d'alerte apparaît **5 minutes avant le départ** (« Ouvrir », « Plus tard », « Ignorer ») quel que soit l'écran ; pendant une frappe, un bandeau discret propose de basculer. On peut **quitter** une épreuve (le score est gardé) et **reprendre** tant que le temps n'est pas écoulé.
- **Certifications** : critères de vitesse, précision, parties, victoires et points ; impossibles sans victoires réelles.

## 🧑‍💻 Travailler sur le code

- **Services** : chaque domaine a un contrat typé (`src/services/contracts.ts`) et un client HTTP (`src/services/http/`). Pour ajouter un appel : contrat → client → utilisation dans la page. Les erreurs de l'API arrivent déjà en français lisible : affiche-les avec `toast.error(r.error)`.
- **Notifications** : `useToast()` (`success`, `error`, `warning`, `info`) pour tous les retours utilisateur.
- **Retour** : `<BackButton href="…" />` sur toute page secondaire.
- **Textes de frappe** : `src/lib/content/*.json`, chargés **à la demande** (ils ne pèsent pas dans le JS initial). Les thèmes et catégories sont déclarés dans `src/lib/catalog.ts`. Le backend possède sa propre copie (`src/catalog/content`) : **ajoute un thème aux deux** pour qu'ils restent synchronisés.
- **Styles** : Tailwind 4 avec des variables CSS (`--bg`, `--fg`, `--muted`, `--surface`, `--line`…) définies dans `src/app/globals.css`, ce qui gère le mode clair/sombre ; couleur de marque `#FE277E`.
- **Session** : `AuthContext` garde l'utilisateur en cache pour un affichage instantané, revalide en arrière-plan, renouvelle le jeton et redirige vers `/login?expired=1` si le serveur le refuse.

## 🩺 Dépannage

| Symptôme | Cause probable | Solution |
|---|---|---|
| « L'adresse de l'API n'est pas configurée » | `NEXT_PUBLIC_API_URL` absente **au build** | Définis-la puis rebuild / redéploie |
| Erreur réseau / CORS dans la console | Backend arrêté ou origine non autorisée | Démarre l'API ; ajoute l'URL du site à `CORS_ORIGINS` côté backend |
| Le formulaire d'inscription recharge la page | JS pas encore chargé (dev) ou erreur JS | Attends la fin de la compilation, regarde la console |
| `EADDRINUSE: port 3000` | Un autre serveur occupe le port | Arrête-le ou `npm run dev -- -p 3001` (et mets `CORS_ORIGINS` à jour) |
| Navigation lente en local | Mode développement | Teste avec `npm run build && npm start` |
| Déploiement Vercel bloqué « Vulnerable version of Next.js » | Version de Next.js affectée par une faille | Mets à jour Next.js (`npm install next@<version corrigée de ta ligne>`) puis redéploie |
| Rien dans « Mot de passe oublié » | SMTP non configuré côté backend | Voir le README du backend (section e-mails) |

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

## ☁️ Mise en production (Vercel)

Architecture : **frontend sur Vercel** → **API NestJS** (Prisma Compute ou autre) → **Prisma Postgres**. Déploie d'abord le backend (voir son README), puis le frontend.

1. **Importe** le dépôt GitHub dans Vercel (framework : Next.js, détecté automatiquement).
2. **Variables d'environnement** (*Settings → Environment Variables*, en Production **et** Preview) :
   - `NEXT_PUBLIC_API_URL` = `https://ton-api/api`
   - `NEXT_PUBLIC_APP_URL` = `https://ton-domaine`
   - `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` (facultatif)
3. **Déploie**. À chaque `git push` sur `main`, Vercel redéploie.
4. **Domaine** : *Settings → Domains* → ajoute ton domaine et configure le DNS indiqué. Mets ensuite cette URL dans `NEXT_PUBLIC_APP_URL` et redéploie.
5. **Backend** : dans son environnement, `CORS_ORIGINS=https://ton-domaine` et `APP_URL=https://ton-domaine` (liens des e-mails). Les URLs de prévisualisation Vercel ne sont pas autorisées par défaut : ajoute-les à `CORS_ORIGINS` seulement si tu veux tester les previews.

### ✅ Liste de contrôle après le déploiement
- [ ] Inscription, connexion, test solo, duel, compétition : parcours complet sur le site en ligne.
- [ ] « Mot de passe oublié » : l'e-mail arrive et le lien `/reset-password` fonctionne.
- [ ] `https://ton-domaine/sitemap.xml` et `/robots.txt` répondent ; l'aperçu de partage (WhatsApp/Facebook) s'affiche.
- [ ] Search Console : site vérifié, sitemap soumis.
- [ ] Aucune erreur dans l'onglet *Logs* / *Observability* de Vercel.
- [ ] Mises à jour de sécurité : surveille les alertes de dépendances (`npm audit`) ; Vercel bloque le déploiement des versions de Next.js vulnérables.

### Retour arrière
Dans Vercel, *Deployments* → choisis un déploiement précédent → **Promote to Production** (aucune base de données côté frontend, donc sans risque pour les données).

## 🔐 Sécurité

- Aucun secret côté frontend : seules des variables `NEXT_PUBLIC_*` (publiques par nature).
- En-têtes `Strict-Transport-Security`, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`.
- Jeton de réinitialisation retiré de l'URL dès l'ouverture de la page, `referrer: no-referrer` sur cette page.
- Les rôles (admin/expert) et les droits de création de compétition sont vérifiés **par le serveur**.

## 📄 Licence & contact

© FriendsTyping — [OpenNumeric](https://opennumeric.com) · tech00.02in@gmail.com · Ouagadougou, Burkina Faso

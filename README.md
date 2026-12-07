# Codex Prime

Mon premier dépôt GitHub, avec une page web prête pour **GitHub Pages**.

## 🌐 Site en ligne

Une fois GitHub Pages activé, le site est disponible ici :
**https://cnantenin-alt.github.io/codex-prime/**

## 📁 Contenu

| Fichier                         | Rôle                                                              |
|---------------------------------|-------------------------------------------------------------------|
| `index.html`                    | Page d'accueil du site (CSS propre à la page intégré)             |
| `outils.html`                   | Page « Outils du vibe coding » (comparatif de deux sources)       |
| `style.css`                     | Feuille de style partagée (variables, en-tête, pied de page, formulaire) |
| `js/recherche.js`               | Script de recherche de la page `outils.html`                      |
| `contact.html`                  | Formulaire de contact                                             |
| `aide.html`                     | Aide à la navigation                                              |
| `info-site.html`                | Informations techniques sur le site                               |
| `accessibilite.html`            | Déclaration d'accessibilité                                       |
| `donnees-personnelles.html`     | Cookies et données personnelles                                   |
| `cookies.html`                  | Cookies et traceurs : liste de référence et bouton « Paramétrer vos choix » |
| `consentement.js`               | Panneau de consentement et chargement conditionnel des services externes |
| `consentement.css`              | Styles du panneau de consentement et des blocs vidéo / carte      |
| `mentions-legales.html`         | Mentions légales                                                  |
| `functions/api/contact.js`      | Cloudflare Pages Function qui reçoit le formulaire (stockage KV)  |
| `_headers`                      | En-têtes de sécurité (Cloudflare Pages uniquement)                |
| `README.md`                     | Ce fichier                                                        |

## 🚀 Activer GitHub Pages

1. Ouvre **Settings → Pages** dans le dépôt.
2. Dans **Build and deployment**, choisis **Source : Deploy from a branch**.
3. Sélectionne la branche **`main`** et le dossier **`/ (root)`**, puis **Save**.
4. Après une minute environ, le site est publié à l'adresse ci-dessus.

> ℹ️ Avec un compte GitHub gratuit, GitHub Pages ne fonctionne que sur un dépôt **public**.

## ✏️ Modifier le site

Modifie `index.html` (directement sur GitHub avec l'icône ✏️, ou en local), puis enregistre (commit) : le site se met à jour automatiquement.

## 📜 Pages légales et formulaire de contact

Pages ajoutées : `contact.html`, `aide.html`, `info-site.html`, `accessibilite.html`, `donnees-personnelles.html` et `mentions-legales.html`. Leurs liens sont tous relatifs, car le site est servi sous `/codex-prime/` sur GitHub Pages. Le pied de page est identique sur toutes les pages (et dans les pages renvoyées par `functions/api/contact.js`) : en cas de modification, il faut la reporter partout.

- **Le formulaire ne fonctionne que sur Cloudflare Pages.** GitHub Pages n'exécute pas le dossier `functions/` et ignore le fichier `_headers`.
- **Namespace Workers KV** : créer un namespace Workers KV et le lier au projet Pages sous le nom exact `MESSAGES` (variable binding). L'emplacement du réglage dans le tableau de bord Cloudflare peut varier selon les versions de l'interface (en général : projet Pages → Settings → Bindings ou Functions). Sans ce lien, le formulaire répond « Service indisponible » (503).
- **Conservation** : les messages sont conservés 360 jours, puis supprimés automatiquement par Workers KV (`expirationTtl`).
- **Cloudflare Web Analytics** : vérifier qu'il n'est pas activé sur le projet Pages ; il injecterait un script, que la politique `script-src 'self'` de `_headers` bloquerait, et il contredirait la liste de la section « Traceurs » ci-dessous (page `cookies.html`).
- **Textes à compléter** : remplacer tous les `[SCAP]` en les repérant avec `grep -rn "\[SCAP\]" .`

## 🛠️ Mise à jour du 16/11/2026 — réparation

1. **Ce qui s'est passé** : le dernier envoi sur GitHub contenait l'ancien lot PROJET NCONDE (fichiers de l'ancien projet) au lieu de la version Codex Prime.
2. **À faire après l'envoi de cette version** : **SUPPRIMER manuellement du dépôt** les fichiers `contact.js` (à la racine) et `projet-nconde-v2.zip`. L'envoi de fichiers par le site GitHub n'efface rien : les anciens fichiers restent tant qu'on ne les supprime pas (ouvrir le fichier, icône « ⋯ » puis *Delete file*, puis *Commit changes*).
3. **Vérification** : s'assurer que `functions/api/contact.js` est bien présent dans le dépôt (c'est lui, et non un `contact.js` à la racine, que Cloudflare Pages exécute).
4. **Améliorations d'ergonomie de cette version** :
   - en-tête commun sur toutes les pages (Accueil, Outils, Contact), avec la page active soulignée et signalée par `aria-current` ;
   - fil d'Ariane sur les pages légales et sur les pages de réponse du formulaire ;
   - menu et pied de page compacts sur mobile (cibles tactiles d'au moins 44 px), sans JavaScript ;
   - page Outils : champ de recherche avec étiquette visible et bordure contrastée, annonce du nombre de résultats, légende du tableau, titre masqué pour les chiffres, emojis décoratifs masqués aux lecteurs d'écran, liens ouverts dans le même onglet ;
   - page Outils : sommaire collant, liens « Retour au sommaire » et « Retour en haut », défilement doux (désactivé si l'utilisateur préfère réduire les animations) ;
   - lien canonique vers l'adresse principale Cloudflare (`https://codex-prime-2ez.pages.dev/`) dans chaque page ;
   - lien « Voir le code sur GitHub » sous le bouton « Découvrir » de l'accueil.

## 🍪 Traceurs

Liste de référence (à garder identique à `cookies.html`). Version actuelle de la liste : **`2026-12-03`**.

| Nom | Usage | Fournisseur | Finalité | Accord nécessaire | Durée |
|-----|-------|-------------|----------|-------------------|-------|
| `codex-prime-consentement` (localStorage) | nécessaire | Codex Prime | mémoriser vos choix (version, date, date limite) | non (nécessaire) | 6 mois |
| Statistiques de visite | statistiques | aucun outil actif à ce jour | — | oui | — |
| Lecteur vidéo YouTube (youtube-nocookie.com) | vidéos | Google | afficher la vidéo ; peut déposer des cookies ou utiliser le stockage local lors de la lecture | oui | selon Google ([politique](https://policies.google.com/privacy)) |
| Carte OpenStreetMap (openstreetmap.org) | vidéos | OpenStreetMap Foundation | afficher la carte ; votre adresse IP est transmise pour charger les tuiles | oui | selon l'OSMF ([politique](https://osmfoundation.org/wiki/Privacy_Policy)) |

L'hébergeur peut journaliser les connexions techniques (adresse IP) ; ces journaux ne sont pas des traceurs déposés sur l'appareil.

**Principe** : rien d'externe n'est chargé avant le choix, ni après un refus. Les iframes (YouTube, OpenStreetMap) n'existent pas dans le DOM tant que l'usage « vidéos » n'est pas accepté ; les boutons « Afficher la vidéo / la carte » chargent un seul élément, pour la page en cours, sans modifier le choix enregistré. La CSP de `_headers` autorise ces deux origines uniquement via `frame-src`.

**Format de la clé `codex-prime-consentement`** (localStorage) :

```json
{ "version": "2026-12-03", "date": "2026-12-07T10:00:00.000Z", "expire": "2027-06-07T10:00:00.000Z",
  "choix": { "statistiques": false, "videos": true } }
```

Le panneau est redemandé si la valeur est absente, illisible, d'une autre version, expirée ou mal formée. `expire` = `date` + 6 mois calendaires (fin de mois gérée). Si `localStorage` est indisponible, le panneau s'affiche à chaque visite et le choix ne vaut que pour la page.

**Changer la version** : dès qu'un service est ajouté, retiré ou change de finalité, modifier la constante `VERSION` en haut de `consentement.js` (nouvelle date `AAAA-MM-JJ`), puis reporter la même valeur dans `cookies.html` (phrase « version … ») et dans ce README. Tous les visiteurs reverront le panneau.

**Ajouter un outil de statistiques** : dans `consentement.js`, ajouter une entrée au tableau `SERVICES.statistiques`, de la forme `{ nom: '…', charger: function () { /* créer ici l'élément <script> */ } }` (exemple commenté dans le fichier). Le script ne doit être créé que dans `charger()`. Ensuite : autoriser son domaine dans la CSP de `_headers` (et de `functions/api/contact.js` si besoin), mettre à jour le tableau ci-dessus et `cookies.html`, adapter le texte « Statistiques de visite » du panneau, et changer `VERSION`. Un script déjà chargé ne peut pas être déchargé : si l'accord est retiré, la page est rechargée.

**Ajouter une vidéo ou une carte** : copier un bloc `<div class="contenu-externe" data-usage="videos" data-src="https://…" data-titre="…" data-type="video|carte">` de `index.html` ; le domaine doit figurer dans `frame-src` de `_headers`.

**Pied de page** : le lien « Paramétrer vos choix » (`data-consentement-ouvrir`) est dans le pied de page de toutes les pages et dans `functions/api/contact.js` ; sans JavaScript il mène à `cookies.html#parametrer`.

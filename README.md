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
- **Cloudflare Web Analytics** : vérifier qu'il n'est pas activé sur le projet Pages ; il injecterait un script, que la politique `script-src 'self'` de `_headers` bloquerait, et il contredirait la mention « aucun traceur » de la page Données personnelles.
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

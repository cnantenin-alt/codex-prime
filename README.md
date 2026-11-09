# PROJET NCONDE

Site statique pour Cloudflare Pages, sans build, sans JavaScript dans les pages, sans ressource externe.

## Structure

- `index.html`, `contact.html`, `aide.html`, `info-site.html`, `accessibilite.html`, `donnees-personnelles.html`, `mentions-legales.html` : pages
- `style.css` : feuille de style unique
- `_headers` : en-têtes de sécurité (CSP, etc.)
- `functions/api/contact.js` : Cloudflare Pages Function qui traite le formulaire (`POST /api/contact`)

## Déploiement (Cloudflare Pages)

1. Créer un projet Cloudflare Pages (glisser-déposer l'archive ou lien avec un dépôt).
2. Aucune commande de build. Dossier de sortie : la racine du projet.
3. Le dossier `functions/` est détecté automatiquement.

## Stockage des messages (Workers KV)

1. Créer un namespace Workers KV dans le tableau de bord Cloudflare.
2. Le lier à la Function sous le nom `MESSAGES` (Settings > Bindings ; l'emplacement du réglage peut varier).
3. Redéployer si nécessaire.

Sans ce binding, le formulaire répond par une erreur 503 et rien n'est stocké. Les messages sont conservés 360 jours puis supprimés automatiquement par KV (`expirationTtl`).

## Vérification dans le tableau de bord

Vérifier qu'aucune injection automatique de script n'est activée (par exemple Web Analytics). Sinon, la page Données personnelles (« aucun cookie ni traceur ») devient fausse.

## Valeurs [SCAP] à remplacer

Lister les emplacements :

```
grep -rn "\[SCAP\]" .
```

## Limites

L'envoi des messages par e-mail n'est pas implémenté. Il nécessiterait un service d'envoi et un secret à placer en variable d'environnement Cloudflare, jamais dans le HTML.

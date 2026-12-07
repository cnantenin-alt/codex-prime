// TODO : l'envoi par e-mail n'est PAS implémenté.
// Il nécessiterait un service d'envoi d'e-mails et un secret (clé d'API) à placer
// dans une variable d'environnement Cloudflare, jamais dans le HTML ni dans le code navigateur.

const OBJETS = ["Question", "Problème d'accessibilité", "Autre"];

// Durée de conservation : 360 jours, suppression automatique par KV (expirationTtl).
const TTL_SECONDES = 360 * 24 * 60 * 60;

const EN_TETES = {
  "Content-Type": "text/html; charset=utf-8",
  "Cache-Control": "no-store",
  "Content-Security-Policy":
    "default-src 'self'; img-src 'self'; style-src 'self' 'unsafe-inline'; script-src 'self'; form-action 'self'; frame-ancestors 'none'; base-uri 'self'; object-src 'none'",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "X-Content-Type-Options": "nosniff",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
};

const FOOTER = `  <footer>
    <div class="container">
      <nav aria-label="Pied de page" class="nav-pied">
        <ul>
          <li><a href="contact.html">Contact</a></li>
          <li><a href="aide.html">Aide</a></li>
          <li><a href="info-site.html">Info site</a></li>
          <li><a href="accessibilite.html">Accessibilité : non conforme</a></li>
          <li><a href="https://cnantenin-alt.github.io/codex-prime/#projet">Site de NCO</a></li>
          <li><a href="donnees-personnelles.html">Cookies / Données personnelles</a></li>
          <li><a href="cookies.html#parametrer" class="lien-consentement" data-consentement-ouvrir>Paramétrer vos choix</a></li>
          <li><a href="mentions-legales.html">Mentions légales</a></li>
        </ul>
      </nav>
      <p>© 2026 Codex Prime</p>
    </div>
  </footer>`;

function escapeHtml(valeur) {
  return String(valeur)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function page(titre, corps) {
  return `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <base href="/">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(titre)} · Codex Prime</title>
  <link rel="stylesheet" href="style.css">
  <link rel="stylesheet" href="consentement.css">
</head>
<body>
  <a class="lien-evitement" href="#contenu">Aller au contenu</a>
  <header>
    <div class="container">
      <a class="logo" href="index.html">Codex <span>Prime</span></a>
      <nav aria-label="Navigation principale" class="nav-principale">
        <a href="index.html">Accueil</a>
        <a href="outils.html">Outils</a>
        <a href="contact.html" aria-current="page">Contact</a>
      </nav>
    </div>
  </header>

  <main id="contenu" class="container page">
    <nav aria-label="Fil d'Ariane" class="ariane"><ol><li><a href="index.html">Accueil</a></li><li><a href="contact.html">Contact</a></li><li aria-current="page">${escapeHtml(titre)}</li></ol></nav>
${corps}
  </main>

${FOOTER}
  <script src="consentement.js" defer></script>
</body>
</html>
`;
}

function reponse(titre, corps, status) {
  return new Response(page(titre, corps), { status, headers: EN_TETES });
}

function pageConfirmation() {
  return reponse(
    "Message envoyé",
    `  <h1>Message envoyé</h1>
  <p>Votre message a bien été enregistré. Merci.</p>
  <p><a href="index.html">Retour à l'accueil</a></p>`,
    200
  );
}

export async function onRequestGet() {
  return new Response(null, {
    status: 303,
    headers: { Location: "/contact.html", "Cache-Control": "no-store" },
  });
}

export async function onRequestPost({ request, env }) {
  let formData;
  try {
    formData = await request.formData();
  } catch (e) {
    return reponse(
      "Erreur",
      `  <h1>Formulaire invalide</h1>
  <p>Les données envoyées n'ont pas pu être lues.</p>
  <p><a href="contact.html">Retour au formulaire</a></p>`,
      400
    );
  }

  const lire = (cle) => {
    const v = formData.get(cle);
    return typeof v === "string" ? v : "";
  };

  // Champ piège : un robot le remplit, un humain ne le voit pas.
  // On répond comme si tout allait bien, sans rien stocker.
  if (lire("site_web").trim() !== "") {
    return pageConfirmation();
  }

  const nom = lire("nom").trim();
  const email = lire("email").trim();
  const objet = lire("objet");
  const message = lire("message").trim();
  const consentement = lire("consentement");

  const erreurs = [];
  if (nom.length < 1 || nom.length > 100) {
    erreurs.push("Le nom est obligatoire (100 caractères maximum).");
  }
  if (email.length < 3 || email.length > 200 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    erreurs.push("L'adresse e-mail est invalide (200 caractères maximum).");
  }
  if (!OBJETS.includes(objet)) {
    erreurs.push("L'objet est obligatoire et doit faire partie de la liste proposée.");
  }
  if (message.length < 1 || message.length > 5000) {
    erreurs.push("Le message est obligatoire (5000 caractères maximum).");
  }
  if (consentement !== "oui") {
    erreurs.push("Vous devez confirmer avoir lu la page Données personnelles.");
  }

  if (erreurs.length > 0) {
    const liste = erreurs.map((e) => `    <li>${escapeHtml(e)}</li>`).join("\n");
    return reponse(
      "Erreur dans le formulaire",
      `  <h1>Erreur dans le formulaire</h1>
  <div class="erreurs">
    <p>Votre message n'a pas été envoyé. Merci de corriger :</p>
    <ul>
${liste}
    </ul>
  </div>
  <h2>Valeurs saisies</h2>
  <ul>
    <li>Nom : ${escapeHtml(nom)}</li>
    <li>E-mail : ${escapeHtml(email)}</li>
    <li>Objet : ${escapeHtml(objet)}</li>
    <li>Message : ${escapeHtml(message)}</li>
  </ul>
  <p><a href="contact.html">Retour au formulaire</a></p>`,
      400
    );
  }

  if (!env || !env.MESSAGES) {
    console.error(
      "contact: binding Workers KV 'MESSAGES' absent. Aucun message stocké. Lier un namespace KV nommé MESSAGES à la Function."
    );
    return reponse(
      "Service indisponible",
      `  <h1>Service indisponible</h1>
  <p>Le service de contact n'est pas encore configuré.</p>
  <p>Votre message n'a pas été enregistré.</p>
  <p><a href="contact.html">Retour au formulaire</a></p>`,
      503
    );
  }

  const date = new Date().toISOString();
  // Durée = 360 jours, suppression automatique par KV.
  await env.MESSAGES.put(
    date + "-" + crypto.randomUUID(),
    JSON.stringify({ nom, email, objet, message, date }),
    { expirationTtl: TTL_SECONDES }
  );

  return pageConfirmation();
}

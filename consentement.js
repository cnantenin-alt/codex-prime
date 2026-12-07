/* Codex Prime : gestion du consentement (traceurs, vidéos, carte).
 *
 * Principe : RIEN d'externe n'est chargé tant que l'utilisateur n'a pas dit oui
 * pour l'usage concerné. Aucun service tiers, aucune bibliothèque, aucune
 * requête avant le choix ni après un refus.
 *
 * Fichier chargé par chaque page : <script src="consentement.js" defer></script>
 * (chemin relatif, car le site est servi sous /codex-prime/ sur GitHub Pages).
 *
 * Mémorisation : localStorage, clé « codex-prime-consentement », valeur JSON
 *   { version, date, expire, choix: { statistiques: bool, videos: bool } }
 * Le panneau est redemandé si la valeur est absente, illisible, d'une autre
 * version, expirée ou mal formée. Liste de référence : README.md (« Traceurs »)
 * et cookies.html : à tenir synchronisées avec VERSION ci-dessous.
 */
(function () {
  'use strict';

  /* Version de la liste des traceurs/services. À CHANGER (nouvelle date) à
     chaque ajout, retrait ou changement de finalité d'un service : tous les
     visiteurs verront alors le panneau de nouveau. Pensez à mettre à jour
     cookies.html et README.md avec la même valeur. */
  var VERSION = '2026-12-03';
  var CLE = 'codex-prime-consentement';
  var DUREE_MOIS = 6;
  var USAGES = ['statistiques', 'videos'];

  /* Registre des services soumis au consentement.
   *
   * Chaque entrée a la forme { nom: 'Nom lisible', charger: function () { ... } }.
   *
   * Pour AJOUTER UN OUTIL DE STATISTIQUES plus tard (exemple, à adapter) :
   *   statistiques: [
   *     { nom: 'Mon outil de stats',
   *       charger: function () {
   *         var s = document.createElement('script');
   *         s.src = 'https://exemple.invalid/stats.js';   // URL réelle de l'outil
   *         s.async = true;
   *         document.head.appendChild(s);
   *       } }
   *   ]
   * Règles :
   *  - créer l'élément <script> UNIQUEMENT dans charger() (jamais dans le HTML) ;
   *  - charger() n'est appelée qu'après un « oui » pour l'usage « statistiques »,
   *    et une seule fois par page ;
   *  - un script déjà chargé ne peut pas être déchargé : si l'utilisateur retire
   *    son accord, la page est rechargée (uniquement si un service a réellement
   *    été chargé) ;
   *  - mettre à jour la CSP de _headers (script-src / connect-src / img-src),
   *    cookies.html, README.md et VERSION ;
   *  - la ligne « Statistiques de visite » du panneau dit aujourd'hui qu'aucun
   *    outil n'est actif : adapter ce texte (fonction construirePanneau).
   *
   * Les vidéos et la carte ne passent pas par ce registre : ce sont les blocs
   * <div class="contenu-externe" data-usage="videos" data-src="..."> de la page.
   * Le registre « videos » sert à un éventuel service supplémentaire du même usage. */
  var SERVICES = {
    statistiques: [],
    videos: []
  };

  var servicesCharges = { statistiques: [], videos: [] };
  var choixSession = null;   // choix appliqué à cette page si localStorage est indisponible
  var panneau = null;        // éléments du panneau (créés à la première ouverture)
  var declencheur = null;
  var inertes = [];

  /* ---------- Stockage ---------- */

  function ajouterMois(date, n) {
    var d = new Date(date.getTime());
    var jour = d.getUTCDate();
    d.setUTCDate(1);
    d.setUTCMonth(d.getUTCMonth() + n);
    var dernier = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate();
    d.setUTCDate(Math.min(jour, dernier));
    return d;
  }

  function choixValide(c) {
    if (!c || typeof c !== 'object' || Array.isArray(c)) return false;
    var cles = Object.keys(c);
    if (cles.length !== USAGES.length) return false;
    return USAGES.every(function (u) { return typeof c[u] === 'boolean'; });
  }

  /* Renvoie le choix enregistré s'il est valide, sinon null. */
  function lireChoix() {
    var brut;
    try {
      brut = window.localStorage.getItem(CLE);
    } catch (e) {
      return choixSession;   // stockage indisponible : seulement le choix de cette page
    }
    if (!brut) return null;
    try {
      var o = JSON.parse(brut);
      if (!o || typeof o !== 'object' || o.version !== VERSION) return null;
      if (typeof o.date !== 'string' || typeof o.expire !== 'string') return null;
      var date = Date.parse(o.date);
      var expire = Date.parse(o.expire);
      if (isNaN(date) || isNaN(expire)) return null;
      if (expire <= Date.now()) return null;
      // Une date limite très au-delà de 6 mois est incohérente : on redemande.
      if (expire > ajouterMois(new Date(date), DUREE_MOIS).getTime() + 86400000) return null;
      if (!choixValide(o.choix)) return null;
      return { statistiques: o.choix.statistiques, videos: o.choix.videos };
    } catch (e) {
      return null;
    }
  }

  function enregistrerChoix(choix) {
    choixSession = { statistiques: choix.statistiques, videos: choix.videos };
    var maintenant = new Date();
    var valeur = {
      version: VERSION,
      date: maintenant.toISOString(),
      expire: ajouterMois(maintenant, DUREE_MOIS).toISOString(),
      choix: { statistiques: choix.statistiques, videos: choix.videos }
    };
    try {
      window.localStorage.setItem(CLE, JSON.stringify(valeur));
    } catch (e) { /* stockage indisponible : le choix ne vaut que pour cette page */ }
  }

  /* ---------- Contenus externes (vidéo, carte) ---------- */

  function afficherContenu(el) {
    if (el.querySelector('iframe')) return;
    var src = el.getAttribute('data-src');
    var url;
    try { url = new URL(src, window.location.href); } catch (e) { return; }
    if (url.protocol !== 'https:') return;
    var f = document.createElement('iframe');
    f.src = url.href;
    f.title = el.getAttribute('data-titre') || '';
    f.setAttribute('loading', 'lazy');
    f.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
    if (el.getAttribute('data-type') === 'video') {
      f.setAttribute('allow', 'accelerometer; encrypted-media; gyroscope; picture-in-picture');
      f.setAttribute('allowfullscreen', '');
    }
    el._placeholder = Array.prototype.slice.call(el.childNodes);
    el.replaceChildren(f);
    el.classList.add('est-charge');
    return f;
  }

  function masquerContenu(el) {
    if (!el.querySelector('iframe')) return;
    el.replaceChildren.apply(el, el._placeholder || []);
    el.classList.remove('est-charge');
  }

  function contenusExternes(usage) {
    return Array.prototype.slice.call(
      document.querySelectorAll('.contenu-externe[data-usage="' + usage + '"]'));
  }

  function chargerServices(usage) {
    SERVICES[usage].forEach(function (s) {
      if (servicesCharges[usage].indexOf(s.nom) !== -1) return;
      servicesCharges[usage].push(s.nom);
      try { s.charger(); } catch (e) { /* un service en échec ne bloque pas les autres */ }
    });
  }

  /* Applique un choix à la page. `precedent` : choix appliqué avant (ou null). */
  function appliquer(choix) {
    if (choix.statistiques) chargerServices('statistiques');
    if (choix.videos) {
      chargerServices('videos');
      contenusExternes('videos').forEach(afficherContenu);
    } else {
      contenusExternes('videos').forEach(masquerContenu);
    }
    if (!choix.statistiques && servicesCharges.statistiques.length > 0) {
      // Un script de statistiques déjà exécuté ne peut pas être déchargé :
      // on recharge la page, sans le script (le choix est déjà enregistré).
      window.location.reload();
    }
  }

  /* ---------- Panneau ---------- */

  function el(tag, attrs, enfants) {
    var n = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      if (k === 'texte') n.textContent = attrs[k];
      else n.setAttribute(k, attrs[k]);
    });
    (enfants || []).forEach(function (c) { n.appendChild(c); });
    return n;
  }

  function bouton(texte, id) {
    var attrs = { type: 'button', 'class': 'cs-bouton', texte: texte };
    if (id) attrs.id = id;
    return el('button', attrs);
  }

  function ligneUsage(id, titre, description) {
    var bascule = el('button', {
      type: 'button', role: 'switch', 'aria-checked': 'false', 'class': 'cs-bascule',
      id: 'cs-b-' + id, 'aria-labelledby': 'cs-t-' + id, 'aria-describedby': 'cs-d-' + id
    }, [el('span', { 'class': 'cs-etat', 'aria-hidden': 'true', texte: 'non' })]);
    bascule.setAttribute('data-usage', id);
    return el('div', { 'class': 'cs-usage' }, [
      el('div', { 'class': 'cs-usage-texte' }, [
        el('p', { 'class': 'cs-usage-titre', id: 'cs-t-' + id, texte: titre }),
        el('p', { 'class': 'cs-usage-desc', id: 'cs-d-' + id, texte: description })
      ]),
      bascule
    ]);
  }

  function construirePanneau() {
    var lien = el('a', { href: 'cookies.html', texte: 'En savoir plus', 'data-consentement-info': '' });
    var ecran1 = el('div', { 'class': 'cs-ecran', id: 'cs-ecran-1' }, [
      el('h2', { id: 'cs-titre-1', 'class': 'cs-titre', texte: 'Paramétrer vos choix' }),
      el('p', { id: 'cs-desc-1', 'class': 'cs-texte',
        texte: 'Ce site peut utiliser des statistiques de visite et afficher des vidéos et une carte fournies par des services externes. Rien n’est chargé sans votre accord.' }),
      el('p', { 'class': 'cs-texte' }, [lien]),
      el('div', { 'class': 'cs-boutons' }, [
        bouton('Tout refuser', 'cs-refuser'),
        bouton('Personnaliser', 'cs-personnaliser'),
        bouton('Tout accepter', 'cs-accepter')
      ])
    ]);
    var ecran2 = el('div', { 'class': 'cs-ecran', id: 'cs-ecran-2', hidden: '' }, [
      el('h2', { id: 'cs-titre-2', 'class': 'cs-titre', texte: 'Personnaliser vos choix' }),
      el('p', { id: 'cs-desc-2', 'class': 'cs-texte',
        texte: 'Chaque usage est désactivé tant que vous ne l’autorisez pas. Vous pouvez changer d’avis à tout moment via « Paramétrer vos choix » en bas de page.' }),
      ligneUsage('statistiques', 'Statistiques de visite',
        'Aucun outil de statistiques n’est actif à ce jour. Ce réglage ne s’appliquera que si un outil est ajouté un jour.'),
      ligneUsage('videos', 'Vidéos et carte',
        'Lecteur YouTube (Google) et carte OpenStreetMap : ces services externes reçoivent votre adresse IP et peuvent déposer des traceurs.'),
      el('div', { 'class': 'cs-boutons cs-boutons-2' }, [
        bouton('Retour', 'cs-retour'),
        bouton('Enregistrer mes choix', 'cs-enregistrer')
      ])
    ]);
    var dialogue = el('div', {
      'class': 'cs-dialogue', role: 'dialog', 'aria-modal': 'true', tabindex: '-1',
      'aria-labelledby': 'cs-titre-1', 'aria-describedby': 'cs-desc-1'
    }, [ecran1, ecran2]);
    var fond = el('div', { 'class': 'cs-fond', id: 'cs-fond' }, [dialogue]);

    panneau = { fond: fond, dialogue: dialogue, ecran1: ecran1, ecran2: ecran2 };

    fond.querySelector('#cs-refuser').addEventListener('click', toutRefuser);
    fond.querySelector('#cs-accepter').addEventListener('click', function () {
      valider({ statistiques: true, videos: true });
    });
    fond.querySelector('#cs-personnaliser').addEventListener('click', function () { montrerEcran(2); });
    fond.querySelector('#cs-retour').addEventListener('click', function () { montrerEcran(1); });
    fond.querySelector('#cs-enregistrer').addEventListener('click', function () {
      valider({
        statistiques: etatBascule('statistiques'),
        videos: etatBascule('videos')
      });
    });
    Array.prototype.forEach.call(fond.querySelectorAll('.cs-bascule'), function (b) {
      b.addEventListener('click', function () {
        definirBascule(b, b.getAttribute('aria-checked') !== 'true');
      });
    });
    lien.addEventListener('click', function (e) {
      // Sur la page cookies.html elle-même, le lien referme le panneau (sans rien
      // enregistrer) pour que l'on puisse lire la page ; ailleurs il navigue.
      if (new URL(lien.href).pathname === window.location.pathname) {
        e.preventDefault();
        fermer(false);
        var h1 = document.querySelector('h1');
        if (h1) focaliser(h1);
      }
    });
  }

  function definirBascule(b, actif) {
    b.setAttribute('aria-checked', actif ? 'true' : 'false');
    b.querySelector('.cs-etat').textContent = actif ? 'oui' : 'non';
  }

  function etatBascule(usage) {
    return panneau.fond.querySelector('#cs-b-' + usage).getAttribute('aria-checked') === 'true';
  }

  function montrerEcran(n) {
    panneau.ecran1.hidden = n !== 1;
    panneau.ecran2.hidden = n !== 2;
    panneau.dialogue.setAttribute('aria-labelledby', 'cs-titre-' + n);
    panneau.dialogue.setAttribute('aria-describedby', 'cs-desc-' + n);
    panneau.dialogue.scrollTop = 0;
    panneau.dialogue.focus();
  }

  function focaliser(cible) {
    if (!cible) return;
    if (!cible.hasAttribute('tabindex') && !/^(A|BUTTON|INPUT|SELECT|TEXTAREA|IFRAME)$/.test(cible.tagName)) {
      cible.setAttribute('tabindex', '-1');
      cible.addEventListener('blur', function () { cible.removeAttribute('tabindex'); }, { once: true });
    }
    cible.focus();
  }

  function elementsFocalisables() {
    var ecran = panneau.ecran1.hidden ? panneau.ecran2 : panneau.ecran1;
    return Array.prototype.slice.call(ecran.querySelectorAll('a[href], button:not([disabled])'));
  }

  function surClavier(e) {
    if (e.key === 'Escape' || e.key === 'Esc') {
      e.preventDefault();
      e.stopPropagation();
      toutRefuser();
      return;
    }
    if (e.key !== 'Tab') return;
    var liste = elementsFocalisables();
    if (!liste.length) return;
    var actif = document.activeElement;
    var premier = liste[0];
    var dernier = liste[liste.length - 1];
    var dedans = panneau.dialogue.contains(actif) && actif !== panneau.dialogue;
    if (e.shiftKey) {
      if (!dedans || actif === premier) { e.preventDefault(); dernier.focus(); }
    } else if (!dedans || actif === dernier) {
      e.preventDefault();
      premier.focus();
    }
  }

  function ouvrir(source) {
    if (!panneau) construirePanneau();
    if (panneau.fond.isConnected) return;
    declencheur = source || document.activeElement;
    var courant = lireChoix() || { statistiques: false, videos: false };
    definirBascule(panneau.fond.querySelector('#cs-b-statistiques'), courant.statistiques);
    definirBascule(panneau.fond.querySelector('#cs-b-videos'), courant.videos);
    panneau.ecran1.hidden = false;
    panneau.ecran2.hidden = true;
    panneau.dialogue.setAttribute('aria-labelledby', 'cs-titre-1');
    panneau.dialogue.setAttribute('aria-describedby', 'cs-desc-1');
    document.body.appendChild(panneau.fond);
    inertes = [];
    Array.prototype.forEach.call(document.body.children, function (c) {
      if (c !== panneau.fond && !c.inert) { c.inert = true; inertes.push(c); }
    });
    document.documentElement.classList.add('cs-ouvert');
    document.addEventListener('keydown', surClavier, true);
    panneau.dialogue.focus();
  }

  /* Ferme le panneau. `restaurerFocus` : rendre le focus au déclencheur. */
  function fermer(restaurerFocus) {
    if (!panneau || !panneau.fond.isConnected) return;
    document.removeEventListener('keydown', surClavier, true);
    panneau.fond.remove();
    inertes.forEach(function (c) { c.inert = false; });
    inertes = [];
    document.documentElement.classList.remove('cs-ouvert');
    if (restaurerFocus === false) return;
    var cible = declencheur;
    if (!cible || !cible.isConnected) {
      cible = cible && cible._parentContenu && cible._parentContenu.isConnected ? cible._parentContenu : null;
    }
    if (!cible || cible === document.body) cible = document.querySelector('main');
    focaliser(cible);
  }

  function valider(choix) {
    enregistrerChoix(choix);
    fermer(true);
    appliquer(choix);
  }

  function toutRefuser() {
    valider({ statistiques: false, videos: false });
  }

  /* ---------- Branchements ---------- */

  document.addEventListener('click', function (e) {
    var t = e.target;
    if (!t || !t.closest) return;
    var ouvreur = t.closest('[data-consentement-ouvrir]');
    if (ouvreur) {
      e.preventDefault();
      // Mémorise le bloc parent : si le contenu est chargé ensuite, le lien disparaît.
      ouvreur._parentContenu = ouvreur.closest('.contenu-externe');
      ouvrir(ouvreur);
      return;
    }
    var afficher = t.closest('[data-afficher]');
    if (afficher) {
      // Action explicite de l'utilisateur : ce seul élément, pour cette page, sans
      // modifier le choix enregistré.
      var bloc = afficher.closest('.contenu-externe');
      if (bloc) {
        var f = afficherContenu(bloc);
        if (f) f.focus();
      }
    }
  });

  function init() {
    // Sans JavaScript, ces boutons ne feraient rien : on ne les montre qu'ici.
    Array.prototype.forEach.call(document.querySelectorAll('[data-afficher]'), function (b) {
      b.hidden = false;
    });
    var choix = lireChoix();
    if (choix) {
      choixSession = choix;
      appliquer(choix);
    } else {
      ouvrir(null);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();

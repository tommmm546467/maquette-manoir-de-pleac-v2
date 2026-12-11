/* Le Manoir de Pléac : données de démonstration pour le panneau de réservation OBT.
 *
 * Le panneau est le vrai script de l'application (obt-gestion.com/blocks/obt-booking.js). Le Manoir de Pléac n'a pas
 * de compte dans l'application : ce fichier répond à sa place, dans le navigateur, pour une adresse factice (DEMO_API).
 * Rien n'est lu dans l'application et rien n'y est écrit ; la demande finale n'est envoyée nulle part.
 *
 * Tarifs : ceux du site de Stéphanie (manoirdepleac.com, relevés le 08/12/2026 dans _recherche/textes/) :
 *  - le Chêne, le Cèdre et le manoir entier : la grille « Nos tarifs au fil de l'année » de la page de réservation,
 *    lue comme « 2 nuits | semaine » pour chaque logement. Le panneau prend le prix des 2 nuits divisé par 2 pour une
 *    nuit (en juillet et en août, où la grille ne donne que la semaine : la semaine divisée par 7). Cette lecture de
 *    la grille est à confirmer avec Stéphanie : sa grille et sa page « Tarifs » ne disent pas la même chose (README) ;
 *  - lits d'appoint du manoir entier, de 20 à 28 couchages : 350 € la nuit ;
 *  V2 du 11/12/2026 : plus de chambres d'hôtes (Stéphanie les retire du futur site) ; le panneau ne propose que les gîtes
 *  et le domaine entier. Les lodges ne se réservent pas : projet pour 2028.
 * Dates prises : un exemple ; l'agenda de Stéphanie les remplacera à la mise en service.
 */
(function () {
  "use strict";
  var DEMO_API = "https://demo-manoir-de-pleac.obt.invalid";
  var DEMO_ENVOI = "https://demo-manoir-de-pleac.obt.invalid/envoi";

  var JOUR = 86400000;
  var iso = function (d) { return d.toISOString().slice(0, 10); };
  var date = function (s) { return new Date(s + "T00:00:00Z"); };
  var auj = new Date(Date.UTC(new Date().getFullYear(), new Date().getMonth(), new Date().getDate()));
  var an = auj.getUTCFullYear();
  var plus = function (n) { return iso(new Date(auj.getTime() + n * JOUR)); };

  var IMG = "images/";
  var LOGEMENTS = [
    { id: "chene", name: "Le Chêne, jusqu’à 9 personnes", kind: "gite", capacity: 9, minNights: 2, contains: [], image: IMG + "chene/salon.jpg",
      note: "210 m² sur deux niveaux, quatre chambres dont deux suites, la piscine-spa et le parc" },
    { id: "cedre", name: "Le Cèdre, jusqu’à 12 personnes", kind: "gite", capacity: 12, minNights: 2, contains: [], image: IMG + "cedre/sejour.jpg",
      note: "150 m², trois chambres dont un dortoir, un salon de 60 m² et la piscine-spa" },
    { id: "manoir", name: "Le domaine entier, 28 couchages", kind: "gite", capacity: 28, minNights: 2, contains: ["chene", "cedre"], image: IMG + "manoir/facade-ciel.jpg",
      note: "Le Chêne et le Cèdre réunis : sept chambres dont un dortoir, deux salles à manger, deux cuisines" },
  ];

  // Un exemple de dates prises pour les logements
  var PRIS = { chene: [{ start: plus(6), end: plus(8) }], cedre: [{ start: plus(13), end: plus(16) }], manoir: [{ start: plus(27), end: plus(30) }] };
  var FERME = {};
  [an, an + 1].forEach(function (a) {
    PRIS.manoir.push({ start: a + "-12-23", end: a + "-12-27" }, { start: a + "-12-30", end: (a + 1) + "-01-03" });
  });

  // Prix d'une nuit, en centimes, par début de période : [mois-jour, Cèdre, Chêne, manoir entier]
  var SAISONS = [
    ["01-01", 125000, 125000, 300000], ["01-04", 70000, 75000, 200000], ["03-16", 75000, 80000, 200000], ["04-17", 80000, 90000, 220000],
    ["05-04", 100000, 110000, 225000], ["06-26", 120000, 125000, 250000], ["07-10", 71400, 74300, 275000], ["07-18", 75700, 78600, 300000],
    ["07-31", 78600, 82900, 325000], ["08-08", 71400, 74600, 220000], ["08-17", 68600, 74300, 240000], ["09-01", 100000, 110000, 235000],
    ["10-05", 85000, 95000, 220000], ["10-20", 92500, 100000, 230000], ["11-12", 75000, 80000, 200000], ["12-23", 125000, 125000, 250000],
    ["12-30", 125000, 125000, 300000],
  ];
  var COLONNE = { cedre: 1, chene: 2, manoir: 3 };
  var SUPPLEMENT_APPOINTS = 35000; // le manoir entier, de 20 à 28 couchages

  var OPTIONS = [
    { id: "lit-bebe", name: "Lit bébé ou enfant et chaise haute (sur demande)", priceCents: 0, unit: "sejour" },
  ].map(function (o) {
    return { id: o.id, name: o.name, priceCents: o.priceCents, unit: o.unit, logementIds: [], appliesTo: "all",
      minGuests: null, minNights: null, included: false, mandatory: false, maxGuests: null, maxNights: null,
      periodStart: null, periodEnd: null, includedGuests: null, adultsOnly: false };
  });

  var CONDITIONS = [
    { id: "arrivee", title: "Arrivée et départ", body: "En week-end : arrivée le vendredi à 16 h, départ le dimanche à 11 h, deux nuits au moins. Pour une arrivée plus tôt, à voir avec Stéphanie." },
    { id: "linge", title: "Linge", body: "Lits faits à l’arrivée, linge de maison fourni (draps, serviettes de toilette, torchons)." },
    { id: "acompte", title: "Acompte et solde", body: "Acompte de 30 % à la réservation, non remboursable. Solde de 70 % sept jours avant l’arrivée." },
    { id: "annulation", title: "Annulation", body: "Plus de 14 jours avant l’arrivée : l’acompte reste dû. À 14 jours : 50 % du séjour. Moins de 14 jours : la totalité." },
    { id: "caution", title: "Caution", body: "Une caution est demandée avant l’entrée dans les lieux (1 000 € pour un gîte). Elle est restituée quinze jours après le départ." },
    { id: "regles", title: "Le domaine", body: "Les animaux ne sont plus acceptés. Les installations ne sont pas adaptées aux personnes à mobilité réduite." },
  ];
  var QUESTIONS = [
    { id: "heure", label: "À quelle heure pensez-vous arriver ?" },
    { id: "groupe", label: "Qui vient ? Une famille, des amis, un événement ?" },
    { id: "bebe", label: "Avez-vous besoin d’un lit bébé ou d’une chaise haute ?" },
  ];

  var nuits = function (a, b) { return Math.round((date(b) - date(a)) / JOUR); };
  var chevauche = function (a, b, r) { return a < r.end && r.start < b; };
  var byId = function (id) { return LOGEMENTS.filter(function (l) { return l.id === id; })[0]; };
  // tout ce qui est contenu dans un logement, de proche en proche (le domaine entier contient le Chêne et le Cèdre)
  var contenus = function (l) { var r = []; l.contains.forEach(function (id) { r.push(id); r = r.concat(contenus(byId(id))); }); return r; };
  var contenants = function (l) {
    var r = [];
    LOGEMENTS.forEach(function (x) { if (contenus(x).indexOf(l.id) >= 0) r.push(x.id); });
    return r;
  };
  // un logement est libre si ni lui, ni ce qu'il contient, ni ce qui le contient n'est pris
  var lies = function (l) { return [l.id].concat(contenus(l), contenants(l)); };
  var libre = function (l, a, b) {
    return !lies(l).some(function (id) { return (PRIS[id] || []).some(function (r) { return chevauche(a, b, r); }); })
      && !(FERME[l.id] || []).some(function (r) { return chevauche(a, b, r); });
  };

  function prixNuit(l, jour, g) {
    var md = jour.slice(5), ligne = SAISONS[0];
    SAISONS.forEach(function (s) { if (s[0] <= md) ligne = s; });
    return ligne[COLONNE[l.id]] + (l.id === "manoir" && g > 20 ? SUPPLEMENT_APPOINTS : 0);
  }
  function prixNuits(l, a, b, g) {
    var t = [];
    for (var i = 0; i < nuits(a, b); i++) {
      var d = iso(new Date(date(a).getTime() + i * JOUR));
      t.push({ date: d, priceCents: prixNuit(l, d, g) });
    }
    return t;
  }
  var somme = function (t) { return t.reduce(function (s, x) { return s + x.priceCents; }, 0); };

  function planning() {
    return { hidden: false, today: iso(auj), privacyUrl: null, questions: QUESTIONS, conditions: CONDITIONS, options: OPTIONS,
      logements: LOGEMENTS.map(function (l) {
        var pris = [];
        lies(l).forEach(function (id) { pris = pris.concat(PRIS[id] || []); });
        pris = pris.concat(FERME[l.id] || []);
        return { id: l.id, name: l.name, kind: l.kind, capacity: l.capacity, note: l.note, image: new URL(l.image, location.href).href,
          minNights: l.minNights, minStays: [], contains: l.contains, occupied: pris };
      }) };
  }

  function disponibilites(p) {
    var a = p.get("start"), b = p.get("end"), g = +p.get("guests") || 1, n = nuits(a, b);
    return { hidden: false, nights: n, guests: g, logements: LOGEMENTS.map(function (l) {
      var ok = libre(l, a, b), assez = n >= l.minNights;
      return { id: l.id, name: l.name, kind: l.kind, capacity: l.capacity, note: l.note, image: new URL(l.image, location.href).href,
        fits: g <= l.capacity, minNights: l.minNights, available: ok && assez,
        reason: !ok ? "occupe" : !assez ? "nuits_minimum" : g > l.capacity ? "places" : null,
        accommodationCents: ok && assez ? somme(prixNuits(l, a, b, g)) : null };
    }) };
  }

  function devis(p) {
    var ids = (p.get("logement") || "").split(",").filter(Boolean), a = p.get("start"), b = p.get("end");
    var g = +p.get("guests") || 1, enfants = +p.get("children") || 0, n = nuits(a, b);
    var choisis = ids.map(byId).filter(Boolean);
    var recouvre = choisis.some(function (l) { return lies(l).some(function (c) { return c !== l.id && ids.indexOf(c) >= 0; }); });
    var dispo = choisis.length > 0 && !recouvre && choisis.every(function (l) { return libre(l, a, b) && n >= l.minNights; });
    var places = choisis.reduce(function (s, l) { return s + l.capacity; }, 0);
    var lignes = [], nuitees = {};
    choisis.forEach(function (l) {
      var t = prixNuits(l, a, b, g);
      t.forEach(function (x) { nuitees[x.date] = (nuitees[x.date] || 0) + x.priceCents; });
      lignes.push({ id: l.id, name: l.name, accommodationCents: somme(t) });
    });
    var hebergement = lignes.reduce(function (s, x) { return s + x.accommodationCents; }, 0);
    var voulues = {};
    (p.get("options") || "").split(",").filter(Boolean).forEach(function (t) { var x = t.split(":"); voulues[x[0]] = +x[1] || 1; });
    var extras = OPTIONS.filter(function (o) { return voulues[o.id]; }).map(function (o) {
      var q = o.unit === "sejour" ? 1 : o.unit === "personne" ? g : o.unit === "personne_nuit" ? g * n : n;
      return { id: o.id, name: o.name, unit: o.unit, quantity: q, unitPriceCents: o.priceCents, totalCents: o.priceCents * q };
    });
    var options = extras.reduce(function (s, x) { return s + x.totalCents; }, 0);
    return { hidden: false, available: dispo && g <= places, nights: n, guests: g, children: enfants,
      minNights: choisis.length ? Math.max.apply(null, choisis.map(function (l) { return l.minNights; })) : 1, capacity: places,
      nightly: Object.keys(nuitees).sort().map(function (d) { return { date: d, priceCents: nuitees[d] }; }),
      lines: lignes, accommodationCents: hebergement, extras: extras, totalCents: hebergement + options };
  }

  var repondre = function (corps) {
    return Promise.resolve(new Response(JSON.stringify(corps), { status: 200, headers: { "Content-Type": "application/json" } }));
  };
  var vraiFetch = window.fetch.bind(window);
  window.fetch = function (entree, init) {
    var url = typeof entree === "string" ? entree : entree && entree.url;
    if (!url || url.indexOf(DEMO_API) !== 0) return vraiFetch(entree, init);
    var u = new URL(url);
    // Démonstration : la demande et l'e-mail ne partent nulle part, le visiteur voit simplement « Merci »
    if (url.indexOf(DEMO_ENVOI) === 0 || /\/requests$/.test(u.pathname)) return repondre({ success: true, demo: true });
    if (/\/image\//.test(u.pathname)) return vraiFetch(entree, init);
    if (/\/planning$/.test(u.pathname)) return repondre(planning());
    if (/\/availability$/.test(u.pathname)) return repondre(disponibilites(u.searchParams));
    if (/\/quote$/.test(u.pathname)) return repondre(devis(u.searchParams));
    return Promise.resolve(new Response("{}", { status: 404 }));
  };

  // Retour de Tom du 11/12/2026 : le panneau sert à réserver un hébergement (les événements passent par le contact).
  // Le titre « Réserver » du panneau devient « Réservez votre hébergement » ; à la mise en ligne, un réglage de l'application le remplacera.
  var TITRES = { fr: ["Réserver", "Réservez votre hébergement"], en: ["Book", "Book your stay"] };
  var langue = (document.documentElement.getAttribute("lang") || "fr").slice(0, 2);
  var titre = TITRES[langue] || TITRES.fr;
  new MutationObserver(function () {
    var h = document.querySelector(".obt-bk-head h2");
    if (h && h.textContent === titre[0]) h.textContent = titre[1];
  }).observe(document.documentElement, { childList: true, subtree: true });
})();

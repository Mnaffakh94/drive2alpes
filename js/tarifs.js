/* =====================================================================
   DRIVE2ALPES – PRIX ET RÈGLES DE RÉSERVATION
   Ce fichier est utilisé à la fois par le site (affichage du prix)
   et par les fonctions Netlify (calcul de l'acompte encaissé par SumUp, côté serveur).
   Pour changer un prix, modifiez-le ICI : le site et le paiement suivront.
   ===================================================================== */
(function (racine, fabrique) {
  if (typeof module === "object" && module.exports) module.exports = fabrique();
  else racine.TARIFS = fabrique();
})(typeof self !== "undefined" ? self : this, function () {

  const CONFIG = {
    nom: "DRIVE2ALPES",
    telephone: "+33 6 22 05 90 76",
    whatsapp: "33622059076",
    placesMax: 7,            // passagers maximum dans le van Mercedes
    valisesMax: 14,          // valises maximum
    skisMax: 7,              // skis / snowboards maximum
    photoVan: "vans/van-neige.jpg",
    acomptePourcent: 30,     // acompte payé en ligne avec SumUp ; le reste est payé au chauffeur le jour du trajet
    prixMinimum: 115,        // prix minimum d'un trajet depuis une ville / gare ou entre deux stations
    adsConversionReservation: "AW-18593137034/7nWcCLX3w84dEIqD86FF"   // Google Ads : action « Réservation DRIVE2ALPES » (mettre "" pour désactiver)
  };

  /* Options (en euros) */
  const OPTIONS = {
    siegeBebe: 0,            // siège bébé / rehausseur : OFFERT (mettre un prix ici pour le faire payer)
    siegesMax: 3,            // nombre maximum de sièges bébé
    arretCourses: 0          // arrêt courses au supermarché : OFFERT
  };

  const AEROPORTS = {
    geneve:   { code: "GVA" },
    lyon:     { code: "LYS" },
    chambery: { code: "CMF" },
    grenoble: { code: "GNB" },
    zurich:   { code: "ZRH" },
    malpensa: { code: "MXP" },
    linate:   { code: "LIN" },
    bergamo:  { code: "BGY" },
    turin:    { code: "TRN" },
    munich:   { code: "MUC" },
    innsbruck:{ code: "INN" },
    salzburg: { code: "SZG" }
  };

  /* Départs depuis une ville (centre-ville, hôtel, adresse dans la ville) */
  const VILLES = {
    "v-geneve":    { nom: "Genève" },
    "v-lausanne":  { nom: "Lausanne" },
    "v-lyon":      { nom: "Lyon" },
    "v-annecy":    { nom: "Annecy" },
    "v-chambery":  { nom: "Chambéry" },
    "v-grenoble":  { nom: "Grenoble" },
    "v-zurich":    { nom: "Zurich" },
    "v-milan":     { nom: "Milan" },
    "v-turin":     { nom: "Turin" },
    "v-munich":    { nom: "Munich" },
    "v-innsbruck": { nom: "Innsbruck" },
    "v-salzbourg": { nom: "Salzbourg" },
    "v-moutiers":  { nom: "Moûtiers (gare)" }
  };

  /* alt = altitude en mètres · photo = numéro de la photo Pexels (licence gratuite) */
  const STATIONS = {
    "chamonix":       { nom: "Chamonix-Mont-Blanc", massif: "Mont-Blanc",       alt: 1035, photo: 8253147 },
    "megeve":         { nom: "Megève",              massif: "Mont-Blanc",       alt: 1113, photo: 19727169 },
    "avoriaz":        { nom: "Avoriaz",             massif: "Portes du Soleil", alt: 1800, photo: 35814411 },
    "morzine":        { nom: "Morzine",             massif: "Portes du Soleil", alt: 1000, photo: 13356970 },
    "la-clusaz":      { nom: "La Clusaz",           massif: "Aravis",           alt: 1100, photo: 12744833 },
    "courchevel":     { nom: "Courchevel",          massif: "3 Vallées",        alt: 1850, photo: 30401227 },
    "meribel":        { nom: "Méribel",             massif: "3 Vallées",        alt: 1450, photo: 5751043 },
    "val-thorens":    { nom: "Val Thorens",         massif: "3 Vallées",        alt: 2300, photo: 2411714 },
    "la-plagne":      { nom: "La Plagne",           massif: "Paradiski",        alt: 1970, photo: 20047145 },
    "tignes":         { nom: "Tignes",              massif: "Espace Killy",     alt: 2100, photo: 35567394 },
    "val-disere":     { nom: "Val d'Isère",         massif: "Espace Killy",     alt: 1850, photo: 7440149 },
    "les-deux-alpes": { nom: "Les Deux Alpes",      massif: "Oisans",           alt: 1650, photo: 31407306 },
    "alpe-dhuez":     { nom: "L'Alpe d'Huez",       massif: "Oisans",           alt: 1860, photo: 4081281 },
    "les-arcs":             { nom: "Les Arcs", massif: "Paradiski", alt: 1800, photo: 30081910 },
    "les-menuires":         { nom: "Les Menuires", massif: "3 Vallées", alt: 1850, photo: 8430872 },
    "la-tania":             { nom: "La Tania", massif: "3 Vallées", alt: 1350, photo: 8412597 },
    "brides-les-bains":     { nom: "Brides-les-Bains", massif: "3 Vallées", alt: 600, photo: 235642 },
    "flaine":               { nom: "Flaine", massif: "Grand Massif", alt: 1600, photo: 28701677 },
    "les-gets":             { nom: "Les Gets", massif: "Portes du Soleil", alt: 1172, photo: 2583494 },
    "chatel":               { nom: "Châtel", massif: "Portes du Soleil", alt: 1200, photo: 326057 },
    "abondance":            { nom: "Abondance", massif: "Portes du Soleil", alt: 930, photo: 31499114 },
    "combloux":             { nom: "Combloux", massif: "Mont-Blanc", alt: 1000, photo: 29042798 },
    "chamrousse":           { nom: "Chamrousse", massif: "Belledonne", alt: 1650, photo: 691668 },
    "serre-chevalier":      { nom: "Serre Chevalier", massif: "Hautes-Alpes", alt: 1350, photo: 1002722 },
    "montgenevre":          { nom: "Montgenèvre", massif: "Voie Lactée", alt: 1860, photo: 28179091 },
    "verbier":              { nom: "Verbier", massif: "4 Vallées", alt: 1500, photo: 34110182 },
    "zermatt":              { nom: "Zermatt (Täsch)", massif: "Cervin", alt: 1608, photo: 6344695 },
    "saas-fee":             { nom: "Saas-Fee", massif: "Valais", alt: 1800, photo: 18734945 },
    "crans-montana":        { nom: "Crans-Montana", massif: "Valais", alt: 1500, photo: 2832022 },
    "champery":             { nom: "Champéry", massif: "Portes du Soleil", alt: 1050, photo: 12470879 },
    "champoussin":          { nom: "Champoussin", massif: "Portes du Soleil", alt: 1580, photo: 34126401 },
    "grindelwald":          { nom: "Grindelwald", massif: "Jungfrau", alt: 1034, photo: 15246096 },
    "lauterbrunnen":        { nom: "Lauterbrunnen", massif: "Jungfrau", alt: 795, photo: 30441907 },
    "davos":                { nom: "Davos", massif: "Grisons", alt: 1560, photo: 30131130 },
    "st-moritz":            { nom: "Saint-Moritz", massif: "Engadine", alt: 1822, photo: 34125806 },
    "laax":                 { nom: "Laax", massif: "Grisons", alt: 1016, photo: 306002 },
    "cervinia":             { nom: "Breuil-Cervinia", massif: "Cervin", alt: 2050, photo: 11095235 },
    "champoluc":            { nom: "Champoluc", massif: "Monterosa", alt: 1568, photo: 20450245 },
    "gressoney":            { nom: "Gressoney", massif: "Monterosa", alt: 1637, photo: 22027198 },
    "la-thuile":            { nom: "La Thuile", massif: "Vallée d'Aoste", alt: 1441, photo: 18748571 },
    "aoste":                { nom: "Aoste", massif: "Vallée d'Aoste", alt: 583, photo: 6128537 },
    "sestriere":            { nom: "Sestrières", massif: "Voie Lactée", alt: 2035, photo: 30729993 },
    "sauze-doulx":          { nom: "Sauze d'Oulx", massif: "Voie Lactée", alt: 1509, photo: 30359258 },
    "livigno":              { nom: "Livigno", massif: "Valteline", alt: 1816, photo: 25858832 },
    "bormio":               { nom: "Bormio", massif: "Valteline", alt: 1225, photo: 13639243 },
    "madonna-di-campiglio": { nom: "Madonna di Campiglio", massif: "Dolomites de Brenta", alt: 1550, photo: 15334612 },
    "cortina":              { nom: "Cortina d'Ampezzo", massif: "Dolomites", alt: 1224, photo: 29794380 },
    "alta-badia":           { nom: "Alta Badia", massif: "Dolomites", alt: 1568, photo: 785166 },
    "st-anton":             { nom: "Sankt Anton am Arlberg", massif: "Arlberg", alt: 1304, photo: 10492675 },
    "lech":                 { nom: "Lech am Arlberg", massif: "Arlberg", alt: 1444, photo: 3600567 },
    "ischgl":               { nom: "Ischgl", massif: "Paznaun", alt: 1377, photo: 3800412 },
    "galtur":               { nom: "Galtür", massif: "Paznaun", alt: 1584, photo: 1303568 },
    "kappl":                { nom: "Kappl", massif: "Paznaun", alt: 1258, photo: 1366919 },
    "serfaus":              { nom: "Serfaus", massif: "Tyrol", alt: 1427, photo: 15835820 },
    "solden":               { nom: "Sölden", massif: "Ötztal", alt: 1368, photo: 14095585 },
    "obergurgl":            { nom: "Obergurgl", massif: "Ötztal", alt: 1930, photo: 33189423 },
    "mayrhofen":            { nom: "Mayrhofen", massif: "Zillertal", alt: 630, photo: 18813182 },
    "hintertux":            { nom: "Hintertux", massif: "Zillertal", alt: 1500, photo: 20074935 },
    "kitzbuhel":            { nom: "Kitzbühel", massif: "Alpes de Kitzbühel", alt: 762, photo: 1362223 },
    "saalbach":             { nom: "Saalbach-Hinterglemm", massif: "Salzbourg", alt: 1003, photo: 16023155 },
    "zell-am-see":          { nom: "Zell am See", massif: "Zell am See-Kaprun", alt: 757, photo: 958318 },
    "kaprun":               { nom: "Kaprun", massif: "Zell am See-Kaprun", alt: 786, photo: 287228 },
    "bad-gastein":          { nom: "Bad Gastein", massif: "Gastein", alt: 1002, photo: 869263 }
  };

  /* Prix d'un trajet (aller simple), en euros, pour le van Mercedes entier (1 à 7 passagers).
     Grille de décembre 2026 : prix = ancien prix × 1,15 / 0,9,
     arrondi aux 5 €, jamais en dessous de 1,70 €/km (distance routière réelle).
     Minimum depuis une ville / gare ou entre deux stations : 115 €. */
  const TRAJETS = [
    { a: "geneve",   s: "chamonix",       duree: "1 h 30",   prive: 210 },  // 90 km · avant 165 € → ×1,15/0,9
    { a: "geneve",   s: "megeve",         duree: "1 h 15",   prive: 200 },  // 78 km · avant 158 € → ×1,15/0,9
    { a: "geneve",   s: "avoriaz",        duree: "1 h 30",   prive: 215 },  // 89 km · avant 167 € → ×1,15/0,9
    { a: "geneve",   s: "morzine",        duree: "1 h 30",   prive: 240 },  // 76 km · avant 186 € → ×1,15/0,9
    { a: "geneve",   s: "courchevel",     duree: "2 h 10",   prive: 320 },  // 148 km · avant 252 € → ×1,15/0,9
    { a: "geneve",   s: "meribel",        duree: "≈ 2 h 15", prive: 305 },  // 141 km · avant 239 € → ×1,15/0,9
    { a: "geneve",   s: "la-plagne",      duree: "2 h 20",   prive: 340 },  // 157 km · avant 267 € → ×1,15/0,9
    { a: "geneve",   s: "tignes",         duree: "2 h 40",   prive: 395 },  // 181 km · avant 309 € → ×1,15/0,9
    { a: "geneve",   s: "val-disere",     duree: "≈ 2 h 50", prive: 395 },  // 183 km · avant 311 € → ×1,15/0,9
    { a: "geneve",   s: "val-thorens",    duree: "2 h 30",   prive: 350 },  // 160 km · avant 273 € → ×1,15/0,9
    { a: "geneve",   s: "les-deux-alpes", duree: "3 h",      prive: 475 },  // 219 km · avant 373 € → ×1,15/0,9
    { a: "chambery", s: "chamonix",       duree: "≈ 1 h 45", prive: 355 },  // 139 km · avant 278 € → ×1,15/0,9
    { a: "chambery", s: "megeve",         duree: "≈ 1 h 25", prive: 240 },  // 93 km · avant 186 € → ×1,15/0,9
    { a: "chambery", s: "la-clusaz",      duree: "≈ 1 h 20", prive: 210 },  // 82 km · avant 164 € → ×1,15/0,9
    { a: "chambery", s: "val-thorens",    duree: "≈ 1 h 50", prive: 310 },  // 121 km · avant 242 € → ×1,15/0,9
    { a: "grenoble", s: "chamonix",       duree: "≈ 2 h 30", prive: 615 },  // 219 km · avant 482 € → ×1,15/0,9
    { a: "grenoble", s: "tignes",         duree: "≈ 2 h 50", prive: 585 },  // 209 km · avant 458 € → ×1,15/0,9
    { a: "grenoble", s: "val-thorens",    duree: "≈ 2 h 25", prive: 525 },  // 187 km · avant 411 € → ×1,15/0,9
    { a: "lyon",     s: "alpe-dhuez",     duree: "≈ 2 h 15", prive: 385 },  // 154 km · avant 300 € → ×1,15/0,9
    { a: "lyon",     s: "les-deux-alpes", duree: "≈ 2 h 15", prive: 505 },  // 158 km · avant 397 € → ×1,15/0,9
    { a: "lyon",     s: "val-thorens",    duree: "≈ 2 h 30", prive: 435 },  // 199 km · avant 339 € → ×1,15/0,9
    /* geneve */
    { a: "geneve",   s: "verbier",               duree: "≈ 2 h 10",  prive: 355 },  // 162 km · avant 276 € → ×1,15/0,9
    { a: "geneve",   s: "zermatt",               duree: "≈ 3 h",     prive: 665 },  // 231 km · avant 522 € → ×1,15/0,9
    { a: "geneve",   s: "grindelwald",           duree: "≈ 3 h 05",  prive: 640 },  // 233 km · avant 500 € → ×1,15/0,9
    /* chambery */
    { a: "chambery", s: "courchevel",            duree: "≈ 1 h 35",  prive: 280 },  // 109 km · avant 218 € → ×1,15/0,9
    { a: "chambery", s: "flaine",                duree: "≈ 1 h 50",  prive: 325 },  // 128 km · avant 256 € → ×1,15/0,9
    { a: "chambery", s: "la-plagne",             duree: "≈ 1 h 45",  prive: 300 },  // 118 km · avant 236 € → ×1,15/0,9
    { a: "chambery", s: "les-arcs",              duree: "≈ 2 h",     prive: 345 },  // 135 km · avant 270 € → ×1,15/0,9
    { a: "chambery", s: "les-gets",              duree: "≈ 1 h 40",  prive: 300 },  // 118 km · avant 236 € → ×1,15/0,9
    { a: "chambery", s: "meribel",               duree: "≈ 1 h 25",  prive: 260 },  // 102 km · avant 204 € → ×1,15/0,9
    { a: "chambery", s: "morzine",               duree: "≈ 1 h 50",  prive: 320 },  // 125 km · avant 250 € → ×1,15/0,9
    { a: "chambery", s: "tignes",                duree: "≈ 2 h 10",  prive: 365 },  // 142 km · avant 284 € → ×1,15/0,9
    { a: "chambery", s: "les-menuires",          duree: "≈ 1 h 35",  prive: 285 },  // 112 km · avant 224 € → ×1,15/0,9
    /* grenoble */
    { a: "grenoble", s: "alpe-dhuez",            duree: "≈ 1 h 40",  prive: 300 },  // 107 km · avant 233 € → ×1,15/0,9
    { a: "grenoble", s: "chamrousse",            duree: "≈ 1 h 15",  prive: 225 },  // 80 km · avant 176 € → ×1,15/0,9
    { a: "grenoble", s: "courchevel",            duree: "≈ 2 h 15",  prive: 490 },  // 175 km · avant 385 € → ×1,15/0,9
    { a: "grenoble", s: "la-plagne",             duree: "≈ 2 h 20",  prive: 520 },  // 184 km · avant 405 € → ×1,15/0,9
    { a: "grenoble", s: "les-arcs",              duree: "≈ 2 h 40",  prive: 565 },  // 201 km · avant 442 € → ×1,15/0,9
    { a: "grenoble", s: "les-deux-alpes",        duree: "≈ 1 h 40",  prive: 310 },  // 110 km · avant 242 € → ×1,15/0,9
    { a: "grenoble", s: "meribel",               duree: "≈ 2 h 05",  prive: 475 },  // 168 km · avant 370 € → ×1,15/0,9
    { a: "grenoble", s: "val-disere",            duree: "≈ 2 h 55",  prive: 590 },  // 210 km · avant 462 € → ×1,15/0,9
    /* lyon */
    { a: "lyon",     s: "courchevel",            duree: "≈ 2 h 20",  prive: 405 },  // 187 km · avant 318 € → ×1,15/0,9
    { a: "lyon",     s: "la-plagne",             duree: "≈ 2 h 25",  prive: 425 },  // 196 km · avant 333 € → ×1,15/0,9
    { a: "lyon",     s: "meribel",               duree: "≈ 2 h 10",  prive: 390 },  // 180 km · avant 306 € → ×1,15/0,9
    { a: "lyon",     s: "morzine",               duree: "≈ 2 h 30",  prive: 440 },  // 202 km · avant 343 € → ×1,15/0,9
    { a: "lyon",     s: "avoriaz",               duree: "≈ 2 h 50",  prive: 465 },  // 215 km · avant 365 € → ×1,15/0,9
    { a: "lyon",     s: "les-menuires",          duree: "≈ 2 h 20",  prive: 415 },  // 190 km · avant 324 € → ×1,15/0,9
    { a: "lyon",     s: "chamonix",              duree: "≈ 2 h 25",  prive: 470 },  // 216 km · avant 368 € → ×1,15/0,9
    { a: "lyon",     s: "val-disere",            duree: "≈ 3 h",     prive: 485 },  // 222 km · avant 378 € → ×1,15/0,9
    /* zurich */
    { a: "zurich",   s: "champoussin",           duree: "≈ 3 h 20",  prive: 545 },  // 250 km · avant 426 € → ×1,15/0,9
    { a: "zurich",   s: "saas-fee",              duree: "≈ 3 h 25",  prive: 545 },  // 250 km · avant 425 € → ×1,15/0,9
    { a: "zurich",   s: "champery",              duree: "≈ 2 h 55",  prive: 535 },  // 246 km · avant 419 € → ×1,15/0,9
    { a: "zurich",   s: "crans-montana",         duree: "≈ 3 h 40",  prive: 660 },  // 305 km · avant 518 € → ×1,15/0,9
    { a: "zurich",   s: "davos",                 duree: "≈ 2 h 10",  prive: 345 },  // 159 km · avant 271 € → ×1,15/0,9
    { a: "zurich",   s: "grindelwald",           duree: "≈ 2 h 15",  prive: 330 },  // 151 km · avant 257 € → ×1,15/0,9
    { a: "zurich",   s: "ischgl",                duree: "≈ 3 h 05",  prive: 555 },  // 235 km · avant 436 € → ×1,15/0,9
    { a: "zurich",   s: "lech",                  duree: "≈ 2 h 25",  prive: 440 },  // 195 km · avant 345 € → ×1,15/0,9
    { a: "zurich",   s: "solden",                duree: "≈ 3 h 35",  prive: 605 },  // 279 km · avant 475 € → ×1,15/0,9
    { a: "zurich",   s: "st-anton",              duree: "≈ 2 h 25",  prive: 440 },  // 197 km · avant 345 € → ×1,15/0,9
    { a: "zurich",   s: "st-moritz",             duree: "≈ 2 h 55",  prive: 465 },  // 214 km · avant 365 € → ×1,15/0,9
    { a: "zurich",   s: "verbier",               duree: "≈ 3 h 25",  prive: 610 },  // 281 km · avant 479 € → ×1,15/0,9
    /* malpensa */
    { a: "malpensa", s: "aoste",                 duree: "≈ 2 h 10",  prive: 390 },  // 179 km · avant 304 € → ×1,15/0,9
    { a: "malpensa", s: "bormio",                duree: "≈ 3 h 25",  prive: 545 },  // 216 km · avant 428 € → ×1,15/0,9
    { a: "malpensa", s: "cervinia",              duree: "≈ 2 h 20",  prive: 455 },  // 181 km · avant 356 € → ×1,15/0,9
    { a: "malpensa", s: "champoluc",             duree: "≈ 2 h 10",  prive: 425 },  // 169 km · avant 333 € → ×1,15/0,9
    { a: "malpensa", s: "cortina",               duree: "≈ 5 h",     prive: 985 },  // 452 km · avant 769 € → ×1,15/0,9
    { a: "malpensa", s: "gressoney",             duree: "≈ 2 h 15",  prive: 485 },  // 164 km · avant 378 € → ×1,15/0,9
    { a: "malpensa", s: "la-thuile",             duree: "≈ 2 h 45",  prive: 475 },  // 218 km · avant 371 € → ×1,15/0,9
    { a: "malpensa", s: "livigno",               duree: "≈ 4 h 10",  prive: 570 },  // 254 km · avant 446 € → ×1,15/0,9
    { a: "malpensa", s: "madonna-di-campiglio",  duree: "≈ 3 h 35",  prive: 565 },  // 261 km · avant 444 € → ×1,15/0,9
    { a: "malpensa", s: "sauze-doulx",           duree: "≈ 2 h 35",  prive: 465 },  // 214 km · avant 364 € → ×1,15/0,9
    /* linate */
    { a: "linate",   s: "brides-les-bains",      duree: "≈ 4 h 25",  prive: 795 },  // 366 km · avant 622 € → ×1,15/0,9
    { a: "linate",   s: "chamonix",              duree: "≈ 3 h 15",  prive: 540 },  // 248 km · avant 421 € → ×1,15/0,9
    { a: "linate",   s: "la-plagne",             duree: "≈ 5 h 20",  prive: 815 },  // 375 km · avant 638 € → ×1,15/0,9
    { a: "linate",   s: "meribel",               duree: "≈ 4 h 35",  prive: 820 },  // 376 km · avant 640 € → ×1,15/0,9
    { a: "linate",   s: "zermatt",               duree: "≈ 3 h 30",  prive: 510 },  // 235 km · avant 399 € → ×1,15/0,9
    /* bergamo */
    { a: "bergamo",  s: "chamrousse",            duree: "≈ 5 h 20",  prive: 960 },  // 442 km · avant 751 € → ×1,15/0,9
    { a: "bergamo",  s: "abondance",             duree: "≈ 5 h 05",  prive: 780 },  // 358 km · avant 609 € → ×1,15/0,9
    { a: "bergamo",  s: "la-plagne",             duree: "≈ 5 h 45",  prive: 900 },  // 414 km · avant 704 € → ×1,15/0,9
    { a: "bergamo",  s: "chatel",                duree: "≈ 4 h 50",  prive: 755 },  // 347 km · avant 590 € → ×1,15/0,9
    { a: "bergamo",  s: "combloux",              duree: "≈ 4 h",     prive: 680 },  // 312 km · avant 531 € → ×1,15/0,9
    { a: "bergamo",  s: "flaine",                duree: "≈ 4 h 35",  prive: 745 },  // 343 km · avant 584 € → ×1,15/0,9
    { a: "bergamo",  s: "grindelwald",           duree: "≈ 5 h 10",  prive: 745 },  // 343 km · avant 584 € → ×1,15/0,9
    { a: "bergamo",  s: "la-tania",              duree: "≈ 5 h",     prive: 905 },  // 417 km · avant 709 € → ×1,15/0,9
    { a: "bergamo",  s: "chamonix",              duree: "≈ 3 h 35",  prive: 620 },  // 286 km · avant 487 € → ×1,15/0,9
    { a: "bergamo",  s: "les-arcs",              duree: "≈ 6 h",     prive: 940 },  // 431 km · avant 734 € → ×1,15/0,9
    { a: "bergamo",  s: "les-gets",              duree: "≈ 4 h 30",  prive: 745 },  // 344 km · avant 585 € → ×1,15/0,9
    { a: "bergamo",  s: "megeve",                duree: "≈ 4 h 05",  prive: 685 },  // 316 km · avant 537 € → ×1,15/0,9
    { a: "bergamo",  s: "meribel",               duree: "≈ 4 h 55",  prive: 900 },  // 415 km · avant 706 € → ×1,15/0,9
    { a: "bergamo",  s: "morzine",               duree: "≈ 4 h 35",  prive: 760 },  // 350 km · avant 596 € → ×1,15/0,9
    { a: "bergamo",  s: "lauterbrunnen",         duree: "≈ 5 h",  prive: 730 },  // 336 km · avant 571 € → ×1,15/0,9
    { a: "bergamo",  s: "zermatt",               duree: "≈ 3 h 50",  prive: 595 },  // 273 km · avant 465 € → ×1,15/0,9
    /* turin */
    { a: "turin",    s: "cervinia",              duree: "≈ 1 h 40",  prive: 380 },  // 121 km · avant 297 € → ×1,15/0,9
    { a: "turin",    s: "montgenevre",           duree: "≈ 1 h 40",  prive: 450 },  // 105 km · avant 351 € → ×1,15/0,9
    { a: "turin",    s: "serre-chevalier",       duree: "≈ 3 h 05",  prive: 430 },  // 128 km · avant 338 € → ×1,15/0,9
    { a: "turin",    s: "sestriere",             duree: "≈ 1 h 40",  prive: 350 },  // 107 km · avant 272 € → ×1,15/0,9
    { a: "turin",    s: "val-thorens",           duree: "≈ 3 h 25",  prive: 565 },  // 260 km · avant 442 € → ×1,15/0,9
    /* munich */
    { a: "munich",   s: "alta-badia",            duree: "≈ 4 h 10",  prive: 720 },  // 331 km · avant 563 € → ×1,15/0,9
    { a: "munich",   s: "bad-gastein",           duree: "≈ 2 h 55",  prive: 580 },  // 265 km · avant 452 € → ×1,15/0,9
    { a: "munich",   s: "kappl",                 duree: "≈ 3 h 05",  prive: 625 },  // 228 km · avant 491 € → ×1,15/0,9
    { a: "munich",   s: "lech",                  duree: "≈ 3 h 10",  prive: 530 },  // 244 km · avant 416 € → ×1,15/0,9
    { a: "munich",   s: "cortina",               duree: "≈ 4 h 35",  prive: 785 },  // 360 km · avant 613 € → ×1,15/0,9
    { a: "munich",   s: "hintertux",             duree: "≈ 2 h 35",  prive: 470 },  // 216 km · avant 367 € → ×1,15/0,9
    { a: "munich",   s: "ischgl",                duree: "≈ 3 h 20",  prive: 625 },  // 238 km · avant 491 € → ×1,15/0,9
    { a: "munich",   s: "kitzbuhel",             duree: "≈ 2 h",     prive: 365 },  // 166 km · avant 286 € → ×1,15/0,9
    { a: "munich",   s: "mayrhofen",             duree: "≈ 2 h 20",  prive: 430 },  // 197 km · avant 336 € → ×1,15/0,9
    { a: "munich",   s: "saalbach",              duree: "≈ 2 h 50",  prive: 500 },  // 230 km · avant 392 € → ×1,15/0,9
    { a: "munich",   s: "st-anton",              duree: "≈ 3 h 05",  prive: 505 },  // 233 km · avant 397 € → ×1,15/0,9
    /* innsbruck */
    { a: "innsbruck", s: "bad-gastein",           duree: "≈ 3 h",     prive: 425 },  // 196 km · avant 334 € → ×1,15/0,9
    { a: "innsbruck", s: "galtur",                duree: "≈ 1 h 30",  prive: 325 },  // 106 km · avant 253 € → ×1,15/0,9
    { a: "innsbruck", s: "laax",                  duree: "≈ 3 h",     prive: 505 },  // 232 km · avant 395 € → ×1,15/0,9
    { a: "innsbruck", s: "ischgl",                duree: "≈ 1 h 20",  prive: 325 },  // 97 km · avant 253 € → ×1,15/0,9
    { a: "innsbruck", s: "kitzbuhel",             duree: "≈ 1 h 30",  prive: 215 },  // 100 km · avant 170 € → ×1,15/0,9
    { a: "innsbruck", s: "lech",                  duree: "≈ 1 h 30",  prive: 250 },  // 112 km · avant 195 € → ×1,15/0,9
    { a: "innsbruck", s: "mayrhofen",             duree: "≈ 1 h 05",  prive: 165 },  // 76 km · avant 130 € → ×1,15/0,9
    { a: "innsbruck", s: "solden",                duree: "≈ 1 h 05",  prive: 330 },  // 80 km · avant 259 € → ×1,15/0,9
    { a: "innsbruck", s: "st-anton",              duree: "≈ 1 h 05",  prive: 250 },  // 92 km · avant 195 € → ×1,15/0,9
    { a: "innsbruck", s: "serfaus",               duree: "≈ 1 h 10",  prive: 195 },  // 89 km · avant 151 € → ×1,15/0,9
    /* salzburg */
    { a: "salzburg", s: "bad-gastein",           duree: "≈ 1 h 20",  prive: 210 },  // 97 km · avant 165 € → ×1,15/0,9
    { a: "salzburg", s: "ischgl",                duree: "≈ 3 h 25",  prive: 610 },  // 280 km · avant 476 € → ×1,15/0,9
    { a: "salzburg", s: "kitzbuhel",             duree: "≈ 1 h 20",  prive: 165 },  // 75 km · avant 129 € → ×1,15/0,9
    { a: "salzburg", s: "lech",                  duree: "≈ 3 h 35",  prive: 640 },  // 295 km · avant 502 € → ×1,15/0,9
    { a: "salzburg", s: "mayrhofen",             duree: "≈ 2 h 05",  prive: 375 },  // 173 km · avant 294 € → ×1,15/0,9
    { a: "salzburg", s: "saalbach",              duree: "≈ 1 h 30",  prive: 190 },  // 87 km · avant 149 € → ×1,15/0,9
    { a: "salzburg", s: "solden",                duree: "≈ 3 h 10",  prive: 570 },  // 263 km · avant 448 € → ×1,15/0,9
    { a: "salzburg", s: "st-anton",              duree: "≈ 3 h 10",  prive: 600 },  // 276 km · avant 469 € → ×1,15/0,9
    { a: "salzburg", s: "zell-am-see",           duree: "≈ 1 h 15",  prive: 295 },  // 78 km · avant 230 € → ×1,15/0,9
    { a: "salzburg", s: "obergurgl",             duree: "≈ 3 h 25",  prive: 605 },  // 277 km · avant 472 € → ×1,15/0,9
    { a: "salzburg", s: "kaprun",                duree: "≈ 1 h 25",  prive: 220 },  // 102 km · avant 173 € → ×1,15/0,9
    /* depuis les villes (hôtel, gare, adresse) */
    /* gare de Moûtiers-Salins-Brides-les-Bains (TGV / Eurostar) */
    { a: "v-moutiers",   s: "courchevel",            duree: "≈ 30 min",  prive: 115 },  // 25 km · gare de Moûtiers (minimum 115 €)
    { a: "v-moutiers",   s: "meribel",               duree: "≈ 20 min",  prive: 115 },  // 17 km · gare de Moûtiers (minimum 115 €)
    { a: "v-moutiers",   s: "val-thorens",           duree: "≈ 40 min",  prive: 115 },  // 38 km · gare de Moûtiers (minimum 115 €)
    { a: "v-moutiers",   s: "les-menuires",          duree: "≈ 30 min",  prive: 115 },  // 29 km · gare de Moûtiers (minimum 115 €)
    { a: "v-moutiers",   s: "la-tania",              duree: "≈ 20 min",  prive: 115 },  // 19 km · gare de Moûtiers (minimum 115 €)
    { a: "v-moutiers",   s: "brides-les-bains",      duree: "≈ 10 min",  prive: 115 },  // 7 km · gare de Moûtiers (minimum 115 €)
    { a: "v-moutiers",   s: "la-plagne",             duree: "≈ 35 min",  prive: 115 },  // 32 km · gare de Moûtiers (minimum 115 €)
    { a: "v-moutiers",   s: "les-arcs",              duree: "≈ 50 min",  prive: 115 },  // 49 km · gare de Moûtiers (minimum 115 €)
    { a: "v-moutiers",   s: "tignes",                duree: "≈ 1 h 05",  prive: 125 },  // 57 km · gare de Moûtiers (minimum 115 €)
    { a: "v-moutiers",   s: "val-disere",            duree: "≈ 1 h 10",  prive: 130 },  // 58 km · gare de Moûtiers (minimum 115 €)
    /* autres villes */
    { a: "v-geneve",     s: "chamonix",              duree: "≈ 1 h 05",  prive: 210 },  // 82 km · avant 165 € → ×1,15/0,9
    { a: "v-geneve",     s: "megeve",                duree: "≈ 1 h",     prive: 200 },  // 70 km · avant 158 € → ×1,15/0,9
    { a: "v-geneve",     s: "avoriaz",               duree: "≈ 1 h 30",  prive: 215 },  // 81 km · avant 167 € → ×1,15/0,9
    { a: "v-geneve",     s: "morzine",               duree: "≈ 1 h 10",  prive: 240 },  // 68 km · avant 186 € → ×1,15/0,9
    { a: "v-geneve",     s: "la-clusaz",             duree: "≈ 50 min",  prive: 115 },  // 50 km · avant 90 € → ×1,15/0,9
    { a: "v-geneve",     s: "courchevel",            duree: "≈ 2 h 20",  prive: 320 },  // 141 km · avant 252 € → ×1,15/0,9
    { a: "v-geneve",     s: "meribel",               duree: "≈ 2 h 10",  prive: 305 },  // 134 km · avant 239 € → ×1,15/0,9
    { a: "v-geneve",     s: "val-thorens",           duree: "≈ 2 h 30",  prive: 350 },  // 153 km · avant 273 € → ×1,15/0,9
    { a: "v-geneve",     s: "la-plagne",             duree: "≈ 2 h 25",  prive: 340 },  // 150 km · avant 267 € → ×1,15/0,9
    { a: "v-geneve",     s: "tignes",                duree: "≈ 2 h 55",  prive: 395 },  // 174 km · avant 309 € → ×1,15/0,9
    { a: "v-geneve",     s: "val-disere",            duree: "≈ 3 h",     prive: 395 },  // 176 km · avant 311 € → ×1,15/0,9
    { a: "v-geneve",     s: "les-deux-alpes",        duree: "≈ 2 h 50",  prive: 475 },  // 212 km · avant 373 € → ×1,15/0,9
    { a: "v-geneve",     s: "alpe-dhuez",            duree: "≈ 2 h 45",  prive: 455 },  // 208 km · avant 355 € → ×1,15/0,9
    { a: "v-geneve",     s: "les-arcs",              duree: "≈ 2 h 45",  prive: 365 },  // 167 km · avant 284 € → ×1,15/0,9
    { a: "v-geneve",     s: "les-menuires",          duree: "≈ 2 h 20",  prive: 315 },  // 144 km · avant 246 € → ×1,15/0,9
    { a: "v-geneve",     s: "la-tania",              duree: "≈ 2 h 10",  prive: 295 },  // 135 km · avant 230 € → ×1,15/0,9
    { a: "v-geneve",     s: "brides-les-bains",      duree: "≈ 2 h",     prive: 270 },  // 123 km · avant 210 € → ×1,15/0,9
    { a: "v-geneve",     s: "flaine",                duree: "≈ 1 h 10",  prive: 155 },  // 71 km · avant 121 € → ×1,15/0,9
    { a: "v-geneve",     s: "les-gets",              duree: "≈ 1 h",     prive: 135 },  // 61 km · avant 104 € → ×1,15/0,9
    { a: "v-geneve",     s: "chatel",                duree: "≈ 1 h 25",  prive: 160 },  // 73 km · avant 124 € → ×1,15/0,9
    { a: "v-geneve",     s: "abondance",             duree: "≈ 1 h 10",  prive: 135 },  // 61 km · avant 104 € → ×1,15/0,9
    { a: "v-geneve",     s: "combloux",              duree: "≈ 55 min",  prive: 140 },  // 65 km · avant 110 € → ×1,15/0,9
    { a: "v-geneve",     s: "chamrousse",            duree: "≈ 2 h 10",  prive: 365 },  // 168 km · avant 285 € → ×1,15/0,9
    { a: "v-geneve",     s: "serre-chevalier",       duree: "≈ 4 h 25",  prive: 555 },  // 256 km · avant 435 € → ×1,15/0,9
    { a: "v-geneve",     s: "montgenevre",           duree: "≈ 3 h",     prive: 505 },  // 232 km · avant 395 € → ×1,15/0,9
    { a: "v-geneve",     s: "verbier",               duree: "≈ 2 h",     prive: 355 },  // 162 km · avant 276 € → ×1,15/0,9
    { a: "v-geneve",     s: "zermatt",               duree: "≈ 2 h 50",  prive: 665 },  // 231 km · avant 522 € → ×1,15/0,9
    { a: "v-geneve",     s: "saas-fee",              duree: "≈ 2 h 50",  prive: 495 },  // 227 km · avant 387 € → ×1,15/0,9
    { a: "v-geneve",     s: "crans-montana",         duree: "≈ 2 h 15",  prive: 405 },  // 186 km · avant 316 € → ×1,15/0,9
    { a: "v-geneve",     s: "champery",              duree: "≈ 1 h 35",  prive: 275 },  // 127 km · avant 217 € → ×1,15/0,9
    { a: "v-geneve",     s: "champoussin",           duree: "≈ 1 h 55",  prive: 190 },  // 88 km · avant 150 € → ×1,15/0,9
    { a: "v-geneve",     s: "grindelwald",           duree: "≈ 2 h 55",  prive: 640 },  // 233 km · avant 500 € → ×1,15/0,9
    { a: "v-geneve",     s: "lauterbrunnen",         duree: "≈ 2 h 45",  prive: 490 },  // 226 km · avant 384 € → ×1,15/0,9
    { a: "v-geneve",     s: "cervinia",              duree: "≈ 2 h 40",  prive: 410 },  // 188 km · avant 319 € → ×1,15/0,9
    { a: "v-geneve",     s: "champoluc",             duree: "≈ 2 h 45",  prive: 430 },  // 198 km · avant 337 € → ×1,15/0,9
    { a: "v-geneve",     s: "gressoney",             duree: "≈ 3 h 05",  prive: 475 },  // 218 km · avant 371 € → ×1,15/0,9
    { a: "v-geneve",     s: "la-thuile",             duree: "≈ 1 h 45",  prive: 250 },  // 114 km · avant 195 € → ×1,15/0,9
    { a: "v-geneve",     s: "aoste",                 duree: "≈ 2 h",     prive: 295 },  // 135 km · avant 229 € → ×1,15/0,9
    { a: "v-geneve",     s: "sestriere",             duree: "≈ 2 h 55",  prive: 510 },  // 235 km · avant 399 € → ×1,15/0,9
    { a: "v-geneve",     s: "sauze-doulx",           duree: "≈ 2 h 45",  prive: 480 },  // 220 km · avant 374 € → ×1,15/0,9
    { a: "v-lausanne",   s: "chamonix",              duree: "≈ 1 h 40",  prive: 255 },  // 116 km · avant 198 € → ×1,15/0,9
    { a: "v-lausanne",   s: "megeve",                duree: "≈ 1 h 45",  prive: 290 },  // 132 km · avant 225 € → ×1,15/0,9
    { a: "v-lausanne",   s: "avoriaz",               duree: "≈ 2 h 10",  prive: 260 },  // 119 km · avant 202 € → ×1,15/0,9
    { a: "v-lausanne",   s: "morzine",               duree: "≈ 1 h 50",  prive: 235 },  // 107 km · avant 182 € → ×1,15/0,9
    { a: "v-lausanne",   s: "la-clusaz",             duree: "≈ 1 h 35",  prive: 245 },  // 112 km · avant 191 € → ×1,15/0,9
    { a: "v-lausanne",   s: "courchevel",            duree: "≈ 3 h",     prive: 440 },  // 203 km · avant 345 € → ×1,15/0,9
    { a: "v-lausanne",   s: "meribel",               duree: "≈ 2 h 50",  prive: 425 },  // 196 km · avant 333 € → ×1,15/0,9
    { a: "v-lausanne",   s: "val-thorens",           duree: "≈ 3 h 10",  prive: 470 },  // 215 km · avant 366 € → ×1,15/0,9
    { a: "v-lausanne",   s: "la-plagne",             duree: "≈ 3 h 05",  prive: 460 },  // 212 km · avant 360 € → ×1,15/0,9
    { a: "v-lausanne",   s: "tignes",                duree: "≈ 3 h 35",  prive: 515 },  // 236 km · avant 402 € → ×1,15/0,9
    { a: "v-lausanne",   s: "val-disere",            duree: "≈ 3 h 40",  prive: 520 },  // 238 km · avant 405 € → ×1,15/0,9
    { a: "v-lausanne",   s: "les-deux-alpes",        duree: "≈ 3 h 30",  prive: 595 },  // 274 km · avant 466 € → ×1,15/0,9
    { a: "v-lausanne",   s: "alpe-dhuez",            duree: "≈ 3 h 25",  prive: 590 },  // 270 km · avant 460 € → ×1,15/0,9
    { a: "v-lausanne",   s: "les-arcs",              duree: "≈ 3 h 25",  prive: 495 },  // 229 km · avant 389 € → ×1,15/0,9
    { a: "v-lausanne",   s: "les-menuires",          duree: "≈ 3 h",     prive: 450 },  // 206 km · avant 351 € → ×1,15/0,9
    { a: "v-lausanne",   s: "la-tania",              duree: "≈ 2 h 50",  prive: 430 },  // 197 km · avant 336 € → ×1,15/0,9
    { a: "v-lausanne",   s: "brides-les-bains",      duree: "≈ 2 h 40",  prive: 400 },  // 185 km · avant 315 € → ×1,15/0,9
    { a: "v-lausanne",   s: "flaine",                duree: "≈ 1 h 55",  prive: 290 },  // 133 km · avant 227 € → ×1,15/0,9
    { a: "v-lausanne",   s: "les-gets",              duree: "≈ 1 h 45",  prive: 265 },  // 123 km · avant 209 € → ×1,15/0,9
    { a: "v-lausanne",   s: "chatel",                duree: "≈ 1 h 05",  prive: 155 },  // 71 km · avant 122 € → ×1,15/0,9
    { a: "v-lausanne",   s: "abondance",             duree: "≈ 1 h 20",  prive: 180 },  // 82 km · avant 141 € → ×1,15/0,9
    { a: "v-lausanne",   s: "combloux",              duree: "≈ 1 h 40",  prive: 275 },  // 126 km · avant 216 € → ×1,15/0,9
    { a: "v-lausanne",   s: "chamrousse",            duree: "≈ 2 h 50",  prive: 500 },  // 229 km · avant 390 € → ×1,15/0,9
    { a: "v-lausanne",   s: "montgenevre",           duree: "≈ 3 h 40",  prive: 640 },  // 294 km · avant 501 € → ×1,15/0,9
    { a: "v-lausanne",   s: "verbier",               duree: "≈ 1 h 20",  prive: 215 },  // 100 km · avant 170 € → ×1,15/0,9
    { a: "v-lausanne",   s: "zermatt",               duree: "≈ 2 h 10",  prive: 365 },  // 168 km · avant 287 € → ×1,15/0,9
    { a: "v-lausanne",   s: "saas-fee",              duree: "≈ 2 h 10",  prive: 360 },  // 165 km · avant 280 € → ×1,15/0,9
    { a: "v-lausanne",   s: "crans-montana",         duree: "≈ 1 h 35",  prive: 270 },  // 123 km · avant 210 € → ×1,15/0,9
    { a: "v-lausanne",   s: "champery",              duree: "≈ 55 min",  prive: 140 },  // 64 km · avant 110 € → ×1,15/0,9
    { a: "v-lausanne",   s: "champoussin",           duree: "≈ 1 h 15",  prive: 150 },  // 69 km · avant 117 € → ×1,15/0,9
    { a: "v-lausanne",   s: "grindelwald",           duree: "≈ 2 h 20",  prive: 395 },  // 182 km · avant 309 € → ×1,15/0,9
    { a: "v-lausanne",   s: "lauterbrunnen",         duree: "≈ 2 h 10",  prive: 380 },  // 174 km · avant 296 € → ×1,15/0,9
    { a: "v-lausanne",   s: "cervinia",              duree: "≈ 3 h 10",  prive: 435 },  // 200 km · avant 340 € → ×1,15/0,9
    { a: "v-lausanne",   s: "champoluc",             duree: "≈ 3 h 10",  prive: 455 },  // 210 km · avant 358 € → ×1,15/0,9
    { a: "v-lausanne",   s: "gressoney",             duree: "≈ 3 h 30",  prive: 500 },  // 230 km · avant 392 € → ×1,15/0,9
    { a: "v-lausanne",   s: "la-thuile",             duree: "≈ 2 h 25",  prive: 330 },  // 153 km · avant 260 € → ×1,15/0,9
    { a: "v-lausanne",   s: "aoste",                 duree: "≈ 2 h 15",  prive: 320 },  // 147 km · avant 250 € → ×1,15/0,9
    { a: "v-lausanne",   s: "sestriere",             duree: "≈ 3 h 35",  prive: 645 },  // 296 km · avant 504 € → ×1,15/0,9
    { a: "v-lausanne",   s: "sauze-doulx",           duree: "≈ 3 h 25",  prive: 610 },  // 281 km · avant 479 € → ×1,15/0,9
    { a: "v-lyon",       s: "chamonix",              duree: "≈ 2 h 35",  prive: 485 },  // 222 km · avant 378 € → ×1,15/0,9
    { a: "v-lyon",       s: "megeve",                duree: "≈ 2 h 20",  prive: 400 },  // 183 km · avant 312 € → ×1,15/0,9
    { a: "v-lyon",       s: "avoriaz",               duree: "≈ 2 h 55",  prive: 480 },  // 221 km · avant 376 € → ×1,15/0,9
    { a: "v-lyon",       s: "morzine",               duree: "≈ 2 h 35",  prive: 450 },  // 208 km · avant 354 € → ×1,15/0,9
    { a: "v-lyon",       s: "la-clusaz",             duree: "≈ 2 h 10",  prive: 375 },  // 171 km · avant 292 € → ×1,15/0,9
    { a: "v-lyon",       s: "courchevel",            duree: "≈ 2 h 30",  prive: 435 },  // 199 km · avant 339 € → ×1,15/0,9
    { a: "v-lyon",       s: "meribel",               duree: "≈ 2 h 25",  prive: 420 },  // 192 km · avant 327 € → ×1,15/0,9
    { a: "v-lyon",       s: "val-thorens",           duree: "≈ 2 h 45",  prive: 460 },  // 212 km · avant 360 € → ×1,15/0,9
    { a: "v-lyon",       s: "la-plagne",             duree: "≈ 2 h 40",  prive: 450 },  // 208 km · avant 354 € → ×1,15/0,9
    { a: "v-lyon",       s: "tignes",                duree: "≈ 3 h 10",  prive: 505 },  // 233 km · avant 396 € → ×1,15/0,9
    { a: "v-lyon",       s: "val-disere",            duree: "≈ 3 h 15",  prive: 510 },  // 234 km · avant 399 € → ×1,15/0,9
    { a: "v-lyon",       s: "les-deux-alpes",        duree: "≈ 2 h 25",  prive: 505 },  // 170 km · avant 397 € → ×1,15/0,9
    { a: "v-lyon",       s: "alpe-dhuez",            duree: "≈ 2 h 20",  prive: 385 },  // 166 km · avant 300 € → ×1,15/0,9
    { a: "v-lyon",       s: "les-arcs",              duree: "≈ 3 h",     prive: 490 },  // 225 km · avant 383 € → ×1,15/0,9
    { a: "v-lyon",       s: "les-menuires",          duree: "≈ 2 h 35",  prive: 440 },  // 203 km · avant 345 € → ×1,15/0,9
    { a: "v-lyon",       s: "la-tania",              duree: "≈ 2 h 25",  prive: 420 },  // 193 km · avant 329 € → ×1,15/0,9
    { a: "v-lyon",       s: "brides-les-bains",      duree: "≈ 2 h 15",  prive: 395 },  // 181 km · avant 309 € → ×1,15/0,9
    { a: "v-lyon",       s: "flaine",                duree: "≈ 2 h 35",  prive: 460 },  // 211 km · avant 359 € → ×1,15/0,9
    { a: "v-lyon",       s: "les-gets",              duree: "≈ 2 h 30",  prive: 435 },  // 201 km · avant 342 € → ×1,15/0,9
    { a: "v-lyon",       s: "chatel",                duree: "≈ 3 h",     prive: 485 },  // 222 km · avant 378 € → ×1,15/0,9
    { a: "v-lyon",       s: "abondance",             duree: "≈ 2 h 45",  prive: 455 },  // 210 km · avant 358 € → ×1,15/0,9
    { a: "v-lyon",       s: "combloux",              duree: "≈ 2 h 25",  prive: 445 },  // 205 km · avant 348 € → ×1,15/0,9
    { a: "v-lyon",       s: "chamrousse",            duree: "≈ 1 h 55",  prive: 305 },  // 140 km · avant 238 € → ×1,15/0,9
    { a: "v-lyon",       s: "serre-chevalier",       duree: "≈ 4 h 25",  prive: 495 },  // 229 km · avant 389 € → ×1,15/0,9
    { a: "v-lyon",       s: "montgenevre",           duree: "≈ 3 h 10",  prive: 535 },  // 245 km · avant 417 € → ×1,15/0,9
    { a: "v-lyon",       s: "champery",              duree: "≈ 3 h 15",  prive: 595 },  // 274 km · avant 467 € → ×1,15/0,9
    { a: "v-lyon",       s: "champoussin",           duree: "≈ 3 h 35",  prive: 515 },  // 237 km · avant 404 € → ×1,15/0,9
    { a: "v-lyon",       s: "la-thuile",             duree: "≈ 3 h 15",  prive: 555 },  // 254 km · avant 433 € → ×1,15/0,9
    { a: "v-lyon",       s: "aoste",                 duree: "≈ 3 h 25",  prive: 595 },  // 275 km · avant 467 € → ×1,15/0,9
    { a: "v-lyon",       s: "sestriere",             duree: "≈ 3 h 10",  prive: 540 },  // 248 km · avant 421 € → ×1,15/0,9
    { a: "v-lyon",       s: "sauze-doulx",           duree: "≈ 2 h 55",  prive: 505 },  // 233 km · avant 396 € → ×1,15/0,9
    { a: "v-annecy",     s: "chamonix",              duree: "≈ 1 h 15",  prive: 210 },  // 98 km · avant 166 € → ×1,15/0,9
    { a: "v-annecy",     s: "megeve",                duree: "≈ 1 h 10",  prive: 185 },  // 85 km · avant 146 € → ×1,15/0,9
    { a: "v-annecy",     s: "avoriaz",               duree: "≈ 1 h 35",  prive: 210 },  // 96 km · avant 164 € → ×1,15/0,9
    { a: "v-annecy",     s: "morzine",               duree: "≈ 1 h 15",  prive: 180 },  // 83 km · avant 142 € → ×1,15/0,9
    { a: "v-annecy",     s: "la-clusaz",             duree: "≈ 40 min",  prive: 115 },  // 32 km · avant 90 € → ×1,15/0,9
    { a: "v-annecy",     s: "courchevel",            duree: "≈ 1 h 45",  prive: 210 },  // 97 km · avant 166 € → ×1,15/0,9
    { a: "v-annecy",     s: "meribel",               duree: "≈ 1 h 35",  prive: 195 },  // 90 km · avant 153 € → ×1,15/0,9
    { a: "v-annecy",     s: "val-thorens",           duree: "≈ 1 h 55",  prive: 240 },  // 110 km · avant 187 € → ×1,15/0,9
    { a: "v-annecy",     s: "la-plagne",             duree: "≈ 1 h 50",  prive: 230 },  // 106 km · avant 181 € → ×1,15/0,9
    { a: "v-annecy",     s: "tignes",                duree: "≈ 2 h 20",  prive: 285 },  // 131 km · avant 223 € → ×1,15/0,9
    { a: "v-annecy",     s: "val-disere",            duree: "≈ 2 h 25",  prive: 290 },  // 132 km · avant 225 € → ×1,15/0,9
    { a: "v-annecy",     s: "les-deux-alpes",        duree: "≈ 2 h 25",  prive: 380 },  // 174 km · avant 296 € → ×1,15/0,9
    { a: "v-annecy",     s: "alpe-dhuez",            duree: "≈ 2 h 20",  prive: 370 },  // 170 km · avant 290 € → ×1,15/0,9
    { a: "v-annecy",     s: "les-arcs",              duree: "≈ 2 h 10",  prive: 270 },  // 123 km · avant 210 € → ×1,15/0,9
    { a: "v-annecy",     s: "les-menuires",          duree: "≈ 1 h 45",  prive: 220 },  // 101 km · avant 172 € → ×1,15/0,9
    { a: "v-annecy",     s: "la-tania",              duree: "≈ 1 h 35",  prive: 200 },  // 91 km · avant 156 € → ×1,15/0,9
    { a: "v-annecy",     s: "brides-les-bains",      duree: "≈ 1 h 25",  prive: 175 },  // 79 km · avant 135 € → ×1,15/0,9
    { a: "v-annecy",     s: "flaine",                duree: "≈ 1 h 15",  prive: 190 },  // 86 km · avant 148 € → ×1,15/0,9
    { a: "v-annecy",     s: "les-gets",              duree: "≈ 1 h 10",  prive: 165 },  // 76 km · avant 130 € → ×1,15/0,9
    { a: "v-annecy",     s: "chatel",                duree: "≈ 1 h 45",  prive: 255 },  // 118 km · avant 201 € → ×1,15/0,9
    { a: "v-annecy",     s: "abondance",             duree: "≈ 1 h 30",  prive: 230 },  // 106 km · avant 181 € → ×1,15/0,9
    { a: "v-annecy",     s: "combloux",              duree: "≈ 1 h 05",  prive: 175 },  // 80 km · avant 136 € → ×1,15/0,9
    { a: "v-annecy",     s: "chamrousse",            duree: "≈ 1 h 40",  prive: 280 },  // 129 km · avant 221 € → ×1,15/0,9
    { a: "v-annecy",     s: "serre-chevalier",       duree: "≈ 3 h 55",  prive: 475 },  // 218 km · avant 371 € → ×1,15/0,9
    { a: "v-annecy",     s: "montgenevre",           duree: "≈ 2 h 30",  prive: 425 },  // 194 km · avant 331 € → ×1,15/0,9
    { a: "v-annecy",     s: "verbier",               duree: "≈ 2 h 20",  prive: 345 },  // 158 km · avant 269 € → ×1,15/0,9
    { a: "v-annecy",     s: "zermatt",               duree: "≈ 3 h 20",  prive: 520 },  // 240 km · avant 408 € → ×1,15/0,9
    { a: "v-annecy",     s: "saas-fee",              duree: "≈ 3 h 20",  prive: 510 },  // 236 km · avant 401 € → ×1,15/0,9
    { a: "v-annecy",     s: "crans-montana",         duree: "≈ 2 h 45",  prive: 425 },  // 194 km · avant 331 € → ×1,15/0,9
    { a: "v-annecy",     s: "champery",              duree: "≈ 2 h 05",  prive: 370 },  // 171 km · avant 291 € → ×1,15/0,9
    { a: "v-annecy",     s: "champoussin",           duree: "≈ 2 h 20",  prive: 290 },  // 133 km · avant 227 € → ×1,15/0,9
    { a: "v-annecy",     s: "grindelwald",           duree: "≈ 3 h 25",  prive: 600 },  // 277 km · avant 471 € → ×1,15/0,9
    { a: "v-annecy",     s: "lauterbrunnen",         duree: "≈ 3 h 15",  prive: 585 },  // 269 km · avant 458 € → ×1,15/0,9
    { a: "v-annecy",     s: "cervinia",              duree: "≈ 2 h 50",  prive: 440 },  // 203 km · avant 345 € → ×1,15/0,9
    { a: "v-annecy",     s: "champoluc",             duree: "≈ 2 h 55",  prive: 465 },  // 213 km · avant 363 € → ×1,15/0,9
    { a: "v-annecy",     s: "gressoney",             duree: "≈ 3 h 10",  prive: 505 },  // 233 km · avant 397 € → ×1,15/0,9
    { a: "v-annecy",     s: "la-thuile",             duree: "≈ 1 h 55",  prive: 280 },  // 130 km · avant 221 € → ×1,15/0,9
    { a: "v-annecy",     s: "aoste",                 duree: "≈ 2 h 05",  prive: 325 },  // 150 km · avant 255 € → ×1,15/0,9
    { a: "v-annecy",     s: "sestriere",             duree: "≈ 2 h 30",  prive: 430 },  // 197 km · avant 335 € → ×1,15/0,9
    { a: "v-annecy",     s: "sauze-doulx",           duree: "≈ 2 h 15",  prive: 395 },  // 182 km · avant 309 € → ×1,15/0,9
    { a: "v-chambery",   s: "chamonix",              duree: "≈ 1 h 35",  prive: 355 },  // 138 km · avant 278 € → ×1,15/0,9
    { a: "v-chambery",   s: "megeve",                duree: "≈ 1 h 10",  prive: 240 },  // 88 km · avant 186 € → ×1,15/0,9
    { a: "v-chambery",   s: "avoriaz",               duree: "≈ 2 h",     prive: 350 },  // 137 km · avant 274 € → ×1,15/0,9
    { a: "v-chambery",   s: "morzine",               duree: "≈ 1 h 40",  prive: 320 },  // 124 km · avant 250 € → ×1,15/0,9
    { a: "v-chambery",   s: "la-clusaz",             duree: "≈ 1 h 10",  prive: 210 },  // 81 km · avant 164 € → ×1,15/0,9
    { a: "v-chambery",   s: "courchevel",            duree: "≈ 1 h 25",  prive: 280 },  // 104 km · avant 218 € → ×1,15/0,9
    { a: "v-chambery",   s: "meribel",               duree: "≈ 1 h 15",  prive: 260 },  // 96 km · avant 204 € → ×1,15/0,9
    { a: "v-chambery",   s: "val-thorens",           duree: "≈ 1 h 35",  prive: 310 },  // 116 km · avant 242 € → ×1,15/0,9
    { a: "v-chambery",   s: "la-plagne",             duree: "≈ 1 h 30",  prive: 300 },  // 113 km · avant 236 € → ×1,15/0,9
    { a: "v-chambery",   s: "tignes",                duree: "≈ 2 h",     prive: 365 },  // 137 km · avant 284 € → ×1,15/0,9
    { a: "v-chambery",   s: "val-disere",            duree: "≈ 2 h 05",  prive: 355 },  // 139 km · avant 278 € → ×1,15/0,9
    { a: "v-chambery",   s: "les-deux-alpes",        duree: "≈ 1 h 55",  prive: 330 },  // 130 km · avant 260 € → ×1,15/0,9
    { a: "v-chambery",   s: "alpe-dhuez",            duree: "≈ 1 h 50",  prive: 320 },  // 126 km · avant 252 € → ×1,15/0,9
    { a: "v-chambery",   s: "les-arcs",              duree: "≈ 1 h 50",  prive: 345 },  // 130 km · avant 270 € → ×1,15/0,9
    { a: "v-chambery",   s: "les-menuires",          duree: "≈ 1 h 25",  prive: 285 },  // 107 km · avant 224 € → ×1,15/0,9
    { a: "v-chambery",   s: "la-tania",              duree: "≈ 1 h 15",  prive: 250 },  // 98 km · avant 196 € → ×1,15/0,9
    { a: "v-chambery",   s: "brides-les-bains",      duree: "≈ 1 h 05",  prive: 220 },  // 86 km · avant 172 € → ×1,15/0,9
    { a: "v-chambery",   s: "flaine",                duree: "≈ 1 h 40",  prive: 325 },  // 127 km · avant 256 € → ×1,15/0,9
    { a: "v-chambery",   s: "les-gets",              duree: "≈ 1 h 35",  prive: 300 },  // 117 km · avant 236 € → ×1,15/0,9
    { a: "v-chambery",   s: "chatel",                duree: "≈ 2 h 10",  prive: 405 },  // 158 km · avant 316 € → ×1,15/0,9
    { a: "v-chambery",   s: "abondance",             duree: "≈ 1 h 55",  prive: 375 },  // 147 km · avant 294 € → ×1,15/0,9
    { a: "v-chambery",   s: "combloux",              duree: "≈ 1 h 20",  prive: 240 },  // 93 km · avant 186 € → ×1,15/0,9
    { a: "v-chambery",   s: "chamrousse",            duree: "≈ 1 h 15",  prive: 215 },  // 85 km · avant 170 € → ×1,15/0,9
    { a: "v-chambery",   s: "serre-chevalier",       duree: "≈ 3 h 25",  prive: 440 },  // 173 km · avant 346 € → ×1,15/0,9
    { a: "v-chambery",   s: "montgenevre",           duree: "≈ 2 h",     prive: 385 },  // 150 km · avant 300 € → ×1,15/0,9
    { a: "v-chambery",   s: "verbier",               duree: "≈ 2 h 45",  prive: 510 },  // 199 km · avant 398 € → ×1,15/0,9
    { a: "v-chambery",   s: "zermatt",               duree: "≈ 3 h 45",  prive: 715 },  // 280 km · avant 560 € → ×1,15/0,9
    { a: "v-chambery",   s: "saas-fee",              duree: "≈ 3 h 45",  prive: 705 },  // 276 km · avant 552 € → ×1,15/0,9
    { a: "v-chambery",   s: "crans-montana",         duree: "≈ 3 h 10",  prive: 600 },  // 235 km · avant 470 € → ×1,15/0,9
    { a: "v-chambery",   s: "champery",              duree: "≈ 2 h 30",  prive: 540 },  // 211 km · avant 422 € → ×1,15/0,9
    { a: "v-chambery",   s: "champoussin",           duree: "≈ 2 h 45",  prive: 445 },  // 174 km · avant 348 € → ×1,15/0,9
    { a: "v-chambery",   s: "cervinia",              duree: "≈ 3 h 15",  prive: 625 },  // 244 km · avant 488 € → ×1,15/0,9
    { a: "v-chambery",   s: "champoluc",             duree: "≈ 3 h 20",  prive: 650 },  // 254 km · avant 508 € → ×1,15/0,9
    { a: "v-chambery",   s: "gressoney",             duree: "≈ 3 h 35",  prive: 700 },  // 274 km · avant 548 € → ×1,15/0,9
    { a: "v-chambery",   s: "la-thuile",             duree: "≈ 2 h 20",  prive: 435 },  // 170 km · avant 340 € → ×1,15/0,9
    { a: "v-chambery",   s: "aoste",                 duree: "≈ 2 h 30",  prive: 490 },  // 191 km · avant 382 € → ×1,15/0,9
    { a: "v-chambery",   s: "sestriere",             duree: "≈ 2 h",     prive: 390 },  // 152 km · avant 304 € → ×1,15/0,9
    { a: "v-chambery",   s: "sauze-doulx",           duree: "≈ 1 h 45",  prive: 350 },  // 137 km · avant 274 € → ×1,15/0,9
    { a: "v-grenoble",   s: "chamonix",              duree: "≈ 2 h 05",  prive: 615 },  // 149 km · avant 482 € → ×1,15/0,9
    { a: "v-grenoble",   s: "megeve",                duree: "≈ 1 h 30",  prive: 325 },  // 115 km · avant 253 € → ×1,15/0,9
    { a: "v-grenoble",   s: "avoriaz",               duree: "≈ 2 h 40",  prive: 550 },  // 195 km · avant 429 € → ×1,15/0,9
    { a: "v-grenoble",   s: "morzine",               duree: "≈ 2 h 25",  prive: 510 },  // 182 km · avant 400 € → ×1,15/0,9
    { a: "v-grenoble",   s: "la-clusaz",             duree: "≈ 1 h 40",  prive: 350 },  // 125 km · avant 275 € → ×1,15/0,9
    { a: "v-grenoble",   s: "courchevel",            duree: "≈ 1 h 40",  prive: 490 },  // 131 km · avant 385 € → ×1,15/0,9
    { a: "v-grenoble",   s: "meribel",               duree: "≈ 1 h 35",  prive: 475 },  // 124 km · avant 370 € → ×1,15/0,9
    { a: "v-grenoble",   s: "val-thorens",           duree: "≈ 1 h 55",  prive: 525 },  // 144 km · avant 411 € → ×1,15/0,9
    { a: "v-grenoble",   s: "la-plagne",             duree: "≈ 1 h 50",  prive: 520 },  // 140 km · avant 405 € → ×1,15/0,9
    { a: "v-grenoble",   s: "tignes",                duree: "≈ 2 h 20",  prive: 585 },  // 165 km · avant 458 € → ×1,15/0,9
    { a: "v-grenoble",   s: "val-disere",            duree: "≈ 2 h 25",  prive: 590 },  // 166 km · avant 462 € → ×1,15/0,9
    { a: "v-grenoble",   s: "les-deux-alpes",        duree: "≈ 1 h 15",  prive: 310 },  // 68 km · avant 242 € → ×1,15/0,9
    { a: "v-grenoble",   s: "alpe-dhuez",            duree: "≈ 1 h 15",  prive: 300 },  // 64 km · avant 233 € → ×1,15/0,9
    { a: "v-grenoble",   s: "les-arcs",              duree: "≈ 2 h 05",  prive: 565 },  // 157 km · avant 442 € → ×1,15/0,9
    { a: "v-grenoble",   s: "les-menuires",          duree: "≈ 1 h 45",  prive: 380 },  // 135 km · avant 297 € → ×1,15/0,9
    { a: "v-grenoble",   s: "la-tania",              duree: "≈ 1 h 35",  prive: 350 },  // 125 km · avant 275 € → ×1,15/0,9
    { a: "v-grenoble",   s: "brides-les-bains",      duree: "≈ 1 h 20",  prive: 320 },  // 113 km · avant 249 € → ×1,15/0,9
    { a: "v-grenoble",   s: "flaine",                duree: "≈ 2 h 20",  prive: 520 },  // 185 km · avant 407 € → ×1,15/0,9
    { a: "v-grenoble",   s: "les-gets",              duree: "≈ 2 h 15",  prive: 490 },  // 175 km · avant 385 € → ×1,15/0,9
    { a: "v-grenoble",   s: "chatel",                duree: "≈ 2 h 50",  prive: 610 },  // 217 km · avant 477 € → ×1,15/0,9
    { a: "v-grenoble",   s: "abondance",             duree: "≈ 2 h 35",  prive: 575 },  // 205 km · avant 451 € → ×1,15/0,9
    { a: "v-grenoble",   s: "combloux",              duree: "≈ 1 h 40",  prive: 335 },  // 120 km · avant 264 € → ×1,15/0,9
    { a: "v-grenoble",   s: "chamrousse",            duree: "≈ 45 min",  prive: 225 },  // 32 km · avant 176 € → ×1,15/0,9
    { a: "v-grenoble",   s: "serre-chevalier",       duree: "≈ 3 h 15",  prive: 355 },  // 127 km · avant 279 € → ×1,15/0,9
    { a: "v-grenoble",   s: "montgenevre",           duree: "≈ 2 h 15",  prive: 360 },  // 128 km · avant 282 € → ×1,15/0,9
    { a: "v-grenoble",   s: "verbier",               duree: "≈ 3 h 15",  prive: 590 },  // 209 km · avant 460 € → ×1,15/0,9
    { a: "v-grenoble",   s: "zermatt",               duree: "≈ 4 h 10",  prive: 820 },  // 291 km · avant 640 € → ×1,15/0,9
    { a: "v-grenoble",   s: "saas-fee",              duree: "≈ 4 h 10",  prive: 805 },  // 287 km · avant 631 € → ×1,15/0,9
    { a: "v-grenoble",   s: "crans-montana",         duree: "≈ 3 h 40",  prive: 690 },  // 245 km · avant 539 € → ×1,15/0,9
    { a: "v-grenoble",   s: "champery",              duree: "≈ 3 h 10",  prive: 760 },  // 270 km · avant 594 € → ×1,15/0,9
    { a: "v-grenoble",   s: "champoussin",           duree: "≈ 3 h 25",  prive: 650 },  // 232 km · avant 510 € → ×1,15/0,9
    { a: "v-grenoble",   s: "cervinia",              duree: "≈ 3 h 40",  prive: 715 },  // 254 km · avant 559 € → ×1,15/0,9
    { a: "v-grenoble",   s: "champoluc",             duree: "≈ 3 h 45",  prive: 740 },  // 264 km · avant 581 € → ×1,15/0,9
    { a: "v-grenoble",   s: "gressoney",             duree: "≈ 4 h 05",  prive: 800 },  // 284 km · avant 625 € → ×1,15/0,9
    { a: "v-grenoble",   s: "la-thuile",             duree: "≈ 3 h",     prive: 645 },  // 229 km · avant 504 € → ×1,15/0,9
    { a: "v-grenoble",   s: "aoste",                 duree: "≈ 3 h",     prive: 565 },  // 201 km · avant 442 € → ×1,15/0,9
    { a: "v-grenoble",   s: "sestriere",             duree: "≈ 2 h 20",  prive: 505 },  // 180 km · avant 396 € → ×1,15/0,9
    { a: "v-grenoble",   s: "sauze-doulx",           duree: "≈ 2 h 05",  prive: 465 },  // 165 km · avant 363 € → ×1,15/0,9
    { a: "v-zurich",     s: "chamonix",              duree: "≈ 3 h 40",  prive: 640 },  // 294 km · avant 501 € → ×1,15/0,9
    { a: "v-zurich",     s: "avoriaz",               duree: "≈ 4 h 10",  prive: 645 },  // 297 km · avant 505 € → ×1,15/0,9
    { a: "v-zurich",     s: "morzine",               duree: "≈ 3 h 50",  prive: 620 },  // 285 km · avant 485 € → ×1,15/0,9
    { a: "v-zurich",     s: "les-gets",              duree: "≈ 3 h 55",  prive: 630 },  // 290 km · avant 493 € → ×1,15/0,9
    { a: "v-zurich",     s: "chatel",                duree: "≈ 3 h 05",  prive: 545 },  // 250 km · avant 425 € → ×1,15/0,9
    { a: "v-zurich",     s: "abondance",             duree: "≈ 3 h 20",  prive: 565 },  // 261 km · avant 444 € → ×1,15/0,9
    { a: "v-zurich",     s: "verbier",               duree: "≈ 3 h 20",  prive: 610 },  // 278 km · avant 479 € → ×1,15/0,9
    { a: "v-zurich",     s: "champery",              duree: "≈ 2 h 55",  prive: 535 },  // 243 km · avant 419 € → ×1,15/0,9
    { a: "v-zurich",     s: "champoussin",           duree: "≈ 3 h 20",  prive: 545 },  // 247 km · avant 426 € → ×1,15/0,9
    { a: "v-zurich",     s: "grindelwald",           duree: "≈ 2 h",     prive: 330 },  // 137 km · avant 257 € → ×1,15/0,9
    { a: "v-zurich",     s: "lauterbrunnen",         duree: "≈ 1 h 50",  prive: 280 },  // 129 km · avant 220 € → ×1,15/0,9
    { a: "v-zurich",     s: "davos",                 duree: "≈ 2 h",     prive: 345 },  // 149 km · avant 271 € → ×1,15/0,9
    { a: "v-zurich",     s: "st-moritz",             duree: "≈ 2 h 45",  prive: 465 },  // 204 km · avant 365 € → ×1,15/0,9
    { a: "v-zurich",     s: "laax",                  duree: "≈ 1 h 45",  prive: 310 },  // 143 km · avant 243 € → ×1,15/0,9
    { a: "v-zurich",     s: "livigno",               duree: "≈ 3 h",     prive: 450 },  // 207 km · avant 352 € → ×1,15/0,9
    { a: "v-zurich",     s: "st-anton",              duree: "≈ 2 h 30",  prive: 440 },  // 198 km · avant 345 € → ×1,15/0,9
    { a: "v-zurich",     s: "lech",                  duree: "≈ 2 h 30",  prive: 440 },  // 196 km · avant 345 € → ×1,15/0,9
    { a: "v-zurich",     s: "ischgl",                duree: "≈ 3 h 05",  prive: 555 },  // 236 km · avant 436 € → ×1,15/0,9
    { a: "v-zurich",     s: "galtur",                duree: "≈ 3 h 15",  prive: 535 },  // 245 km · avant 418 € → ×1,15/0,9
    { a: "v-zurich",     s: "kappl",                 duree: "≈ 2 h 55",  prive: 495 },  // 226 km · avant 386 € → ×1,15/0,9
    { a: "v-zurich",     s: "serfaus",               duree: "≈ 3 h 10",  prive: 530 },  // 243 km · avant 413 € → ×1,15/0,9
    { a: "v-zurich",     s: "solden",                duree: "≈ 3 h 35",  prive: 610 },  // 280 km · avant 477 € → ×1,15/0,9
    { a: "v-zurich",     s: "obergurgl",             duree: "≈ 3 h 50",  prive: 640 },  // 294 km · avant 501 € → ×1,15/0,9
    { a: "v-milan",      s: "chamonix",              duree: "≈ 3 h",     prive: 540 },  // 240 km · avant 421 € → ×1,15/0,9
    { a: "v-milan",      s: "megeve",                duree: "≈ 3 h 30",  prive: 585 },  // 270 km · avant 459 € → ×1,15/0,9
    { a: "v-milan",      s: "flaine",                duree: "≈ 4 h",     prive: 645 },  // 297 km · avant 506 € → ×1,15/0,9
    { a: "v-milan",      s: "les-gets",              duree: "≈ 3 h 55",  prive: 645 },  // 297 km · avant 506 € → ×1,15/0,9
    { a: "v-milan",      s: "combloux",              duree: "≈ 3 h 25",  prive: 580 },  // 266 km · avant 452 € → ×1,15/0,9
    { a: "v-milan",      s: "serre-chevalier",       duree: "≈ 4 h 20",  prive: 560 },  // 257 km · avant 437 € → ×1,15/0,9
    { a: "v-milan",      s: "montgenevre",           duree: "≈ 2 h 55",  prive: 505 },  // 233 km · avant 397 € → ×1,15/0,9
    { a: "v-milan",      s: "verbier",               duree: "≈ 3 h 35",  prive: 560 },  // 258 km · avant 438 € → ×1,15/0,9
    { a: "v-milan",      s: "zermatt",               duree: "≈ 3 h 15",  prive: 510 },  // 227 km · avant 399 € → ×1,15/0,9
    { a: "v-milan",      s: "saas-fee",              duree: "≈ 3 h 15",  prive: 485 },  // 223 km · avant 380 € → ×1,15/0,9
    { a: "v-milan",      s: "crans-montana",         duree: "≈ 3 h 30",  prive: 525 },  // 242 km · avant 412 € → ×1,15/0,9
    { a: "v-milan",      s: "champery",              duree: "≈ 4 h 05",  prive: 640 },  // 294 km · avant 500 € → ×1,15/0,9
    { a: "v-milan",      s: "champoussin",           duree: "≈ 4 h 30",  prive: 650 },  // 298 km · avant 507 € → ×1,15/0,9
    { a: "v-milan",      s: "st-moritz",             duree: "≈ 2 h 55",  prive: 365 },  // 167 km · avant 285 € → ×1,15/0,9
    { a: "v-milan",      s: "cervinia",              duree: "≈ 2 h 25",  prive: 455 },  // 187 km · avant 356 € → ×1,15/0,9
    { a: "v-milan",      s: "champoluc",             duree: "≈ 2 h 15",  prive: 425 },  // 175 km · avant 333 € → ×1,15/0,9
    { a: "v-milan",      s: "gressoney",             duree: "≈ 2 h 20",  prive: 485 },  // 170 km · avant 378 € → ×1,15/0,9
    { a: "v-milan",      s: "la-thuile",             duree: "≈ 2 h 50",  prive: 485 },  // 224 km · avant 381 € → ×1,15/0,9
    { a: "v-milan",      s: "aoste",                 duree: "≈ 2 h 15",  prive: 400 },  // 185 km · avant 315 € → ×1,15/0,9
    { a: "v-milan",      s: "sestriere",             duree: "≈ 2 h 55",  prive: 510 },  // 236 km · avant 401 € → ×1,15/0,9
    { a: "v-milan",      s: "sauze-doulx",           duree: "≈ 2 h 40",  prive: 480 },  // 220 km · avant 374 € → ×1,15/0,9
    { a: "v-milan",      s: "bormio",                duree: "≈ 3 h 10",  prive: 545 },  // 195 km · avant 428 € → ×1,15/0,9
    { a: "v-milan",      s: "madonna-di-campiglio",  duree: "≈ 3 h 10",  prive: 565 },  // 220 km · avant 444 € → ×1,15/0,9
    { a: "v-milan",      s: "serfaus",               duree: "≈ 4 h 40",  prive: 610 },  // 280 km · avant 476 € → ×1,15/0,9
    { a: "v-turin",      s: "chamonix",              duree: "≈ 2 h 20",  prive: 375 },  // 172 km · avant 293 € → ×1,15/0,9
    { a: "v-turin",      s: "megeve",                duree: "≈ 2 h 45",  prive: 440 },  // 201 km · avant 343 € → ×1,15/0,9
    { a: "v-turin",      s: "avoriaz",               duree: "≈ 3 h 35",  prive: 540 },  // 249 km · avant 424 € → ×1,15/0,9
    { a: "v-turin",      s: "morzine",               duree: "≈ 3 h 20",  prive: 515 },  // 236 km · avant 402 € → ×1,15/0,9
    { a: "v-turin",      s: "la-clusaz",             duree: "≈ 3 h 10",  prive: 510 },  // 235 km · avant 399 € → ×1,15/0,9
    { a: "v-turin",      s: "courchevel",            duree: "≈ 3 h 10",  prive: 525 },  // 241 km · avant 410 € → ×1,15/0,9
    { a: "v-turin",      s: "meribel",               duree: "≈ 3 h",     prive: 510 },  // 234 km · avant 398 € → ×1,15/0,9
    { a: "v-turin",      s: "val-thorens",           duree: "≈ 3 h 20",  prive: 565 },  // 253 km · avant 442 € → ×1,15/0,9
    { a: "v-turin",      s: "la-plagne",             duree: "≈ 3 h 15",  prive: 545 },  // 250 km · avant 425 € → ×1,15/0,9
    { a: "v-turin",      s: "les-deux-alpes",        duree: "≈ 2 h 50",  prive: 375 },  // 171 km · avant 292 € → ×1,15/0,9
    { a: "v-turin",      s: "alpe-dhuez",            duree: "≈ 3 h 10",  prive: 410 },  // 189 km · avant 322 € → ×1,15/0,9
    { a: "v-turin",      s: "les-menuires",          duree: "≈ 3 h 10",  prive: 530 },  // 245 km · avant 416 € → ×1,15/0,9
    { a: "v-turin",      s: "la-tania",              duree: "≈ 3 h",     prive: 510 },  // 235 km · avant 401 € → ×1,15/0,9
    { a: "v-turin",      s: "brides-les-bains",      duree: "≈ 2 h 50",  prive: 485 },  // 223 km · avant 380 € → ×1,15/0,9
    { a: "v-turin",      s: "flaine",                duree: "≈ 3 h 15",  prive: 500 },  // 229 km · avant 390 € → ×1,15/0,9
    { a: "v-turin",      s: "les-gets",              duree: "≈ 3 h 10",  prive: 500 },  // 229 km · avant 390 € → ×1,15/0,9
    { a: "v-turin",      s: "chatel",                duree: "≈ 3 h 30",  prive: 505 },  // 233 km · avant 396 € → ×1,15/0,9
    { a: "v-turin",      s: "abondance",             duree: "≈ 3 h 45",  prive: 530 },  // 244 km · avant 415 € → ×1,15/0,9
    { a: "v-turin",      s: "combloux",              duree: "≈ 2 h 40",  prive: 430 },  // 198 km · avant 336 € → ×1,15/0,9
    { a: "v-turin",      s: "chamrousse",            duree: "≈ 3 h 20",  prive: 565 },  // 260 km · avant 443 € → ×1,15/0,9
    { a: "v-turin",      s: "serre-chevalier",       duree: "≈ 3 h",     prive: 430 },  // 121 km · avant 338 € → ×1,15/0,9
    { a: "v-turin",      s: "montgenevre",           duree: "≈ 1 h 35",  prive: 450 },  // 98 km · avant 351 € → ×1,15/0,9
    { a: "v-turin",      s: "verbier",               duree: "≈ 2 h 50",  prive: 415 },  // 189 km · avant 323 € → ×1,15/0,9
    { a: "v-turin",      s: "zermatt",               duree: "≈ 3 h 45",  prive: 605 },  // 279 km · avant 474 € → ×1,15/0,9
    { a: "v-turin",      s: "saas-fee",              duree: "≈ 3 h 45",  prive: 595 },  // 275 km · avant 467 € → ×1,15/0,9
    { a: "v-turin",      s: "crans-montana",         duree: "≈ 3 h 35",  prive: 530 },  // 243 km · avant 413 € → ×1,15/0,9
    { a: "v-turin",      s: "champery",              duree: "≈ 3 h 25",  prive: 490 },  // 226 km · avant 384 € → ×1,15/0,9
    { a: "v-turin",      s: "champoussin",           duree: "≈ 3 h 45",  prive: 500 },  // 230 km · avant 391 € → ×1,15/0,9
    { a: "v-turin",      s: "cervinia",              duree: "≈ 1 h 40",  prive: 380 },  // 119 km · avant 297 € → ×1,15/0,9
    { a: "v-turin",      s: "champoluc",             duree: "≈ 1 h 30",  prive: 235 },  // 107 km · avant 182 € → ×1,15/0,9
    { a: "v-turin",      s: "gressoney",             duree: "≈ 1 h 35",  prive: 220 },  // 102 km · avant 174 € → ×1,15/0,9
    { a: "v-turin",      s: "la-thuile",             duree: "≈ 2 h 10",  prive: 340 },  // 156 km · avant 265 € → ×1,15/0,9
    { a: "v-turin",      s: "aoste",                 duree: "≈ 1 h 30",  prive: 255 },  // 117 km · avant 199 € → ×1,15/0,9
    { a: "v-turin",      s: "sestriere",             duree: "≈ 1 h 30",  prive: 350 },  // 100 km · avant 272 € → ×1,15/0,9
    { a: "v-turin",      s: "sauze-doulx",           duree: "≈ 1 h 20",  prive: 185 },  // 85 km · avant 144 € → ×1,15/0,9
    { a: "v-munich",     s: "st-moritz",             duree: "≈ 4 h 05",  prive: 605 },  // 277 km · avant 472 € → ×1,15/0,9
    { a: "v-munich",     s: "laax",                  duree: "≈ 3 h 15",  prive: 640 },  // 295 km · avant 502 € → ×1,15/0,9
    { a: "v-munich",     s: "livigno",               duree: "≈ 4 h 05",  prive: 590 },  // 271 km · avant 461 € → ×1,15/0,9
    { a: "v-munich",     s: "cortina",               duree: "≈ 4 h 10",  prive: 785 },  // 299 km · avant 613 € → ×1,15/0,9
    { a: "v-munich",     s: "alta-badia",            duree: "≈ 3 h 45",  prive: 720 },  // 270 km · avant 563 € → ×1,15/0,9
    { a: "v-munich",     s: "st-anton",              duree: "≈ 2 h 35",  prive: 505 },  // 187 km · avant 397 € → ×1,15/0,9
    { a: "v-munich",     s: "lech",                  duree: "≈ 2 h 50",  prive: 530 },  // 187 km · avant 416 € → ×1,15/0,9
    { a: "v-munich",     s: "ischgl",                duree: "≈ 2 h 45",  prive: 625 },  // 191 km · avant 491 € → ×1,15/0,9
    { a: "v-munich",     s: "galtur",                duree: "≈ 2 h 55",  prive: 435 },  // 200 km · avant 341 € → ×1,15/0,9
    { a: "v-munich",     s: "kappl",                 duree: "≈ 2 h 35",  prive: 625 },  // 182 km · avant 491 € → ×1,15/0,9
    { a: "v-munich",     s: "serfaus",               duree: "≈ 2 h 35",  prive: 400 },  // 183 km · avant 312 € → ×1,15/0,9
    { a: "v-munich",     s: "solden",                duree: "≈ 2 h 40",  prive: 415 },  // 191 km · avant 326 € → ×1,15/0,9
    { a: "v-munich",     s: "obergurgl",             duree: "≈ 2 h 55",  prive: 445 },  // 205 km · avant 349 € → ×1,15/0,9
    { a: "v-munich",     s: "mayrhofen",             duree: "≈ 2 h",     prive: 430 },  // 160 km · avant 336 € → ×1,15/0,9
    { a: "v-munich",     s: "hintertux",             duree: "≈ 2 h 20",  prive: 470 },  // 178 km · avant 367 € → ×1,15/0,9
    { a: "v-munich",     s: "kitzbuhel",             duree: "≈ 1 h 45",  prive: 365 },  // 128 km · avant 286 € → ×1,15/0,9
    { a: "v-munich",     s: "saalbach",              duree: "≈ 2 h 35",  prive: 500 },  // 193 km · avant 392 € → ×1,15/0,9
    { a: "v-munich",     s: "zell-am-see",           duree: "≈ 2 h 25",  prive: 400 },  // 183 km · avant 312 € → ×1,15/0,9
    { a: "v-munich",     s: "kaprun",                duree: "≈ 2 h 35",  prive: 390 },  // 178 km · avant 304 € → ×1,15/0,9
    { a: "v-munich",     s: "bad-gastein",           duree: "≈ 2 h 40",  prive: 580 },  // 228 km · avant 452 € → ×1,15/0,9
    { a: "v-innsbruck",  s: "davos",                 duree: "≈ 2 h 30",  prive: 385 },  // 176 km · avant 300 € → ×1,15/0,9
    { a: "v-innsbruck",  s: "st-moritz",             duree: "≈ 2 h 40",  prive: 410 },  // 188 km · avant 321 € → ×1,15/0,9
    { a: "v-innsbruck",  s: "laax",                  duree: "≈ 3 h 05",  prive: 515 },  // 237 km · avant 404 € → ×1,15/0,9
    { a: "v-innsbruck",  s: "livigno",               duree: "≈ 2 h 40",  prive: 395 },  // 182 km · avant 310 € → ×1,15/0,9
    { a: "v-innsbruck",  s: "madonna-di-campiglio",  duree: "≈ 3 h 10",  prive: 480 },  // 222 km · avant 377 € → ×1,15/0,9
    { a: "v-innsbruck",  s: "cortina",               duree: "≈ 2 h 25",  prive: 350 },  // 160 km · avant 273 € → ×1,15/0,9
    { a: "v-innsbruck",  s: "alta-badia",            duree: "≈ 2 h",     prive: 285 },  // 131 km · avant 223 € → ×1,15/0,9
    { a: "v-innsbruck",  s: "st-anton",              duree: "≈ 1 h 15",  prive: 250 },  // 98 km · avant 195 € → ×1,15/0,9
    { a: "v-innsbruck",  s: "lech",                  duree: "≈ 1 h 35",  prive: 255 },  // 117 km · avant 200 € → ×1,15/0,9
    { a: "v-innsbruck",  s: "ischgl",                duree: "≈ 1 h 25",  prive: 325 },  // 102 km · avant 253 € → ×1,15/0,9
    { a: "v-innsbruck",  s: "galtur",                duree: "≈ 1 h 35",  prive: 325 },  // 112 km · avant 253 € → ×1,15/0,9
    { a: "v-innsbruck",  s: "kappl",                 duree: "≈ 1 h 15",  prive: 200 },  // 93 km · avant 158 € → ×1,15/0,9
    { a: "v-innsbruck",  s: "serfaus",               duree: "≈ 1 h 15",  prive: 205 },  // 94 km · avant 161 € → ×1,15/0,9
    { a: "v-innsbruck",  s: "solden",                duree: "≈ 1 h 10",  prive: 330 },  // 86 km · avant 259 € → ×1,15/0,9
    { a: "v-innsbruck",  s: "obergurgl",             duree: "≈ 1 h 25",  prive: 215 },  // 99 km · avant 170 € → ×1,15/0,9
    { a: "v-innsbruck",  s: "mayrhofen",             duree: "≈ 1 h 05",  prive: 165 },  // 68 km · avant 130 € → ×1,15/0,9
    { a: "v-innsbruck",  s: "hintertux",             duree: "≈ 1 h 20",  prive: 190 },  // 87 km · avant 148 € → ×1,15/0,9
    { a: "v-innsbruck",  s: "kitzbuhel",             duree: "≈ 1 h 25",  prive: 215 },  // 92 km · avant 170 € → ×1,15/0,9
    { a: "v-innsbruck",  s: "saalbach",              duree: "≈ 2 h 25",  prive: 325 },  // 150 km · avant 255 € → ×1,15/0,9
    { a: "v-innsbruck",  s: "zell-am-see",           duree: "≈ 2 h 15",  prive: 305 },  // 140 km · avant 238 € → ×1,15/0,9
    { a: "v-innsbruck",  s: "kaprun",                duree: "≈ 2 h 15",  prive: 310 },  // 142 km · avant 243 € → ×1,15/0,9
    { a: "v-innsbruck",  s: "bad-gastein",           duree: "≈ 2 h 55",  prive: 425 },  // 188 km · avant 334 € → ×1,15/0,9
    { a: "v-salzbourg",  s: "cortina",               duree: "≈ 3 h 55",  prive: 585 },  // 269 km · avant 458 € → ×1,15/0,9
    { a: "v-salzbourg",  s: "st-anton",              duree: "≈ 3 h 15",  prive: 610 },  // 281 km · avant 478 € → ×1,15/0,9
    { a: "v-salzbourg",  s: "ischgl",                duree: "≈ 3 h 30",  prive: 620 },  // 285 km · avant 486 € → ×1,15/0,9
    { a: "v-salzbourg",  s: "galtur",                duree: "≈ 3 h 40",  prive: 640 },  // 295 km · avant 502 € → ×1,15/0,9
    { a: "v-salzbourg",  s: "kappl",                 duree: "≈ 3 h 20",  prive: 600 },  // 276 km · avant 470 € → ×1,15/0,9
    { a: "v-salzbourg",  s: "serfaus",               duree: "≈ 3 h 20",  prive: 605 },  // 278 km · avant 472 € → ×1,15/0,9
    { a: "v-salzbourg",  s: "solden",                duree: "≈ 3 h 15",  prive: 585 },  // 269 km · avant 458 € → ×1,15/0,9
    { a: "v-salzbourg",  s: "obergurgl",             duree: "≈ 3 h 30",  prive: 615 },  // 283 km · avant 481 € → ×1,15/0,9
    { a: "v-salzbourg",  s: "mayrhofen",             duree: "≈ 2 h 10",  prive: 385 },  // 178 km · avant 303 € → ×1,15/0,9
    { a: "v-salzbourg",  s: "hintertux",             duree: "≈ 2 h 30",  prive: 430 },  // 197 km · avant 335 € → ×1,15/0,9
    { a: "v-salzbourg",  s: "kitzbuhel",             duree: "≈ 1 h 25",  prive: 175 },  // 81 km · avant 138 € → ×1,15/0,9
    { a: "v-salzbourg",  s: "saalbach",              duree: "≈ 1 h 35",  prive: 205 },  // 93 km · avant 159 € → ×1,15/0,9
    { a: "v-salzbourg",  s: "zell-am-see",           duree: "≈ 1 h 25",  prive: 295 },  // 83 km · avant 230 € → ×1,15/0,9
    { a: "v-salzbourg",  s: "kaprun",                duree: "≈ 1 h 30",  prive: 235 },  // 107 km · avant 182 € → ×1,15/0,9
    { a: "v-salzbourg",  s: "bad-gastein",           duree: "≈ 1 h 25",  prive: 220 }  // 102 km · avant 174 € → ×1,15/0,9
  ];

  /* Transferts entre deux stations : [station A, station B, durée, prix] (même prix dans les deux sens)
     Prix = (distance routière × 1,70 €/km, minimum 90 €) × 1,15 / 0,9, arrondi aux 5 € → minimum 115 € (CONFIG.prixMinimum) */
  const ENTRE_STATIONS = [
    ["chamonix", "megeve", "≈ 35 min", 115],
    ["chamonix", "avoriaz", "≈ 1 h 25", 180],
    ["chamonix", "morzine", "≈ 1 h 10", 150],
    ["chamonix", "la-clusaz", "≈ 1 h 10", 175],
    ["chamonix", "courchevel", "≈ 2 h", 255],
    ["chamonix", "meribel", "≈ 1 h 50", 240],
    ["chamonix", "val-thorens", "≈ 2 h 10", 280],
    ["chamonix", "la-plagne", "≈ 2 h 05", 275],
    ["chamonix", "les-menuires", "≈ 2 h", 265],
    ["chamonix", "la-tania", "≈ 1 h 50", 245],
    ["chamonix", "brides-les-bains", "≈ 1 h 40", 215],
    ["chamonix", "flaine", "≈ 1 h 05", 135],
    ["chamonix", "les-gets", "≈ 1 h", 135],
    ["chamonix", "chatel", "≈ 1 h 30", 190],
    ["chamonix", "abondance", "≈ 1 h 35", 205],
    ["chamonix", "combloux", "≈ 30 min", 115],
    ["chamonix", "chamrousse", "≈ 2 h 30", 375],
    ["chamonix", "verbier", "≈ 1 h 10", 135],
    ["chamonix", "zermatt", "≈ 2 h 10", 310],
    ["chamonix", "saas-fee", "≈ 2 h 05", 305],
    ["chamonix", "crans-montana", "≈ 1 h 35", 210],
    ["chamonix", "champery", "≈ 1 h 25", 175],
    ["chamonix", "champoussin", "≈ 1 h 45", 185],
    ["chamonix", "cervinia", "≈ 1 h 45", 240],
    ["chamonix", "champoluc", "≈ 1 h 50", 260],
    ["chamonix", "gressoney", "≈ 2 h 05", 305],
    ["chamonix", "la-thuile", "≈ 45 min", 115],
    ["chamonix", "aoste", "≈ 1 h", 125],
    ["chamonix", "sauze-doulx", "≈ 2 h 45", 410],
    ["megeve", "avoriaz", "≈ 1 h 25", 150],
    ["megeve", "morzine", "≈ 1 h 05", 125],
    ["megeve", "la-clusaz", "≈ 35 min", 115],
    ["megeve", "courchevel", "≈ 1 h 25", 185],
    ["megeve", "meribel", "≈ 1 h 15", 165],
    ["megeve", "val-thorens", "≈ 1 h 35", 210],
    ["megeve", "la-plagne", "≈ 1 h 30", 200],
    ["megeve", "tignes", "≈ 2 h", 255],
    ["megeve", "val-disere", "≈ 2 h 05", 260],
    ["megeve", "les-deux-alpes", "≈ 2 h 40", 400],
    ["megeve", "alpe-dhuez", "≈ 2 h 35", 390],
    ["megeve", "les-arcs", "≈ 1 h 50", 240],
    ["megeve", "les-menuires", "≈ 1 h 25", 190],
    ["megeve", "la-tania", "≈ 1 h 15", 170],
    ["megeve", "brides-les-bains", "≈ 1 h 05", 145],
    ["megeve", "flaine", "≈ 1 h", 115],
    ["megeve", "les-gets", "≈ 55 min", 115],
    ["megeve", "chatel", "≈ 1 h 50", 200],
    ["megeve", "abondance", "≈ 1 h 35", 175],
    ["megeve", "chamrousse", "≈ 1 h 55", 300],
    ["megeve", "serre-chevalier", "≈ 3 h 50", 415],
    ["megeve", "montgenevre", "≈ 2 h 25", 365],
    ["megeve", "verbier", "≈ 1 h 45", 205],
    ["megeve", "zermatt", "≈ 2 h 40", 380],
    ["megeve", "saas-fee", "≈ 2 h 40", 375],
    ["megeve", "crans-montana", "≈ 2 h 10", 285],
    ["megeve", "champery", "≈ 1 h 55", 250],
    ["megeve", "champoussin", "≈ 2 h 20", 255],
    ["megeve", "cervinia", "≈ 2 h 10", 305],
    ["megeve", "champoluc", "≈ 2 h 15", 325],
    ["megeve", "gressoney", "≈ 2 h 35", 370],
    ["megeve", "la-thuile", "≈ 1 h 15", 145],
    ["megeve", "aoste", "≈ 1 h 30", 190],
    ["megeve", "sestriere", "≈ 2 h 25", 370],
    ["megeve", "sauze-doulx", "≈ 2 h 10", 335],
    ["avoriaz", "la-clusaz", "≈ 1 h 30", 165],
    ["avoriaz", "courchevel", "≈ 2 h 45", 335],
    ["avoriaz", "meribel", "≈ 2 h 40", 315],
    ["avoriaz", "val-thorens", "≈ 3 h", 360],
    ["avoriaz", "la-plagne", "≈ 2 h 55", 355],
    ["avoriaz", "tignes", "≈ 3 h 25", 405],
    ["avoriaz", "val-disere", "≈ 3 h 30", 410],
    ["avoriaz", "les-arcs", "≈ 3 h 10", 390],
    ["avoriaz", "les-menuires", "≈ 2 h 50", 340],
    ["avoriaz", "la-tania", "≈ 2 h 40", 320],
    ["avoriaz", "brides-les-bains", "≈ 2 h 25", 295],
    ["avoriaz", "flaine", "≈ 1 h 20", 135],
    ["avoriaz", "les-gets", "≈ 30 min", 115],
    ["avoriaz", "chatel", "≈ 1 h 10", 115],
    ["avoriaz", "abondance", "≈ 55 min", 115],
    ["avoriaz", "combloux", "≈ 1 h 20", 140],
    ["avoriaz", "verbier", "≈ 2 h 20", 270],
    ["avoriaz", "zermatt", "≈ 3 h 10", 420],
    ["avoriaz", "saas-fee", "≈ 3 h 05", 415],
    ["avoriaz", "crans-montana", "≈ 2 h 35", 320],
    ["avoriaz", "champery", "≈ 1 h 35", 155],
    ["avoriaz", "champoussin", "≈ 1 h 40", 145],
    ["avoriaz", "cervinia", "≈ 3 h 05", 410],
    ["avoriaz", "champoluc", "≈ 3 h 10", 430],
    ["avoriaz", "la-thuile", "≈ 2 h 10", 250],
    ["avoriaz", "aoste", "≈ 2 h 20", 295],
    ["morzine", "la-clusaz", "≈ 1 h 10", 140],
    ["morzine", "courchevel", "≈ 2 h 30", 305],
    ["morzine", "meribel", "≈ 2 h 20", 290],
    ["morzine", "val-thorens", "≈ 2 h 40", 330],
    ["morzine", "la-plagne", "≈ 2 h 35", 325],
    ["morzine", "tignes", "≈ 3 h 05", 375],
    ["morzine", "val-disere", "≈ 3 h 10", 380],
    ["morzine", "les-arcs", "≈ 2 h 55", 360],
    ["morzine", "les-menuires", "≈ 2 h 30", 310],
    ["morzine", "la-tania", "≈ 2 h 20", 295],
    ["morzine", "brides-les-bains", "≈ 2 h 10", 265],
    ["morzine", "flaine", "≈ 1 h 05", 115],
    ["morzine", "chatel", "≈ 50 min", 115],
    ["morzine", "abondance", "≈ 35 min", 115],
    ["morzine", "combloux", "≈ 1 h", 115],
    ["morzine", "verbier", "≈ 2 h", 245],
    ["morzine", "zermatt", "≈ 2 h 50", 390],
    ["morzine", "saas-fee", "≈ 2 h 45", 385],
    ["morzine", "crans-montana", "≈ 2 h 15", 295],
    ["morzine", "champery", "≈ 1 h 15", 125],
    ["morzine", "champoussin", "≈ 1 h 20", 120],
    ["morzine", "cervinia", "≈ 2 h 45", 380],
    ["morzine", "champoluc", "≈ 2 h 50", 400],
    ["morzine", "la-thuile", "≈ 1 h 50", 220],
    ["morzine", "aoste", "≈ 2 h", 265],
    ["la-clusaz", "courchevel", "≈ 1 h 35", 205],
    ["la-clusaz", "meribel", "≈ 1 h 25", 185],
    ["la-clusaz", "val-thorens", "≈ 1 h 45", 230],
    ["la-clusaz", "la-plagne", "≈ 1 h 40", 220],
    ["la-clusaz", "tignes", "≈ 2 h 10", 275],
    ["la-clusaz", "val-disere", "≈ 2 h 15", 280],
    ["la-clusaz", "les-arcs", "≈ 2 h", 260],
    ["la-clusaz", "les-menuires", "≈ 1 h 35", 210],
    ["la-clusaz", "la-tania", "≈ 1 h 25", 190],
    ["la-clusaz", "brides-les-bains", "≈ 1 h 15", 165],
    ["la-clusaz", "flaine", "≈ 1 h 15", 150],
    ["la-clusaz", "les-gets", "≈ 1 h 05", 125],
    ["la-clusaz", "chatel", "≈ 1 h 50", 235],
    ["la-clusaz", "abondance", "≈ 1 h 35", 210],
    ["la-clusaz", "combloux", "≈ 45 min", 115],
    ["la-clusaz", "chamrousse", "≈ 2 h 10", 320],
    ["la-clusaz", "serre-chevalier", "≈ 4 h", 435],
    ["la-clusaz", "montgenevre", "≈ 2 h 35", 385],
    ["la-clusaz", "verbier", "≈ 2 h 20", 305],
    ["la-clusaz", "crans-montana", "≈ 2 h 40", 385],
    ["la-clusaz", "champery", "≈ 2 h 15", 275],
    ["la-clusaz", "champoussin", "≈ 2 h 25", 270],
    ["la-clusaz", "cervinia", "≈ 2 h 45", 400],
    ["la-clusaz", "champoluc", "≈ 2 h 50", 425],
    ["la-clusaz", "la-thuile", "≈ 1 h 50", 245],
    ["la-clusaz", "aoste", "≈ 2 h 05", 290],
    ["la-clusaz", "sestriere", "≈ 2 h 35", 390],
    ["la-clusaz", "sauze-doulx", "≈ 2 h 20", 355],
    ["courchevel", "meribel", "≈ 25 min", 115],
    ["courchevel", "val-thorens", "≈ 1 h 05", 115],
    ["courchevel", "la-plagne", "≈ 1 h", 125],
    ["courchevel", "tignes", "≈ 1 h 30", 175],
    ["courchevel", "val-disere", "≈ 1 h 35", 180],
    ["courchevel", "les-deux-alpes", "≈ 2 h 50", 430],
    ["courchevel", "alpe-dhuez", "≈ 2 h 45", 425],
    ["courchevel", "les-arcs", "≈ 1 h 20", 160],
    ["courchevel", "les-menuires", "≈ 55 min", 115],
    ["courchevel", "brides-les-bains", "≈ 20 min", 115],
    ["courchevel", "flaine", "≈ 2 h 25", 290],
    ["courchevel", "les-gets", "≈ 2 h 20", 290],
    ["courchevel", "chatel", "≈ 3 h 10", 380],
    ["courchevel", "abondance", "≈ 2 h 55", 355],
    ["courchevel", "combloux", "≈ 1 h 30", 190],
    ["courchevel", "chamrousse", "≈ 2 h 10", 335],
    ["courchevel", "montgenevre", "≈ 2 h 35", 395],
    ["courchevel", "verbier", "≈ 3 h 05", 385],
    ["courchevel", "champery", "≈ 3 h 15", 425],
    ["courchevel", "aoste", "≈ 2 h 50", 365],
    ["courchevel", "sestriere", "≈ 2 h 35", 400],
    ["courchevel", "sauze-doulx", "≈ 2 h 20", 370],
    ["meribel", "val-thorens", "≈ 55 min", 115],
    ["meribel", "la-plagne", "≈ 55 min", 115],
    ["meribel", "tignes", "≈ 1 h 20", 160],
    ["meribel", "val-disere", "≈ 1 h 30", 165],
    ["meribel", "les-deux-alpes", "≈ 2 h 40", 415],
    ["meribel", "alpe-dhuez", "≈ 2 h 40", 410],
    ["meribel", "les-arcs", "≈ 1 h 10", 145],
    ["meribel", "les-menuires", "≈ 45 min", 115],
    ["meribel", "flaine", "≈ 2 h 15", 270],
    ["meribel", "les-gets", "≈ 2 h 10", 270],
    ["meribel", "chatel", "≈ 3 h 05", 365],
    ["meribel", "abondance", "≈ 2 h 50", 340],
    ["meribel", "combloux", "≈ 1 h 20", 180],
    ["meribel", "chamrousse", "≈ 2 h", 320],
    ["meribel", "serre-chevalier", "≈ 3 h 55", 430],
    ["meribel", "montgenevre", "≈ 2 h 25", 380],
    ["meribel", "verbier", "≈ 3 h", 370],
    ["meribel", "champery", "≈ 3 h 10", 410],
    ["meribel", "champoussin", "≈ 3 h 30", 420],
    ["meribel", "aoste", "≈ 2 h 40", 350],
    ["meribel", "sestriere", "≈ 2 h 25", 385],
    ["meribel", "sauze-doulx", "≈ 2 h 15", 355],
    ["val-thorens", "la-plagne", "≈ 1 h 15", 150],
    ["val-thorens", "tignes", "≈ 1 h 45", 205],
    ["val-thorens", "val-disere", "≈ 1 h 50", 210],
    ["val-thorens", "les-arcs", "≈ 1 h 30", 190],
    ["val-thorens", "la-tania", "≈ 55 min", 115],
    ["val-thorens", "brides-les-bains", "≈ 45 min", 115],
    ["val-thorens", "flaine", "≈ 2 h 35", 315],
    ["val-thorens", "les-gets", "≈ 2 h 30", 315],
    ["val-thorens", "chatel", "≈ 3 h 25", 410],
    ["val-thorens", "abondance", "≈ 3 h 05", 385],
    ["val-thorens", "combloux", "≈ 1 h 40", 220],
    ["val-thorens", "chamrousse", "≈ 2 h 20", 365],
    ["val-thorens", "montgenevre", "≈ 2 h 45", 425],
    ["val-thorens", "verbier", "≈ 3 h 15", 415],
    ["val-thorens", "aoste", "≈ 3 h", 395],
    ["val-thorens", "sestriere", "≈ 2 h 45", 430],
    ["val-thorens", "sauze-doulx", "≈ 2 h 35", 395],
    ["la-plagne", "tignes", "≈ 1 h 05", 125],
    ["la-plagne", "val-disere", "≈ 1 h 10", 130],
    ["la-plagne", "les-arcs", "≈ 55 min", 115],
    ["la-plagne", "les-menuires", "≈ 1 h 05", 135],
    ["la-plagne", "la-tania", "≈ 55 min", 115],
    ["la-plagne", "brides-les-bains", "≈ 40 min", 115],
    ["la-plagne", "flaine", "≈ 2 h 30", 305],
    ["la-plagne", "les-gets", "≈ 2 h 25", 305],
    ["la-plagne", "chatel", "≈ 3 h 20", 400],
    ["la-plagne", "abondance", "≈ 3 h 05", 375],
    ["la-plagne", "combloux", "≈ 1 h 40", 210],
    ["la-plagne", "chamrousse", "≈ 2 h 15", 355],
    ["la-plagne", "montgenevre", "≈ 2 h 45", 415],
    ["la-plagne", "verbier", "≈ 3 h 15", 405],
    ["la-plagne", "sestriere", "≈ 2 h 40", 420],
    ["la-plagne", "sauze-doulx", "≈ 2 h 30", 390],
    ["tignes", "les-arcs", "≈ 55 min", 115],
    ["tignes", "les-menuires", "≈ 1 h 35", 185],
    ["tignes", "la-tania", "≈ 1 h 25", 165],
    ["tignes", "brides-les-bains", "≈ 1 h 10", 140],
    ["tignes", "flaine", "≈ 3 h", 360],
    ["tignes", "les-gets", "≈ 2 h 55", 360],
    ["tignes", "combloux", "≈ 2 h 05", 265],
    ["tignes", "chamrousse", "≈ 2 h 45", 410],
    ["val-disere", "les-arcs", "≈ 1 h", 115],
    ["val-disere", "les-menuires", "≈ 1 h 40", 190],
    ["val-disere", "la-tania", "≈ 1 h 30", 165],
    ["val-disere", "brides-les-bains", "≈ 1 h 15", 140],
    ["val-disere", "flaine", "≈ 3 h 05", 365],
    ["val-disere", "les-gets", "≈ 3 h", 365],
    ["val-disere", "combloux", "≈ 2 h 15", 270],
    ["val-disere", "chamrousse", "≈ 2 h 50", 415],
    ["les-deux-alpes", "alpe-dhuez", "≈ 40 min", 115],
    ["les-deux-alpes", "la-tania", "≈ 2 h 40", 420],
    ["les-deux-alpes", "brides-les-bains", "≈ 2 h 30", 390],
    ["les-deux-alpes", "combloux", "≈ 2 h 45", 410],
    ["les-deux-alpes", "chamrousse", "≈ 1 h 10", 135],
    ["les-deux-alpes", "serre-chevalier", "≈ 2 h 20", 160],
    ["les-deux-alpes", "montgenevre", "≈ 1 h 20", 160],
    ["les-deux-alpes", "sestriere", "≈ 1 h 45", 205],
    ["les-deux-alpes", "sauze-doulx", "≈ 1 h 50", 210],
    ["alpe-dhuez", "les-menuires", "≈ 2 h 45", 430],
    ["alpe-dhuez", "la-tania", "≈ 2 h 35", 410],
    ["alpe-dhuez", "brides-les-bains", "≈ 2 h 25", 385],
    ["alpe-dhuez", "combloux", "≈ 2 h 40", 400],
    ["alpe-dhuez", "chamrousse", "≈ 1 h 05", 125],
    ["alpe-dhuez", "serre-chevalier", "≈ 2 h 35", 195],
    ["alpe-dhuez", "montgenevre", "≈ 1 h 35", 200],
    ["alpe-dhuez", "sestriere", "≈ 2 h", 245],
    ["alpe-dhuez", "sauze-doulx", "≈ 2 h 10", 250],
    ["les-arcs", "les-menuires", "≈ 1 h 25", 170],
    ["les-arcs", "la-tania", "≈ 1 h 10", 150],
    ["les-arcs", "brides-les-bains", "≈ 1 h", 125],
    ["les-arcs", "flaine", "≈ 2 h 50", 345],
    ["les-arcs", "les-gets", "≈ 2 h 45", 345],
    ["les-arcs", "abondance", "≈ 3 h 20", 415],
    ["les-arcs", "combloux", "≈ 1 h 55", 250],
    ["les-arcs", "chamrousse", "≈ 2 h 35", 395],
    ["les-arcs", "sauze-doulx", "≈ 2 h 45", 425],
    ["les-menuires", "la-tania", "≈ 50 min", 115],
    ["les-menuires", "brides-les-bains", "≈ 35 min", 115],
    ["les-menuires", "flaine", "≈ 2 h 25", 295],
    ["les-menuires", "les-gets", "≈ 2 h 20", 295],
    ["les-menuires", "chatel", "≈ 3 h 15", 390],
    ["les-menuires", "abondance", "≈ 3 h", 365],
    ["les-menuires", "combloux", "≈ 1 h 35", 200],
    ["les-menuires", "chamrousse", "≈ 2 h 10", 345],
    ["les-menuires", "montgenevre", "≈ 2 h 40", 405],
    ["les-menuires", "verbier", "≈ 3 h 10", 395],
    ["les-menuires", "champery", "≈ 3 h 20", 435],
    ["les-menuires", "aoste", "≈ 2 h 55", 375],
    ["les-menuires", "sestriere", "≈ 2 h 35", 410],
    ["les-menuires", "sauze-doulx", "≈ 2 h 25", 375],
    ["la-tania", "flaine", "≈ 2 h 15", 275],
    ["la-tania", "les-gets", "≈ 2 h 10", 275],
    ["la-tania", "chatel", "≈ 3 h 05", 370],
    ["la-tania", "abondance", "≈ 2 h 50", 345],
    ["la-tania", "combloux", "≈ 1 h 25", 180],
    ["la-tania", "chamrousse", "≈ 2 h", 325],
    ["la-tania", "montgenevre", "≈ 2 h 30", 385],
    ["la-tania", "verbier", "≈ 3 h", 375],
    ["la-tania", "champery", "≈ 3 h 10", 415],
    ["la-tania", "champoussin", "≈ 3 h 35", 425],
    ["la-tania", "aoste", "≈ 2 h 45", 355],
    ["la-tania", "sestriere", "≈ 2 h 30", 390],
    ["la-tania", "sauze-doulx", "≈ 2 h 15", 360],
    ["brides-les-bains", "flaine", "≈ 2 h 05", 250],
    ["brides-les-bains", "les-gets", "≈ 2 h", 250],
    ["brides-les-bains", "chatel", "≈ 2 h 50", 340],
    ["brides-les-bains", "abondance", "≈ 2 h 35", 320],
    ["brides-les-bains", "combloux", "≈ 1 h 10", 155],
    ["brides-les-bains", "chamrousse", "≈ 1 h 50", 295],
    ["brides-les-bains", "serre-chevalier", "≈ 3 h 40", 410],
    ["brides-les-bains", "montgenevre", "≈ 2 h 15", 360],
    ["brides-les-bains", "verbier", "≈ 2 h 45", 345],
    ["brides-les-bains", "crans-montana", "≈ 3 h 10", 425],
    ["brides-les-bains", "champery", "≈ 3 h", 390],
    ["brides-les-bains", "champoussin", "≈ 3 h 20", 395],
    ["brides-les-bains", "aoste", "≈ 2 h 30", 330],
    ["brides-les-bains", "sestriere", "≈ 2 h 15", 365],
    ["brides-les-bains", "sauze-doulx", "≈ 2 h", 330],
    ["flaine", "les-gets", "≈ 55 min", 115],
    ["flaine", "chatel", "≈ 1 h 50", 185],
    ["flaine", "abondance", "≈ 1 h 30", 160],
    ["flaine", "combloux", "≈ 55 min", 115],
    ["flaine", "verbier", "≈ 2 h 15", 265],
    ["flaine", "saas-fee", "≈ 3 h 10", 435],
    ["flaine", "crans-montana", "≈ 2 h 40", 345],
    ["flaine", "champery", "≈ 2 h 15", 225],
    ["flaine", "champoussin", "≈ 2 h 20", 215],
    ["flaine", "cervinia", "≈ 2 h 40", 365],
    ["flaine", "champoluc", "≈ 2 h 45", 385],
    ["flaine", "gressoney", "≈ 3 h 05", 430],
    ["flaine", "la-thuile", "≈ 1 h 45", 205],
    ["flaine", "aoste", "≈ 2 h", 250],
    ["les-gets", "chatel", "≈ 55 min", 115],
    ["les-gets", "abondance", "≈ 40 min", 115],
    ["les-gets", "combloux", "≈ 50 min", 115],
    ["les-gets", "verbier", "≈ 2 h 05", 255],
    ["les-gets", "zermatt", "≈ 2 h 55", 400],
    ["les-gets", "saas-fee", "≈ 2 h 50", 395],
    ["les-gets", "crans-montana", "≈ 2 h 20", 305],
    ["les-gets", "champery", "≈ 1 h 20", 135],
    ["les-gets", "champoussin", "≈ 1 h 25", 130],
    ["les-gets", "cervinia", "≈ 2 h 40", 365],
    ["les-gets", "champoluc", "≈ 2 h 40", 385],
    ["les-gets", "gressoney", "≈ 3 h", 430],
    ["les-gets", "la-thuile", "≈ 1 h 40", 205],
    ["les-gets", "aoste", "≈ 1 h 55", 250],
    ["chatel", "combloux", "≈ 1 h 45", 190],
    ["chatel", "verbier", "≈ 1 h 10", 160],
    ["chatel", "zermatt", "≈ 2 h", 310],
    ["chatel", "saas-fee", "≈ 2 h", 300],
    ["chatel", "crans-montana", "≈ 1 h 25", 210],
    ["chatel", "champery", "≈ 30 min", 115],
    ["chatel", "champoussin", "≈ 35 min", 115],
    ["chatel", "lauterbrunnen", "≈ 2 h 35", 430],
    ["chatel", "cervinia", "≈ 3 h", 380],
    ["chatel", "champoluc", "≈ 3 h", 400],
    ["chatel", "la-thuile", "≈ 2 h 15", 275],
    ["chatel", "aoste", "≈ 2 h 05", 265],
    ["abondance", "combloux", "≈ 1 h 30", 165],
    ["abondance", "verbier", "≈ 1 h 25", 185],
    ["abondance", "zermatt", "≈ 2 h 15", 335],
    ["abondance", "saas-fee", "≈ 2 h 15", 325],
    ["abondance", "crans-montana", "≈ 1 h 40", 235],
    ["abondance", "champery", "≈ 40 min", 115],
    ["abondance", "champoussin", "≈ 50 min", 115],
    ["abondance", "cervinia", "≈ 3 h 10", 400],
    ["abondance", "champoluc", "≈ 3 h 15", 425],
    ["abondance", "la-thuile", "≈ 2 h 20", 275],
    ["abondance", "aoste", "≈ 2 h 20", 290],
    ["combloux", "chamrousse", "≈ 2 h 05", 315],
    ["combloux", "serre-chevalier", "≈ 3 h 55", 425],
    ["combloux", "montgenevre", "≈ 2 h 30", 375],
    ["combloux", "verbier", "≈ 1 h 40", 200],
    ["combloux", "zermatt", "≈ 2 h 40", 375],
    ["combloux", "saas-fee", "≈ 2 h 35", 370],
    ["combloux", "crans-montana", "≈ 2 h 05", 275],
    ["combloux", "champery", "≈ 1 h 50", 240],
    ["combloux", "champoussin", "≈ 2 h 15", 250],
    ["combloux", "cervinia", "≈ 2 h 10", 295],
    ["combloux", "champoluc", "≈ 2 h 10", 320],
    ["combloux", "gressoney", "≈ 2 h 30", 365],
    ["combloux", "la-thuile", "≈ 1 h 10", 140],
    ["combloux", "aoste", "≈ 1 h 25", 180],
    ["combloux", "sestriere", "≈ 2 h 30", 380],
    ["combloux", "sauze-doulx", "≈ 2 h 20", 345],
    ["chamrousse", "serre-chevalier", "≈ 3 h 10", 260],
    ["chamrousse", "montgenevre", "≈ 2 h 10", 265],
    ["chamrousse", "sestriere", "≈ 2 h 35", 305],
    ["chamrousse", "sauze-doulx", "≈ 2 h 30", 405],
    ["serre-chevalier", "montgenevre", "≈ 1 h 30", 115],
    ["serre-chevalier", "sestriere", "≈ 1 h 55", 115],
    ["serre-chevalier", "sauze-doulx", "≈ 2 h", 115],
    ["montgenevre", "champoluc", "≈ 2 h 45", 425],
    ["montgenevre", "gressoney", "≈ 2 h 45", 415],
    ["montgenevre", "sestriere", "≈ 25 min", 115],
    ["montgenevre", "sauze-doulx", "≈ 35 min", 115],
    ["verbier", "zermatt", "≈ 1 h 50", 275],
    ["verbier", "saas-fee", "≈ 1 h 50", 265],
    ["verbier", "crans-montana", "≈ 1 h 15", 175],
    ["verbier", "champery", "≈ 1 h 05", 140],
    ["verbier", "champoussin", "≈ 1 h 25", 150],
    ["verbier", "cervinia", "≈ 2 h 20", 280],
    ["verbier", "champoluc", "≈ 2 h 25", 300],
    ["verbier", "gressoney", "≈ 2 h 40", 345],
    ["verbier", "la-thuile", "≈ 1 h 55", 215],
    ["verbier", "aoste", "≈ 1 h 25", 165],
    ["zermatt", "saas-fee", "≈ 45 min", 115],
    ["zermatt", "crans-montana", "≈ 1 h 15", 155],
    ["zermatt", "champery", "≈ 1 h 55", 290],
    ["zermatt", "champoussin", "≈ 2 h 15", 300],
    ["zermatt", "la-thuile", "≈ 2 h 55", 390],
    ["zermatt", "aoste", "≈ 2 h 45", 380],
    ["saas-fee", "crans-montana", "≈ 1 h 15", 145],
    ["saas-fee", "champery", "≈ 1 h 50", 280],
    ["saas-fee", "champoussin", "≈ 2 h 15", 290],
    ["saas-fee", "la-thuile", "≈ 2 h 55", 385],
    ["saas-fee", "aoste", "≈ 2 h 45", 370],
    ["crans-montana", "champery", "≈ 1 h 20", 185],
    ["crans-montana", "champoussin", "≈ 1 h 40", 190],
    ["crans-montana", "cervinia", "≈ 3 h", 390],
    ["crans-montana", "champoluc", "≈ 3 h 05", 410],
    ["crans-montana", "la-thuile", "≈ 2 h 20", 285],
    ["crans-montana", "aoste", "≈ 2 h 10", 275],
    ["champery", "champoussin", "≈ 35 min", 115],
    ["champery", "grindelwald", "≈ 2 h 35", 435],
    ["champery", "lauterbrunnen", "≈ 2 h 25", 415],
    ["champery", "cervinia", "≈ 2 h 50", 365],
    ["champery", "champoluc", "≈ 2 h 55", 385],
    ["champery", "gressoney", "≈ 3 h 10", 430],
    ["champery", "la-thuile", "≈ 2 h 10", 260],
    ["champery", "aoste", "≈ 1 h 55", 250],
    ["champoussin", "lauterbrunnen", "≈ 2 h 50", 425],
    ["champoussin", "cervinia", "≈ 3 h 10", 370],
    ["champoussin", "champoluc", "≈ 3 h 15", 395],
    ["champoussin", "la-thuile", "≈ 2 h 30", 270],
    ["champoussin", "aoste", "≈ 2 h 20", 255],
    ["grindelwald", "lauterbrunnen", "≈ 20 min", 115],
    ["davos", "st-moritz", "≈ 1 h 10", 150],
    ["davos", "laax", "≈ 1 h 15", 180],
    ["davos", "livigno", "≈ 1 h 10", 135],
    ["davos", "st-anton", "≈ 2 h 05", 290],
    ["davos", "lech", "≈ 2 h 15", 325],
    ["davos", "ischgl", "≈ 2 h 15", 295],
    ["davos", "galtur", "≈ 2 h 25", 315],
    ["davos", "kappl", "≈ 2 h 05", 275],
    ["davos", "serfaus", "≈ 1 h 40", 220],
    ["davos", "solden", "≈ 2 h 35", 360],
    ["davos", "obergurgl", "≈ 2 h 50", 390],
    ["st-moritz", "laax", "≈ 1 h 30", 200],
    ["st-moritz", "bormio", "≈ 1 h 35", 205],
    ["st-moritz", "madonna-di-campiglio", "≈ 3 h 05", 355],
    ["st-moritz", "st-anton", "≈ 2 h 20", 315],
    ["st-moritz", "lech", "≈ 2 h 40", 355],
    ["st-moritz", "ischgl", "≈ 2 h 30", 325],
    ["st-moritz", "galtur", "≈ 2 h 40", 345],
    ["st-moritz", "kappl", "≈ 2 h 20", 305],
    ["st-moritz", "serfaus", "≈ 1 h 50", 250],
    ["st-moritz", "solden", "≈ 2 h 45", 390],
    ["st-moritz", "obergurgl", "≈ 3 h", 420],
    ["laax", "livigno", "≈ 2 h 25", 330],
    ["laax", "st-anton", "≈ 2 h", 315],
    ["laax", "lech", "≈ 2 h", 310],
    ["laax", "ischgl", "≈ 2 h 35", 395],
    ["laax", "galtur", "≈ 2 h 45", 420],
    ["laax", "kappl", "≈ 2 h 25", 375],
    ["laax", "serfaus", "≈ 2 h 40", 415],
    ["cervinia", "champoluc", "≈ 1 h 10", 150],
    ["cervinia", "gressoney", "≈ 1 h 30", 190],
    ["cervinia", "la-thuile", "≈ 1 h 35", 205],
    ["cervinia", "aoste", "≈ 55 min", 120],
    ["cervinia", "sauze-doulx", "≈ 2 h 40", 425],
    ["champoluc", "gressoney", "≈ 1 h 25", 170],
    ["champoluc", "la-thuile", "≈ 1 h 40", 230],
    ["champoluc", "aoste", "≈ 1 h 05", 145],
    ["champoluc", "sestriere", "≈ 2 h 45", 435],
    ["champoluc", "sauze-doulx", "≈ 2 h 30", 400],
    ["gressoney", "la-thuile", "≈ 1 h 55", 270],
    ["gressoney", "aoste", "≈ 1 h 20", 185],
    ["gressoney", "sestriere", "≈ 2 h 45", 420],
    ["gressoney", "sauze-doulx", "≈ 2 h 35", 385],
    ["la-thuile", "aoste", "≈ 50 min", 115],
    ["aoste", "sauze-doulx", "≈ 2 h 30", 415],
    ["sestriere", "sauze-doulx", "≈ 30 min", 115],
    ["livigno", "bormio", "≈ 50 min", 115],
    ["livigno", "st-anton", "≈ 2 h 15", 300],
    ["livigno", "lech", "≈ 2 h 40", 340],
    ["livigno", "ischgl", "≈ 2 h 30", 310],
    ["livigno", "galtur", "≈ 2 h 40", 330],
    ["livigno", "kappl", "≈ 2 h 15", 290],
    ["livigno", "serfaus", "≈ 1 h 50", 235],
    ["livigno", "solden", "≈ 2 h 45", 375],
    ["livigno", "obergurgl", "≈ 3 h", 405],
    ["bormio", "madonna-di-campiglio", "≈ 2 h 15", 255],
    ["madonna-di-campiglio", "cortina", "≈ 3 h 30", 415],
    ["madonna-di-campiglio", "alta-badia", "≈ 2 h 55", 335],
    ["cortina", "alta-badia", "≈ 40 min", 115],
    ["cortina", "kitzbuhel", "≈ 2 h 40", 370],
    ["cortina", "saalbach", "≈ 2 h 55", 410],
    ["cortina", "zell-am-see", "≈ 2 h 40", 370],
    ["cortina", "kaprun", "≈ 2 h 35", 360],
    ["alta-badia", "mayrhofen", "≈ 2 h 50", 425],
    ["alta-badia", "kaprun", "≈ 3 h 05", 430],
    ["st-anton", "lech", "≈ 25 min", 115],
    ["st-anton", "ischgl", "≈ 45 min", 115],
    ["st-anton", "galtur", "≈ 55 min", 115],
    ["st-anton", "kappl", "≈ 35 min", 115],
    ["st-anton", "serfaus", "≈ 50 min", 115],
    ["st-anton", "solden", "≈ 1 h 20", 190],
    ["st-anton", "obergurgl", "≈ 1 h 30", 220],
    ["st-anton", "mayrhofen", "≈ 2 h 10", 360],
    ["st-anton", "hintertux", "≈ 2 h 25", 400],
    ["st-anton", "kitzbuhel", "≈ 2 h 30", 410],
    ["lech", "ischgl", "≈ 1 h 10", 140],
    ["lech", "galtur", "≈ 1 h 20", 160],
    ["lech", "kappl", "≈ 1 h", 120],
    ["lech", "serfaus", "≈ 1 h 15", 155],
    ["lech", "solden", "≈ 1 h 45", 235],
    ["lech", "obergurgl", "≈ 1 h 55", 265],
    ["lech", "mayrhofen", "≈ 2 h 30", 400],
    ["ischgl", "serfaus", "≈ 1 h", 120],
    ["ischgl", "solden", "≈ 1 h 30", 200],
    ["ischgl", "obergurgl", "≈ 1 h 45", 230],
    ["ischgl", "mayrhofen", "≈ 2 h 20", 365],
    ["ischgl", "hintertux", "≈ 2 h 40", 410],
    ["ischgl", "kitzbuhel", "≈ 2 h 40", 420],
    ["galtur", "kappl", "≈ 20 min", 115],
    ["galtur", "serfaus", "≈ 1 h 10", 140],
    ["galtur", "solden", "≈ 1 h 40", 220],
    ["galtur", "obergurgl", "≈ 1 h 55", 250],
    ["galtur", "mayrhofen", "≈ 2 h 30", 390],
    ["galtur", "hintertux", "≈ 2 h 50", 430],
    ["kappl", "serfaus", "≈ 50 min", 115],
    ["kappl", "solden", "≈ 1 h 20", 180],
    ["kappl", "obergurgl", "≈ 1 h 30", 210],
    ["kappl", "mayrhofen", "≈ 2 h 10", 350],
    ["kappl", "hintertux", "≈ 2 h 25", 385],
    ["kappl", "kitzbuhel", "≈ 2 h 30", 400],
    ["serfaus", "solden", "≈ 1 h 20", 185],
    ["serfaus", "obergurgl", "≈ 1 h 35", 215],
    ["serfaus", "mayrhofen", "≈ 2 h 10", 350],
    ["serfaus", "hintertux", "≈ 2 h 30", 390],
    ["serfaus", "kitzbuhel", "≈ 2 h 30", 400],
    ["solden", "mayrhofen", "≈ 2 h 10", 330],
    ["solden", "hintertux", "≈ 2 h 25", 370],
    ["solden", "kitzbuhel", "≈ 2 h 30", 380],
    ["obergurgl", "mayrhofen", "≈ 2 h 20", 360],
    ["obergurgl", "hintertux", "≈ 2 h 40", 400],
    ["obergurgl", "kitzbuhel", "≈ 2 h 45", 415],
    ["mayrhofen", "hintertux", "≈ 25 min", 115],
    ["mayrhofen", "kitzbuhel", "≈ 1 h 25", 185],
    ["mayrhofen", "saalbach", "≈ 2 h", 250],
    ["mayrhofen", "zell-am-see", "≈ 1 h 40", 215],
    ["mayrhofen", "kaprun", "≈ 1 h 35", 205],
    ["mayrhofen", "bad-gastein", "≈ 2 h 20", 305],
    ["hintertux", "kitzbuhel", "≈ 1 h 45", 225],
    ["hintertux", "saalbach", "≈ 2 h 20", 295],
    ["hintertux", "zell-am-see", "≈ 2 h", 255],
    ["hintertux", "kaprun", "≈ 1 h 55", 245],
    ["hintertux", "bad-gastein", "≈ 2 h 40", 345],
    ["kitzbuhel", "saalbach", "≈ 1 h 15", 160],
    ["kitzbuhel", "zell-am-see", "≈ 55 min", 120],
    ["kitzbuhel", "kaprun", "≈ 50 min", 115],
    ["kitzbuhel", "bad-gastein", "≈ 1 h 35", 210],
    ["saalbach", "zell-am-see", "≈ 20 min", 115],
    ["saalbach", "kaprun", "≈ 30 min", 115],
    ["saalbach", "bad-gastein", "≈ 1 h 05", 145],
    ["zell-am-see", "bad-gastein", "≈ 50 min", 115],
    ["kaprun", "bad-gastein", "≈ 50 min", 115]
  ];
  ENTRE_STATIONS.forEach(([x, y, duree, prive]) => {
    TRAJETS.push({ a: "st-" + x, s: y, duree, prive }, { a: "st-" + y, s: x, duree, prive });
  });

  /* Type de départ : "aeroport", "ville" ou "station" (les stations s'écrivent "st-nom") */
  const typeDepart = id => AEROPORTS[id] ? "aeroport" : VILLES[id] ? "ville"
    : (typeof id === "string" && id.startsWith("st-") && STATIONS[id.slice(3)]) ? "station" : null;

  const LANGUES = ["fr", "en", "de", "nl", "it", "es", "ar", "ru"];

  const trajet = (a, s) => TRAJETS.find(t => t.a === a && t.s === s) || null;

  /* Date de demain (AAAA-MM-JJ) à l'heure de Paris */
  function demainParis(maintenant) {
    const d = new Date((maintenant || Date.now()) + 86400000);
    const p = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Paris", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(d);
    const v = k => p.find(x => x.type === k).value;
    return `${v("year")}-${v("month")}-${v("day")}`;
  }

  const entier = (v, min, max, defaut) => {
    const n = parseInt(v, 10);
    return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : defaut;
  };
  const texte = (v, max) => String(v == null ? "" : v).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").trim().slice(0, max);

  /* Remet les données reçues au propre (types, longueurs) */
  function nettoyer(d) {
    d = d || {};
    const ar = d.ar === true || d.ar === "1" || d.ar === 1 || d.ar === "true";
    return {
      langue: LANGUES.includes(d.langue) ? d.langue : "en",
      aeroport: texte(d.aeroport, 40),
      station: texte(d.station, 30),
      dateAller: texte(d.dateAller, 10),
      heureAller: texte(d.heureAller, 5),
      ar,
      dateRetour: ar ? texte(d.dateRetour, 10) : "",
      heureRetour: ar ? texte(d.heureRetour, 5) : "",
      passagers: entier(d.passagers, 1, CONFIG.placesMax, 1),
      valises: entier(d.valises, 0, CONFIG.valisesMax, 0),
      skis: entier(d.skis, 0, CONFIG.skisMax, 0),
      sieges: entier(d.sieges, 0, OPTIONS.siegesMax, 0),
      courses: d.courses === true || d.courses === "1" || d.courses === 1 || d.courses === "true",
      nom: texte(d.nom, 80),
      email: texte(d.email, 120),
      indicatif: texte(d.indicatif, 6),
      telephone: texte(d.telephone, 25),
      vol: texte(d.vol, 12).toUpperCase(),
      volRetour: ar ? texte(d.volRetour, 12).toUpperCase() : "",
      adresse: texte(d.adresse, 300),
      message: texte(d.message, 500)
    };
  }

  /* Vérifie une réservation. etape = 1 (trajet), 3 (voyageur) ou "tout".
     Renvoie un objet { champ: "code d'erreur" } – vide si tout va bien. */
  function valider(r, etape, maintenant) {
    const e = {};
    const date = /^\d{4}-\d{2}-\d{2}$/, heure = /^([01]\d|2[0-3]):[0-5]\d$/;
    if (etape === 1 || etape === "tout") {
      const t = trajet(r.aeroport, r.station);
      if (!typeDepart(r.aeroport)) e.aeroport = "requis";
      if (!t) e.station = "requis";
      else if (t.prive == null) e.station = "devis";
      if (!date.test(r.dateAller)) e.dateAller = "requis";
      else if (r.dateAller < demainParis(maintenant)) e.dateAller = "date";
      if (!heure.test(r.heureAller)) e.heureAller = "requis";
      if (r.ar) {
        if (!date.test(r.dateRetour)) e.dateRetour = "requis";
        else if (date.test(r.dateAller) && r.dateRetour < r.dateAller) e.dateRetour = "retour";
        if (!heure.test(r.heureRetour)) e.heureRetour = "requis";
        else if (!e.dateRetour && r.dateRetour === r.dateAller && heure.test(r.heureAller) && r.heureRetour <= r.heureAller) e.heureRetour = "retour";
      }
      if (r.sieges > r.passagers) e.sieges = "sieges";
    }
    if (etape === 3 || etape === "tout") {
      if (r.nom.length < 2) e.nom = "requis";
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(r.email)) e.email = "email";
      if (!/^\+\d{1,4}$/.test(r.indicatif)) e.indicatif = "requis";
      const chiffres = r.telephone.replace(/[\s.\-()]/g, "");
      if (!/^\d{5,14}$/.test(chiffres)) e.telephone = "tel";
      if (r.adresse.length < 5) e.adresse = "requis";
    }
    return e;
  }

  /* Calcule le prix (en euros entiers). Renvoie null si le trajet n'a pas de prix en ligne. */
  function calculer(r) {
    const t = trajet(r.aeroport, r.station);
    if (!t || t.prive == null) return null;
    const nbTrajets = r.ar ? 2 : 1;
    const base = t.prive * nbTrajets;
    const sieges = Math.min(r.sieges || 0, OPTIONS.siegesMax);
    const montantSieges = sieges * OPTIONS.siegeBebe * nbTrajets;
    const montantCourses = r.courses ? OPTIONS.arretCourses : 0;
    const total = base + montantSieges + montantCourses;
    const acompte = Math.ceil(Math.round(total * CONFIG.acomptePourcent) / 100);
    const passagers = entier(r.passagers, 1, CONFIG.placesMax, 1);
    return {
      unitaire: t.prive, nbTrajets, base,
      sieges, montantSieges, courses: !!r.courses, montantCourses,
      total, passagers,
      parPersonne: Math.round(total / passagers),   // prix par personne, arrondi à l'euro
      acompte,                                      // payé en ligne (SumUp), arrondi à l'euro supérieur
      reste: total - acompte,                       // payé au chauffeur le jour du trajet
      duree: t.duree
    };
  }

  return { CONFIG, OPTIONS, AEROPORTS, VILLES, STATIONS, TRAJETS, ENTRE_STATIONS, LANGUES, typeDepart, trajet, demainParis, nettoyer, valider, calculer };
});

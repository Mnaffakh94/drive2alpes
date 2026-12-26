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
    prixMinimum: 180,        // prix minimum d'un trajet depuis une ville / gare ou entre deux stations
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
     Mise à jour du 26/12/2026 : tous les prix × 1,5625 (Genève → Courchevel = 500 €), minimum 180 €,
     gare de Moûtiers → stations : grille spéciale (Courchevel 240 €).
     arrondi aux 5 €, jamais en dessous de 1,70 €/km (distance routière réelle).
     Minimum depuis une ville / gare ou entre deux stations : 115 €. */
  const TRAJETS = [
    { a: "geneve",   s: "chamonix",       duree: "1 h 30",   prive: 330 },  // 90 km · avant 165 € → ×1,15/0,9
    { a: "geneve",   s: "megeve",         duree: "1 h 15",   prive: 315 },  // 78 km · avant 158 € → ×1,15/0,9
    { a: "geneve",   s: "avoriaz",        duree: "1 h 30",   prive: 335 },  // 89 km · avant 167 € → ×1,15/0,9
    { a: "geneve",   s: "morzine",        duree: "1 h 30",   prive: 375 },  // 76 km · avant 186 € → ×1,15/0,9
    { a: "geneve",   s: "courchevel",     duree: "2 h 10",   prive: 500 },  // 148 km · avant 252 € → ×1,15/0,9
    { a: "geneve",   s: "meribel",        duree: "≈ 2 h 15", prive: 475 },  // 141 km · avant 239 € → ×1,15/0,9
    { a: "geneve",   s: "la-plagne",      duree: "2 h 20",   prive: 530 },  // 157 km · avant 267 € → ×1,15/0,9
    { a: "geneve",   s: "tignes",         duree: "2 h 40",   prive: 615 },  // 181 km · avant 309 € → ×1,15/0,9
    { a: "geneve",   s: "val-disere",     duree: "≈ 2 h 50", prive: 615 },  // 183 km · avant 311 € → ×1,15/0,9
    { a: "geneve",   s: "val-thorens",    duree: "2 h 30",   prive: 545 },  // 160 km · avant 273 € → ×1,15/0,9
    { a: "geneve",   s: "les-deux-alpes", duree: "3 h",      prive: 740 },  // 219 km · avant 373 € → ×1,15/0,9
    { a: "chambery", s: "chamonix",       duree: "≈ 1 h 45", prive: 555 },  // 139 km · avant 278 € → ×1,15/0,9
    { a: "chambery", s: "megeve",         duree: "≈ 1 h 25", prive: 375 },  // 93 km · avant 186 € → ×1,15/0,9
    { a: "chambery", s: "la-clusaz",      duree: "≈ 1 h 20", prive: 330 },  // 82 km · avant 164 € → ×1,15/0,9
    { a: "chambery", s: "val-thorens",    duree: "≈ 1 h 50", prive: 485 },  // 121 km · avant 242 € → ×1,15/0,9
    { a: "grenoble", s: "chamonix",       duree: "≈ 2 h 30", prive: 960 },  // 219 km · avant 482 € → ×1,15/0,9
    { a: "grenoble", s: "tignes",         duree: "≈ 2 h 50", prive: 915 },  // 209 km · avant 458 € → ×1,15/0,9
    { a: "grenoble", s: "val-thorens",    duree: "≈ 2 h 25", prive: 820 },  // 187 km · avant 411 € → ×1,15/0,9
    { a: "lyon",     s: "alpe-dhuez",     duree: "≈ 2 h 15", prive: 600 },  // 154 km · avant 300 € → ×1,15/0,9
    { a: "lyon",     s: "les-deux-alpes", duree: "≈ 2 h 15", prive: 790 },  // 158 km · avant 397 € → ×1,15/0,9
    { a: "lyon",     s: "val-thorens",    duree: "≈ 2 h 30", prive: 680 },  // 199 km · avant 339 € → ×1,15/0,9
    /* geneve */
    { a: "geneve",   s: "verbier",               duree: "≈ 2 h 10",  prive: 555 },  // 162 km · avant 276 € → ×1,15/0,9
    { a: "geneve",   s: "zermatt",               duree: "≈ 3 h",     prive: 1040 },  // 231 km · avant 522 € → ×1,15/0,9
    { a: "geneve",   s: "grindelwald",           duree: "≈ 3 h 05",  prive: 1000 },  // 233 km · avant 500 € → ×1,15/0,9
    /* chambery */
    { a: "chambery", s: "courchevel",            duree: "≈ 1 h 35",  prive: 440 },  // 109 km · avant 218 € → ×1,15/0,9
    { a: "chambery", s: "flaine",                duree: "≈ 1 h 50",  prive: 510 },  // 128 km · avant 256 € → ×1,15/0,9
    { a: "chambery", s: "la-plagne",             duree: "≈ 1 h 45",  prive: 470 },  // 118 km · avant 236 € → ×1,15/0,9
    { a: "chambery", s: "les-arcs",              duree: "≈ 2 h",     prive: 540 },  // 135 km · avant 270 € → ×1,15/0,9
    { a: "chambery", s: "les-gets",              duree: "≈ 1 h 40",  prive: 470 },  // 118 km · avant 236 € → ×1,15/0,9
    { a: "chambery", s: "meribel",               duree: "≈ 1 h 25",  prive: 405 },  // 102 km · avant 204 € → ×1,15/0,9
    { a: "chambery", s: "morzine",               duree: "≈ 1 h 50",  prive: 500 },  // 125 km · avant 250 € → ×1,15/0,9
    { a: "chambery", s: "tignes",                duree: "≈ 2 h 10",  prive: 570 },  // 142 km · avant 284 € → ×1,15/0,9
    { a: "chambery", s: "les-menuires",          duree: "≈ 1 h 35",  prive: 445 },  // 112 km · avant 224 € → ×1,15/0,9
    /* grenoble */
    { a: "grenoble", s: "alpe-dhuez",            duree: "≈ 1 h 40",  prive: 470 },  // 107 km · avant 233 € → ×1,15/0,9
    { a: "grenoble", s: "chamrousse",            duree: "≈ 1 h 15",  prive: 350 },  // 80 km · avant 176 € → ×1,15/0,9
    { a: "grenoble", s: "courchevel",            duree: "≈ 2 h 15",  prive: 765 },  // 175 km · avant 385 € → ×1,15/0,9
    { a: "grenoble", s: "la-plagne",             duree: "≈ 2 h 20",  prive: 815 },  // 184 km · avant 405 € → ×1,15/0,9
    { a: "grenoble", s: "les-arcs",              duree: "≈ 2 h 40",  prive: 885 },  // 201 km · avant 442 € → ×1,15/0,9
    { a: "grenoble", s: "les-deux-alpes",        duree: "≈ 1 h 40",  prive: 485 },  // 110 km · avant 242 € → ×1,15/0,9
    { a: "grenoble", s: "meribel",               duree: "≈ 2 h 05",  prive: 740 },  // 168 km · avant 370 € → ×1,15/0,9
    { a: "grenoble", s: "val-disere",            duree: "≈ 2 h 55",  prive: 920 },  // 210 km · avant 462 € → ×1,15/0,9
    /* lyon */
    { a: "lyon",     s: "courchevel",            duree: "≈ 2 h 20",  prive: 635 },  // 187 km · avant 318 € → ×1,15/0,9
    { a: "lyon",     s: "la-plagne",             duree: "≈ 2 h 25",  prive: 665 },  // 196 km · avant 333 € → ×1,15/0,9
    { a: "lyon",     s: "meribel",               duree: "≈ 2 h 10",  prive: 610 },  // 180 km · avant 306 € → ×1,15/0,9
    { a: "lyon",     s: "morzine",               duree: "≈ 2 h 30",  prive: 690 },  // 202 km · avant 343 € → ×1,15/0,9
    { a: "lyon",     s: "avoriaz",               duree: "≈ 2 h 50",  prive: 725 },  // 215 km · avant 365 € → ×1,15/0,9
    { a: "lyon",     s: "les-menuires",          duree: "≈ 2 h 20",  prive: 650 },  // 190 km · avant 324 € → ×1,15/0,9
    { a: "lyon",     s: "chamonix",              duree: "≈ 2 h 25",  prive: 735 },  // 216 km · avant 368 € → ×1,15/0,9
    { a: "lyon",     s: "val-disere",            duree: "≈ 3 h",     prive: 760 },  // 222 km · avant 378 € → ×1,15/0,9
    /* zurich */
    { a: "zurich",   s: "champoussin",           duree: "≈ 3 h 20",  prive: 850 },  // 250 km · avant 426 € → ×1,15/0,9
    { a: "zurich",   s: "saas-fee",              duree: "≈ 3 h 25",  prive: 850 },  // 250 km · avant 425 € → ×1,15/0,9
    { a: "zurich",   s: "champery",              duree: "≈ 2 h 55",  prive: 835 },  // 246 km · avant 419 € → ×1,15/0,9
    { a: "zurich",   s: "crans-montana",         duree: "≈ 3 h 40",  prive: 1030 },  // 305 km · avant 518 € → ×1,15/0,9
    { a: "zurich",   s: "davos",                 duree: "≈ 2 h 10",  prive: 540 },  // 159 km · avant 271 € → ×1,15/0,9
    { a: "zurich",   s: "grindelwald",           duree: "≈ 2 h 15",  prive: 515 },  // 151 km · avant 257 € → ×1,15/0,9
    { a: "zurich",   s: "ischgl",                duree: "≈ 3 h 05",  prive: 865 },  // 235 km · avant 436 € → ×1,15/0,9
    { a: "zurich",   s: "lech",                  duree: "≈ 2 h 25",  prive: 690 },  // 195 km · avant 345 € → ×1,15/0,9
    { a: "zurich",   s: "solden",                duree: "≈ 3 h 35",  prive: 945 },  // 279 km · avant 475 € → ×1,15/0,9
    { a: "zurich",   s: "st-anton",              duree: "≈ 2 h 25",  prive: 690 },  // 197 km · avant 345 € → ×1,15/0,9
    { a: "zurich",   s: "st-moritz",             duree: "≈ 2 h 55",  prive: 725 },  // 214 km · avant 365 € → ×1,15/0,9
    { a: "zurich",   s: "verbier",               duree: "≈ 3 h 25",  prive: 955 },  // 281 km · avant 479 € → ×1,15/0,9
    /* malpensa */
    { a: "malpensa", s: "aoste",                 duree: "≈ 2 h 10",  prive: 610 },  // 179 km · avant 304 € → ×1,15/0,9
    { a: "malpensa", s: "bormio",                duree: "≈ 3 h 25",  prive: 850 },  // 216 km · avant 428 € → ×1,15/0,9
    { a: "malpensa", s: "cervinia",              duree: "≈ 2 h 20",  prive: 710 },  // 181 km · avant 356 € → ×1,15/0,9
    { a: "malpensa", s: "champoluc",             duree: "≈ 2 h 10",  prive: 665 },  // 169 km · avant 333 € → ×1,15/0,9
    { a: "malpensa", s: "cortina",               duree: "≈ 5 h",     prive: 1540 },  // 452 km · avant 769 € → ×1,15/0,9
    { a: "malpensa", s: "gressoney",             duree: "≈ 2 h 15",  prive: 760 },  // 164 km · avant 378 € → ×1,15/0,9
    { a: "malpensa", s: "la-thuile",             duree: "≈ 2 h 45",  prive: 740 },  // 218 km · avant 371 € → ×1,15/0,9
    { a: "malpensa", s: "livigno",               duree: "≈ 4 h 10",  prive: 890 },  // 254 km · avant 446 € → ×1,15/0,9
    { a: "malpensa", s: "madonna-di-campiglio",  duree: "≈ 3 h 35",  prive: 885 },  // 261 km · avant 444 € → ×1,15/0,9
    { a: "malpensa", s: "sauze-doulx",           duree: "≈ 2 h 35",  prive: 725 },  // 214 km · avant 364 € → ×1,15/0,9
    /* linate */
    { a: "linate",   s: "brides-les-bains",      duree: "≈ 4 h 25",  prive: 1240 },  // 366 km · avant 622 € → ×1,15/0,9
    { a: "linate",   s: "chamonix",              duree: "≈ 3 h 15",  prive: 845 },  // 248 km · avant 421 € → ×1,15/0,9
    { a: "linate",   s: "la-plagne",             duree: "≈ 5 h 20",  prive: 1275 },  // 375 km · avant 638 € → ×1,15/0,9
    { a: "linate",   s: "meribel",               duree: "≈ 4 h 35",  prive: 1280 },  // 376 km · avant 640 € → ×1,15/0,9
    { a: "linate",   s: "zermatt",               duree: "≈ 3 h 30",  prive: 795 },  // 235 km · avant 399 € → ×1,15/0,9
    /* bergamo */
    { a: "bergamo",  s: "chamrousse",            duree: "≈ 5 h 20",  prive: 1500 },  // 442 km · avant 751 € → ×1,15/0,9
    { a: "bergamo",  s: "abondance",             duree: "≈ 5 h 05",  prive: 1220 },  // 358 km · avant 609 € → ×1,15/0,9
    { a: "bergamo",  s: "la-plagne",             duree: "≈ 5 h 45",  prive: 1405 },  // 414 km · avant 704 € → ×1,15/0,9
    { a: "bergamo",  s: "chatel",                duree: "≈ 4 h 50",  prive: 1180 },  // 347 km · avant 590 € → ×1,15/0,9
    { a: "bergamo",  s: "combloux",              duree: "≈ 4 h",     prive: 1065 },  // 312 km · avant 531 € → ×1,15/0,9
    { a: "bergamo",  s: "flaine",                duree: "≈ 4 h 35",  prive: 1165 },  // 343 km · avant 584 € → ×1,15/0,9
    { a: "bergamo",  s: "grindelwald",           duree: "≈ 5 h 10",  prive: 1165 },  // 343 km · avant 584 € → ×1,15/0,9
    { a: "bergamo",  s: "la-tania",              duree: "≈ 5 h",     prive: 1415 },  // 417 km · avant 709 € → ×1,15/0,9
    { a: "bergamo",  s: "chamonix",              duree: "≈ 3 h 35",  prive: 970 },  // 286 km · avant 487 € → ×1,15/0,9
    { a: "bergamo",  s: "les-arcs",              duree: "≈ 6 h",     prive: 1470 },  // 431 km · avant 734 € → ×1,15/0,9
    { a: "bergamo",  s: "les-gets",              duree: "≈ 4 h 30",  prive: 1165 },  // 344 km · avant 585 € → ×1,15/0,9
    { a: "bergamo",  s: "megeve",                duree: "≈ 4 h 05",  prive: 1070 },  // 316 km · avant 537 € → ×1,15/0,9
    { a: "bergamo",  s: "meribel",               duree: "≈ 4 h 55",  prive: 1405 },  // 415 km · avant 706 € → ×1,15/0,9
    { a: "bergamo",  s: "morzine",               duree: "≈ 4 h 35",  prive: 1190 },  // 350 km · avant 596 € → ×1,15/0,9
    { a: "bergamo",  s: "lauterbrunnen",         duree: "≈ 5 h",  prive: 1140 },  // 336 km · avant 571 € → ×1,15/0,9
    { a: "bergamo",  s: "zermatt",               duree: "≈ 3 h 50",  prive: 930 },  // 273 km · avant 465 € → ×1,15/0,9
    /* turin */
    { a: "turin",    s: "cervinia",              duree: "≈ 1 h 40",  prive: 595 },  // 121 km · avant 297 € → ×1,15/0,9
    { a: "turin",    s: "montgenevre",           duree: "≈ 1 h 40",  prive: 705 },  // 105 km · avant 351 € → ×1,15/0,9
    { a: "turin",    s: "serre-chevalier",       duree: "≈ 3 h 05",  prive: 670 },  // 128 km · avant 338 € → ×1,15/0,9
    { a: "turin",    s: "sestriere",             duree: "≈ 1 h 40",  prive: 545 },  // 107 km · avant 272 € → ×1,15/0,9
    { a: "turin",    s: "val-thorens",           duree: "≈ 3 h 25",  prive: 885 },  // 260 km · avant 442 € → ×1,15/0,9
    /* munich */
    { a: "munich",   s: "alta-badia",            duree: "≈ 4 h 10",  prive: 1125 },  // 331 km · avant 563 € → ×1,15/0,9
    { a: "munich",   s: "bad-gastein",           duree: "≈ 2 h 55",  prive: 905 },  // 265 km · avant 452 € → ×1,15/0,9
    { a: "munich",   s: "kappl",                 duree: "≈ 3 h 05",  prive: 975 },  // 228 km · avant 491 € → ×1,15/0,9
    { a: "munich",   s: "lech",                  duree: "≈ 3 h 10",  prive: 830 },  // 244 km · avant 416 € → ×1,15/0,9
    { a: "munich",   s: "cortina",               duree: "≈ 4 h 35",  prive: 1225 },  // 360 km · avant 613 € → ×1,15/0,9
    { a: "munich",   s: "hintertux",             duree: "≈ 2 h 35",  prive: 735 },  // 216 km · avant 367 € → ×1,15/0,9
    { a: "munich",   s: "ischgl",                duree: "≈ 3 h 20",  prive: 975 },  // 238 km · avant 491 € → ×1,15/0,9
    { a: "munich",   s: "kitzbuhel",             duree: "≈ 2 h",     prive: 570 },  // 166 km · avant 286 € → ×1,15/0,9
    { a: "munich",   s: "mayrhofen",             duree: "≈ 2 h 20",  prive: 670 },  // 197 km · avant 336 € → ×1,15/0,9
    { a: "munich",   s: "saalbach",              duree: "≈ 2 h 50",  prive: 780 },  // 230 km · avant 392 € → ×1,15/0,9
    { a: "munich",   s: "st-anton",              duree: "≈ 3 h 05",  prive: 790 },  // 233 km · avant 397 € → ×1,15/0,9
    /* innsbruck */
    { a: "innsbruck", s: "bad-gastein",           duree: "≈ 3 h",     prive: 665 },  // 196 km · avant 334 € → ×1,15/0,9
    { a: "innsbruck", s: "galtur",                duree: "≈ 1 h 30",  prive: 510 },  // 106 km · avant 253 € → ×1,15/0,9
    { a: "innsbruck", s: "laax",                  duree: "≈ 3 h",     prive: 790 },  // 232 km · avant 395 € → ×1,15/0,9
    { a: "innsbruck", s: "ischgl",                duree: "≈ 1 h 20",  prive: 510 },  // 97 km · avant 253 € → ×1,15/0,9
    { a: "innsbruck", s: "kitzbuhel",             duree: "≈ 1 h 30",  prive: 335 },  // 100 km · avant 170 € → ×1,15/0,9
    { a: "innsbruck", s: "lech",                  duree: "≈ 1 h 30",  prive: 390 },  // 112 km · avant 195 € → ×1,15/0,9
    { a: "innsbruck", s: "mayrhofen",             duree: "≈ 1 h 05",  prive: 260 },  // 76 km · avant 130 € → ×1,15/0,9
    { a: "innsbruck", s: "solden",                duree: "≈ 1 h 05",  prive: 515 },  // 80 km · avant 259 € → ×1,15/0,9
    { a: "innsbruck", s: "st-anton",              duree: "≈ 1 h 05",  prive: 390 },  // 92 km · avant 195 € → ×1,15/0,9
    { a: "innsbruck", s: "serfaus",               duree: "≈ 1 h 10",  prive: 305 },  // 89 km · avant 151 € → ×1,15/0,9
    /* salzburg */
    { a: "salzburg", s: "bad-gastein",           duree: "≈ 1 h 20",  prive: 330 },  // 97 km · avant 165 € → ×1,15/0,9
    { a: "salzburg", s: "ischgl",                duree: "≈ 3 h 25",  prive: 955 },  // 280 km · avant 476 € → ×1,15/0,9
    { a: "salzburg", s: "kitzbuhel",             duree: "≈ 1 h 20",  prive: 260 },  // 75 km · avant 129 € → ×1,15/0,9
    { a: "salzburg", s: "lech",                  duree: "≈ 3 h 35",  prive: 1000 },  // 295 km · avant 502 € → ×1,15/0,9
    { a: "salzburg", s: "mayrhofen",             duree: "≈ 2 h 05",  prive: 585 },  // 173 km · avant 294 € → ×1,15/0,9
    { a: "salzburg", s: "saalbach",              duree: "≈ 1 h 30",  prive: 295 },  // 87 km · avant 149 € → ×1,15/0,9
    { a: "salzburg", s: "solden",                duree: "≈ 3 h 10",  prive: 890 },  // 263 km · avant 448 € → ×1,15/0,9
    { a: "salzburg", s: "st-anton",              duree: "≈ 3 h 10",  prive: 940 },  // 276 km · avant 469 € → ×1,15/0,9
    { a: "salzburg", s: "zell-am-see",           duree: "≈ 1 h 15",  prive: 460 },  // 78 km · avant 230 € → ×1,15/0,9
    { a: "salzburg", s: "obergurgl",             duree: "≈ 3 h 25",  prive: 945 },  // 277 km · avant 472 € → ×1,15/0,9
    { a: "salzburg", s: "kaprun",                duree: "≈ 1 h 25",  prive: 345 },  // 102 km · avant 173 € → ×1,15/0,9
    /* depuis les villes (hôtel, gare, adresse) */
    /* gare de Moûtiers-Salins-Brides-les-Bains (TGV / Eurostar) */
    { a: "v-moutiers",   s: "courchevel",            duree: "≈ 30 min",  prive: 240 },  // 25 km · gare de Moûtiers (minimum 115 €)
    { a: "v-moutiers",   s: "meribel",               duree: "≈ 20 min",  prive: 220 },  // 17 km · gare de Moûtiers (minimum 115 €)
    { a: "v-moutiers",   s: "val-thorens",           duree: "≈ 40 min",  prive: 260 },  // 38 km · gare de Moûtiers (minimum 115 €)
    { a: "v-moutiers",   s: "les-menuires",          duree: "≈ 30 min",  prive: 240 },  // 29 km · gare de Moûtiers (minimum 115 €)
    { a: "v-moutiers",   s: "la-tania",              duree: "≈ 20 min",  prive: 220 },  // 19 km · gare de Moûtiers (minimum 115 €)
    { a: "v-moutiers",   s: "brides-les-bains",      duree: "≈ 10 min",  prive: 180 },  // 7 km · gare de Moûtiers (minimum 115 €)
    { a: "v-moutiers",   s: "la-plagne",             duree: "≈ 35 min",  prive: 250 },  // 32 km · gare de Moûtiers (minimum 115 €)
    { a: "v-moutiers",   s: "les-arcs",              duree: "≈ 50 min",  prive: 300 },  // 49 km · gare de Moûtiers (minimum 115 €)
    { a: "v-moutiers",   s: "tignes",                duree: "≈ 1 h 05",  prive: 330 },  // 57 km · gare de Moûtiers (minimum 115 €)
    { a: "v-moutiers",   s: "val-disere",            duree: "≈ 1 h 10",  prive: 340 },  // 58 km · gare de Moûtiers (minimum 115 €)
    /* autres villes */
    { a: "v-geneve",     s: "chamonix",              duree: "≈ 1 h 05",  prive: 330 },  // 82 km · avant 165 € → ×1,15/0,9
    { a: "v-geneve",     s: "megeve",                duree: "≈ 1 h",     prive: 315 },  // 70 km · avant 158 € → ×1,15/0,9
    { a: "v-geneve",     s: "avoriaz",               duree: "≈ 1 h 30",  prive: 335 },  // 81 km · avant 167 € → ×1,15/0,9
    { a: "v-geneve",     s: "morzine",               duree: "≈ 1 h 10",  prive: 375 },  // 68 km · avant 186 € → ×1,15/0,9
    { a: "v-geneve",     s: "la-clusaz",             duree: "≈ 50 min",  prive: 180 },  // 50 km · avant 90 € → ×1,15/0,9
    { a: "v-geneve",     s: "courchevel",            duree: "≈ 2 h 20",  prive: 500 },  // 141 km · avant 252 € → ×1,15/0,9
    { a: "v-geneve",     s: "meribel",               duree: "≈ 2 h 10",  prive: 475 },  // 134 km · avant 239 € → ×1,15/0,9
    { a: "v-geneve",     s: "val-thorens",           duree: "≈ 2 h 30",  prive: 545 },  // 153 km · avant 273 € → ×1,15/0,9
    { a: "v-geneve",     s: "la-plagne",             duree: "≈ 2 h 25",  prive: 530 },  // 150 km · avant 267 € → ×1,15/0,9
    { a: "v-geneve",     s: "tignes",                duree: "≈ 2 h 55",  prive: 615 },  // 174 km · avant 309 € → ×1,15/0,9
    { a: "v-geneve",     s: "val-disere",            duree: "≈ 3 h",     prive: 615 },  // 176 km · avant 311 € → ×1,15/0,9
    { a: "v-geneve",     s: "les-deux-alpes",        duree: "≈ 2 h 50",  prive: 740 },  // 212 km · avant 373 € → ×1,15/0,9
    { a: "v-geneve",     s: "alpe-dhuez",            duree: "≈ 2 h 45",  prive: 710 },  // 208 km · avant 355 € → ×1,15/0,9
    { a: "v-geneve",     s: "les-arcs",              duree: "≈ 2 h 45",  prive: 570 },  // 167 km · avant 284 € → ×1,15/0,9
    { a: "v-geneve",     s: "les-menuires",          duree: "≈ 2 h 20",  prive: 490 },  // 144 km · avant 246 € → ×1,15/0,9
    { a: "v-geneve",     s: "la-tania",              duree: "≈ 2 h 10",  prive: 460 },  // 135 km · avant 230 € → ×1,15/0,9
    { a: "v-geneve",     s: "brides-les-bains",      duree: "≈ 2 h",     prive: 420 },  // 123 km · avant 210 € → ×1,15/0,9
    { a: "v-geneve",     s: "flaine",                duree: "≈ 1 h 10",  prive: 240 },  // 71 km · avant 121 € → ×1,15/0,9
    { a: "v-geneve",     s: "les-gets",              duree: "≈ 1 h",     prive: 210 },  // 61 km · avant 104 € → ×1,15/0,9
    { a: "v-geneve",     s: "chatel",                duree: "≈ 1 h 25",  prive: 250 },  // 73 km · avant 124 € → ×1,15/0,9
    { a: "v-geneve",     s: "abondance",             duree: "≈ 1 h 10",  prive: 210 },  // 61 km · avant 104 € → ×1,15/0,9
    { a: "v-geneve",     s: "combloux",              duree: "≈ 55 min",  prive: 220 },  // 65 km · avant 110 € → ×1,15/0,9
    { a: "v-geneve",     s: "chamrousse",            duree: "≈ 2 h 10",  prive: 570 },  // 168 km · avant 285 € → ×1,15/0,9
    { a: "v-geneve",     s: "serre-chevalier",       duree: "≈ 4 h 25",  prive: 865 },  // 256 km · avant 435 € → ×1,15/0,9
    { a: "v-geneve",     s: "montgenevre",           duree: "≈ 3 h",     prive: 790 },  // 232 km · avant 395 € → ×1,15/0,9
    { a: "v-geneve",     s: "verbier",               duree: "≈ 2 h",     prive: 555 },  // 162 km · avant 276 € → ×1,15/0,9
    { a: "v-geneve",     s: "zermatt",               duree: "≈ 2 h 50",  prive: 1040 },  // 231 km · avant 522 € → ×1,15/0,9
    { a: "v-geneve",     s: "saas-fee",              duree: "≈ 2 h 50",  prive: 775 },  // 227 km · avant 387 € → ×1,15/0,9
    { a: "v-geneve",     s: "crans-montana",         duree: "≈ 2 h 15",  prive: 635 },  // 186 km · avant 316 € → ×1,15/0,9
    { a: "v-geneve",     s: "champery",              duree: "≈ 1 h 35",  prive: 430 },  // 127 km · avant 217 € → ×1,15/0,9
    { a: "v-geneve",     s: "champoussin",           duree: "≈ 1 h 55",  prive: 295 },  // 88 km · avant 150 € → ×1,15/0,9
    { a: "v-geneve",     s: "grindelwald",           duree: "≈ 2 h 55",  prive: 1000 },  // 233 km · avant 500 € → ×1,15/0,9
    { a: "v-geneve",     s: "lauterbrunnen",         duree: "≈ 2 h 45",  prive: 765 },  // 226 km · avant 384 € → ×1,15/0,9
    { a: "v-geneve",     s: "cervinia",              duree: "≈ 2 h 40",  prive: 640 },  // 188 km · avant 319 € → ×1,15/0,9
    { a: "v-geneve",     s: "champoluc",             duree: "≈ 2 h 45",  prive: 670 },  // 198 km · avant 337 € → ×1,15/0,9
    { a: "v-geneve",     s: "gressoney",             duree: "≈ 3 h 05",  prive: 740 },  // 218 km · avant 371 € → ×1,15/0,9
    { a: "v-geneve",     s: "la-thuile",             duree: "≈ 1 h 45",  prive: 390 },  // 114 km · avant 195 € → ×1,15/0,9
    { a: "v-geneve",     s: "aoste",                 duree: "≈ 2 h",     prive: 460 },  // 135 km · avant 229 € → ×1,15/0,9
    { a: "v-geneve",     s: "sestriere",             duree: "≈ 2 h 55",  prive: 795 },  // 235 km · avant 399 € → ×1,15/0,9
    { a: "v-geneve",     s: "sauze-doulx",           duree: "≈ 2 h 45",  prive: 750 },  // 220 km · avant 374 € → ×1,15/0,9
    { a: "v-lausanne",   s: "chamonix",              duree: "≈ 1 h 40",  prive: 400 },  // 116 km · avant 198 € → ×1,15/0,9
    { a: "v-lausanne",   s: "megeve",                duree: "≈ 1 h 45",  prive: 455 },  // 132 km · avant 225 € → ×1,15/0,9
    { a: "v-lausanne",   s: "avoriaz",               duree: "≈ 2 h 10",  prive: 405 },  // 119 km · avant 202 € → ×1,15/0,9
    { a: "v-lausanne",   s: "morzine",               duree: "≈ 1 h 50",  prive: 365 },  // 107 km · avant 182 € → ×1,15/0,9
    { a: "v-lausanne",   s: "la-clusaz",             duree: "≈ 1 h 35",  prive: 385 },  // 112 km · avant 191 € → ×1,15/0,9
    { a: "v-lausanne",   s: "courchevel",            duree: "≈ 3 h",     prive: 690 },  // 203 km · avant 345 € → ×1,15/0,9
    { a: "v-lausanne",   s: "meribel",               duree: "≈ 2 h 50",  prive: 665 },  // 196 km · avant 333 € → ×1,15/0,9
    { a: "v-lausanne",   s: "val-thorens",           duree: "≈ 3 h 10",  prive: 735 },  // 215 km · avant 366 € → ×1,15/0,9
    { a: "v-lausanne",   s: "la-plagne",             duree: "≈ 3 h 05",  prive: 720 },  // 212 km · avant 360 € → ×1,15/0,9
    { a: "v-lausanne",   s: "tignes",                duree: "≈ 3 h 35",  prive: 805 },  // 236 km · avant 402 € → ×1,15/0,9
    { a: "v-lausanne",   s: "val-disere",            duree: "≈ 3 h 40",  prive: 815 },  // 238 km · avant 405 € → ×1,15/0,9
    { a: "v-lausanne",   s: "les-deux-alpes",        duree: "≈ 3 h 30",  prive: 930 },  // 274 km · avant 466 € → ×1,15/0,9
    { a: "v-lausanne",   s: "alpe-dhuez",            duree: "≈ 3 h 25",  prive: 920 },  // 270 km · avant 460 € → ×1,15/0,9
    { a: "v-lausanne",   s: "les-arcs",              duree: "≈ 3 h 25",  prive: 775 },  // 229 km · avant 389 € → ×1,15/0,9
    { a: "v-lausanne",   s: "les-menuires",          duree: "≈ 3 h",     prive: 705 },  // 206 km · avant 351 € → ×1,15/0,9
    { a: "v-lausanne",   s: "la-tania",              duree: "≈ 2 h 50",  prive: 670 },  // 197 km · avant 336 € → ×1,15/0,9
    { a: "v-lausanne",   s: "brides-les-bains",      duree: "≈ 2 h 40",  prive: 625 },  // 185 km · avant 315 € → ×1,15/0,9
    { a: "v-lausanne",   s: "flaine",                duree: "≈ 1 h 55",  prive: 455 },  // 133 km · avant 227 € → ×1,15/0,9
    { a: "v-lausanne",   s: "les-gets",              duree: "≈ 1 h 45",  prive: 415 },  // 123 km · avant 209 € → ×1,15/0,9
    { a: "v-lausanne",   s: "chatel",                duree: "≈ 1 h 05",  prive: 240 },  // 71 km · avant 122 € → ×1,15/0,9
    { a: "v-lausanne",   s: "abondance",             duree: "≈ 1 h 20",  prive: 280 },  // 82 km · avant 141 € → ×1,15/0,9
    { a: "v-lausanne",   s: "combloux",              duree: "≈ 1 h 40",  prive: 430 },  // 126 km · avant 216 € → ×1,15/0,9
    { a: "v-lausanne",   s: "chamrousse",            duree: "≈ 2 h 50",  prive: 780 },  // 229 km · avant 390 € → ×1,15/0,9
    { a: "v-lausanne",   s: "montgenevre",           duree: "≈ 3 h 40",  prive: 1000 },  // 294 km · avant 501 € → ×1,15/0,9
    { a: "v-lausanne",   s: "verbier",               duree: "≈ 1 h 20",  prive: 335 },  // 100 km · avant 170 € → ×1,15/0,9
    { a: "v-lausanne",   s: "zermatt",               duree: "≈ 2 h 10",  prive: 570 },  // 168 km · avant 287 € → ×1,15/0,9
    { a: "v-lausanne",   s: "saas-fee",              duree: "≈ 2 h 10",  prive: 565 },  // 165 km · avant 280 € → ×1,15/0,9
    { a: "v-lausanne",   s: "crans-montana",         duree: "≈ 1 h 35",  prive: 420 },  // 123 km · avant 210 € → ×1,15/0,9
    { a: "v-lausanne",   s: "champery",              duree: "≈ 55 min",  prive: 220 },  // 64 km · avant 110 € → ×1,15/0,9
    { a: "v-lausanne",   s: "champoussin",           duree: "≈ 1 h 15",  prive: 235 },  // 69 km · avant 117 € → ×1,15/0,9
    { a: "v-lausanne",   s: "grindelwald",           duree: "≈ 2 h 20",  prive: 615 },  // 182 km · avant 309 € → ×1,15/0,9
    { a: "v-lausanne",   s: "lauterbrunnen",         duree: "≈ 2 h 10",  prive: 595 },  // 174 km · avant 296 € → ×1,15/0,9
    { a: "v-lausanne",   s: "cervinia",              duree: "≈ 3 h 10",  prive: 680 },  // 200 km · avant 340 € → ×1,15/0,9
    { a: "v-lausanne",   s: "champoluc",             duree: "≈ 3 h 10",  prive: 710 },  // 210 km · avant 358 € → ×1,15/0,9
    { a: "v-lausanne",   s: "gressoney",             duree: "≈ 3 h 30",  prive: 780 },  // 230 km · avant 392 € → ×1,15/0,9
    { a: "v-lausanne",   s: "la-thuile",             duree: "≈ 2 h 25",  prive: 515 },  // 153 km · avant 260 € → ×1,15/0,9
    { a: "v-lausanne",   s: "aoste",                 duree: "≈ 2 h 15",  prive: 500 },  // 147 km · avant 250 € → ×1,15/0,9
    { a: "v-lausanne",   s: "sestriere",             duree: "≈ 3 h 35",  prive: 1010 },  // 296 km · avant 504 € → ×1,15/0,9
    { a: "v-lausanne",   s: "sauze-doulx",           duree: "≈ 3 h 25",  prive: 955 },  // 281 km · avant 479 € → ×1,15/0,9
    { a: "v-lyon",       s: "chamonix",              duree: "≈ 2 h 35",  prive: 760 },  // 222 km · avant 378 € → ×1,15/0,9
    { a: "v-lyon",       s: "megeve",                duree: "≈ 2 h 20",  prive: 625 },  // 183 km · avant 312 € → ×1,15/0,9
    { a: "v-lyon",       s: "avoriaz",               duree: "≈ 2 h 55",  prive: 750 },  // 221 km · avant 376 € → ×1,15/0,9
    { a: "v-lyon",       s: "morzine",               duree: "≈ 2 h 35",  prive: 705 },  // 208 km · avant 354 € → ×1,15/0,9
    { a: "v-lyon",       s: "la-clusaz",             duree: "≈ 2 h 10",  prive: 585 },  // 171 km · avant 292 € → ×1,15/0,9
    { a: "v-lyon",       s: "courchevel",            duree: "≈ 2 h 30",  prive: 680 },  // 199 km · avant 339 € → ×1,15/0,9
    { a: "v-lyon",       s: "meribel",               duree: "≈ 2 h 25",  prive: 655 },  // 192 km · avant 327 € → ×1,15/0,9
    { a: "v-lyon",       s: "val-thorens",           duree: "≈ 2 h 45",  prive: 720 },  // 212 km · avant 360 € → ×1,15/0,9
    { a: "v-lyon",       s: "la-plagne",             duree: "≈ 2 h 40",  prive: 705 },  // 208 km · avant 354 € → ×1,15/0,9
    { a: "v-lyon",       s: "tignes",                duree: "≈ 3 h 10",  prive: 790 },  // 233 km · avant 396 € → ×1,15/0,9
    { a: "v-lyon",       s: "val-disere",            duree: "≈ 3 h 15",  prive: 795 },  // 234 km · avant 399 € → ×1,15/0,9
    { a: "v-lyon",       s: "les-deux-alpes",        duree: "≈ 2 h 25",  prive: 790 },  // 170 km · avant 397 € → ×1,15/0,9
    { a: "v-lyon",       s: "alpe-dhuez",            duree: "≈ 2 h 20",  prive: 600 },  // 166 km · avant 300 € → ×1,15/0,9
    { a: "v-lyon",       s: "les-arcs",              duree: "≈ 3 h",     prive: 765 },  // 225 km · avant 383 € → ×1,15/0,9
    { a: "v-lyon",       s: "les-menuires",          duree: "≈ 2 h 35",  prive: 690 },  // 203 km · avant 345 € → ×1,15/0,9
    { a: "v-lyon",       s: "la-tania",              duree: "≈ 2 h 25",  prive: 655 },  // 193 km · avant 329 € → ×1,15/0,9
    { a: "v-lyon",       s: "brides-les-bains",      duree: "≈ 2 h 15",  prive: 615 },  // 181 km · avant 309 € → ×1,15/0,9
    { a: "v-lyon",       s: "flaine",                duree: "≈ 2 h 35",  prive: 720 },  // 211 km · avant 359 € → ×1,15/0,9
    { a: "v-lyon",       s: "les-gets",              duree: "≈ 2 h 30",  prive: 680 },  // 201 km · avant 342 € → ×1,15/0,9
    { a: "v-lyon",       s: "chatel",                duree: "≈ 3 h",     prive: 760 },  // 222 km · avant 378 € → ×1,15/0,9
    { a: "v-lyon",       s: "abondance",             duree: "≈ 2 h 45",  prive: 710 },  // 210 km · avant 358 € → ×1,15/0,9
    { a: "v-lyon",       s: "combloux",              duree: "≈ 2 h 25",  prive: 695 },  // 205 km · avant 348 € → ×1,15/0,9
    { a: "v-lyon",       s: "chamrousse",            duree: "≈ 1 h 55",  prive: 475 },  // 140 km · avant 238 € → ×1,15/0,9
    { a: "v-lyon",       s: "serre-chevalier",       duree: "≈ 4 h 25",  prive: 775 },  // 229 km · avant 389 € → ×1,15/0,9
    { a: "v-lyon",       s: "montgenevre",           duree: "≈ 3 h 10",  prive: 835 },  // 245 km · avant 417 € → ×1,15/0,9
    { a: "v-lyon",       s: "champery",              duree: "≈ 3 h 15",  prive: 930 },  // 274 km · avant 467 € → ×1,15/0,9
    { a: "v-lyon",       s: "champoussin",           duree: "≈ 3 h 35",  prive: 805 },  // 237 km · avant 404 € → ×1,15/0,9
    { a: "v-lyon",       s: "la-thuile",             duree: "≈ 3 h 15",  prive: 865 },  // 254 km · avant 433 € → ×1,15/0,9
    { a: "v-lyon",       s: "aoste",                 duree: "≈ 3 h 25",  prive: 930 },  // 275 km · avant 467 € → ×1,15/0,9
    { a: "v-lyon",       s: "sestriere",             duree: "≈ 3 h 10",  prive: 845 },  // 248 km · avant 421 € → ×1,15/0,9
    { a: "v-lyon",       s: "sauze-doulx",           duree: "≈ 2 h 55",  prive: 790 },  // 233 km · avant 396 € → ×1,15/0,9
    { a: "v-annecy",     s: "chamonix",              duree: "≈ 1 h 15",  prive: 330 },  // 98 km · avant 166 € → ×1,15/0,9
    { a: "v-annecy",     s: "megeve",                duree: "≈ 1 h 10",  prive: 290 },  // 85 km · avant 146 € → ×1,15/0,9
    { a: "v-annecy",     s: "avoriaz",               duree: "≈ 1 h 35",  prive: 330 },  // 96 km · avant 164 € → ×1,15/0,9
    { a: "v-annecy",     s: "morzine",               duree: "≈ 1 h 15",  prive: 280 },  // 83 km · avant 142 € → ×1,15/0,9
    { a: "v-annecy",     s: "la-clusaz",             duree: "≈ 40 min",  prive: 180 },  // 32 km · avant 90 € → ×1,15/0,9
    { a: "v-annecy",     s: "courchevel",            duree: "≈ 1 h 45",  prive: 330 },  // 97 km · avant 166 € → ×1,15/0,9
    { a: "v-annecy",     s: "meribel",               duree: "≈ 1 h 35",  prive: 305 },  // 90 km · avant 153 € → ×1,15/0,9
    { a: "v-annecy",     s: "val-thorens",           duree: "≈ 1 h 55",  prive: 375 },  // 110 km · avant 187 € → ×1,15/0,9
    { a: "v-annecy",     s: "la-plagne",             duree: "≈ 1 h 50",  prive: 360 },  // 106 km · avant 181 € → ×1,15/0,9
    { a: "v-annecy",     s: "tignes",                duree: "≈ 2 h 20",  prive: 445 },  // 131 km · avant 223 € → ×1,15/0,9
    { a: "v-annecy",     s: "val-disere",            duree: "≈ 2 h 25",  prive: 455 },  // 132 km · avant 225 € → ×1,15/0,9
    { a: "v-annecy",     s: "les-deux-alpes",        duree: "≈ 2 h 25",  prive: 595 },  // 174 km · avant 296 € → ×1,15/0,9
    { a: "v-annecy",     s: "alpe-dhuez",            duree: "≈ 2 h 20",  prive: 580 },  // 170 km · avant 290 € → ×1,15/0,9
    { a: "v-annecy",     s: "les-arcs",              duree: "≈ 2 h 10",  prive: 420 },  // 123 km · avant 210 € → ×1,15/0,9
    { a: "v-annecy",     s: "les-menuires",          duree: "≈ 1 h 45",  prive: 345 },  // 101 km · avant 172 € → ×1,15/0,9
    { a: "v-annecy",     s: "la-tania",              duree: "≈ 1 h 35",  prive: 315 },  // 91 km · avant 156 € → ×1,15/0,9
    { a: "v-annecy",     s: "brides-les-bains",      duree: "≈ 1 h 25",  prive: 275 },  // 79 km · avant 135 € → ×1,15/0,9
    { a: "v-annecy",     s: "flaine",                duree: "≈ 1 h 15",  prive: 295 },  // 86 km · avant 148 € → ×1,15/0,9
    { a: "v-annecy",     s: "les-gets",              duree: "≈ 1 h 10",  prive: 260 },  // 76 km · avant 130 € → ×1,15/0,9
    { a: "v-annecy",     s: "chatel",                duree: "≈ 1 h 45",  prive: 400 },  // 118 km · avant 201 € → ×1,15/0,9
    { a: "v-annecy",     s: "abondance",             duree: "≈ 1 h 30",  prive: 360 },  // 106 km · avant 181 € → ×1,15/0,9
    { a: "v-annecy",     s: "combloux",              duree: "≈ 1 h 05",  prive: 275 },  // 80 km · avant 136 € → ×1,15/0,9
    { a: "v-annecy",     s: "chamrousse",            duree: "≈ 1 h 40",  prive: 440 },  // 129 km · avant 221 € → ×1,15/0,9
    { a: "v-annecy",     s: "serre-chevalier",       duree: "≈ 3 h 55",  prive: 740 },  // 218 km · avant 371 € → ×1,15/0,9
    { a: "v-annecy",     s: "montgenevre",           duree: "≈ 2 h 30",  prive: 665 },  // 194 km · avant 331 € → ×1,15/0,9
    { a: "v-annecy",     s: "verbier",               duree: "≈ 2 h 20",  prive: 540 },  // 158 km · avant 269 € → ×1,15/0,9
    { a: "v-annecy",     s: "zermatt",               duree: "≈ 3 h 20",  prive: 815 },  // 240 km · avant 408 € → ×1,15/0,9
    { a: "v-annecy",     s: "saas-fee",              duree: "≈ 3 h 20",  prive: 795 },  // 236 km · avant 401 € → ×1,15/0,9
    { a: "v-annecy",     s: "crans-montana",         duree: "≈ 2 h 45",  prive: 665 },  // 194 km · avant 331 € → ×1,15/0,9
    { a: "v-annecy",     s: "champery",              duree: "≈ 2 h 05",  prive: 580 },  // 171 km · avant 291 € → ×1,15/0,9
    { a: "v-annecy",     s: "champoussin",           duree: "≈ 2 h 20",  prive: 455 },  // 133 km · avant 227 € → ×1,15/0,9
    { a: "v-annecy",     s: "grindelwald",           duree: "≈ 3 h 25",  prive: 940 },  // 277 km · avant 471 € → ×1,15/0,9
    { a: "v-annecy",     s: "lauterbrunnen",         duree: "≈ 3 h 15",  prive: 915 },  // 269 km · avant 458 € → ×1,15/0,9
    { a: "v-annecy",     s: "cervinia",              duree: "≈ 2 h 50",  prive: 690 },  // 203 km · avant 345 € → ×1,15/0,9
    { a: "v-annecy",     s: "champoluc",             duree: "≈ 2 h 55",  prive: 725 },  // 213 km · avant 363 € → ×1,15/0,9
    { a: "v-annecy",     s: "gressoney",             duree: "≈ 3 h 10",  prive: 790 },  // 233 km · avant 397 € → ×1,15/0,9
    { a: "v-annecy",     s: "la-thuile",             duree: "≈ 1 h 55",  prive: 440 },  // 130 km · avant 221 € → ×1,15/0,9
    { a: "v-annecy",     s: "aoste",                 duree: "≈ 2 h 05",  prive: 510 },  // 150 km · avant 255 € → ×1,15/0,9
    { a: "v-annecy",     s: "sestriere",             duree: "≈ 2 h 30",  prive: 670 },  // 197 km · avant 335 € → ×1,15/0,9
    { a: "v-annecy",     s: "sauze-doulx",           duree: "≈ 2 h 15",  prive: 615 },  // 182 km · avant 309 € → ×1,15/0,9
    { a: "v-chambery",   s: "chamonix",              duree: "≈ 1 h 35",  prive: 555 },  // 138 km · avant 278 € → ×1,15/0,9
    { a: "v-chambery",   s: "megeve",                duree: "≈ 1 h 10",  prive: 375 },  // 88 km · avant 186 € → ×1,15/0,9
    { a: "v-chambery",   s: "avoriaz",               duree: "≈ 2 h",     prive: 545 },  // 137 km · avant 274 € → ×1,15/0,9
    { a: "v-chambery",   s: "morzine",               duree: "≈ 1 h 40",  prive: 500 },  // 124 km · avant 250 € → ×1,15/0,9
    { a: "v-chambery",   s: "la-clusaz",             duree: "≈ 1 h 10",  prive: 330 },  // 81 km · avant 164 € → ×1,15/0,9
    { a: "v-chambery",   s: "courchevel",            duree: "≈ 1 h 25",  prive: 440 },  // 104 km · avant 218 € → ×1,15/0,9
    { a: "v-chambery",   s: "meribel",               duree: "≈ 1 h 15",  prive: 405 },  // 96 km · avant 204 € → ×1,15/0,9
    { a: "v-chambery",   s: "val-thorens",           duree: "≈ 1 h 35",  prive: 485 },  // 116 km · avant 242 € → ×1,15/0,9
    { a: "v-chambery",   s: "la-plagne",             duree: "≈ 1 h 30",  prive: 470 },  // 113 km · avant 236 € → ×1,15/0,9
    { a: "v-chambery",   s: "tignes",                duree: "≈ 2 h",     prive: 570 },  // 137 km · avant 284 € → ×1,15/0,9
    { a: "v-chambery",   s: "val-disere",            duree: "≈ 2 h 05",  prive: 555 },  // 139 km · avant 278 € → ×1,15/0,9
    { a: "v-chambery",   s: "les-deux-alpes",        duree: "≈ 1 h 55",  prive: 515 },  // 130 km · avant 260 € → ×1,15/0,9
    { a: "v-chambery",   s: "alpe-dhuez",            duree: "≈ 1 h 50",  prive: 500 },  // 126 km · avant 252 € → ×1,15/0,9
    { a: "v-chambery",   s: "les-arcs",              duree: "≈ 1 h 50",  prive: 540 },  // 130 km · avant 270 € → ×1,15/0,9
    { a: "v-chambery",   s: "les-menuires",          duree: "≈ 1 h 25",  prive: 445 },  // 107 km · avant 224 € → ×1,15/0,9
    { a: "v-chambery",   s: "la-tania",              duree: "≈ 1 h 15",  prive: 390 },  // 98 km · avant 196 € → ×1,15/0,9
    { a: "v-chambery",   s: "brides-les-bains",      duree: "≈ 1 h 05",  prive: 345 },  // 86 km · avant 172 € → ×1,15/0,9
    { a: "v-chambery",   s: "flaine",                duree: "≈ 1 h 40",  prive: 510 },  // 127 km · avant 256 € → ×1,15/0,9
    { a: "v-chambery",   s: "les-gets",              duree: "≈ 1 h 35",  prive: 470 },  // 117 km · avant 236 € → ×1,15/0,9
    { a: "v-chambery",   s: "chatel",                duree: "≈ 2 h 10",  prive: 635 },  // 158 km · avant 316 € → ×1,15/0,9
    { a: "v-chambery",   s: "abondance",             duree: "≈ 1 h 55",  prive: 585 },  // 147 km · avant 294 € → ×1,15/0,9
    { a: "v-chambery",   s: "combloux",              duree: "≈ 1 h 20",  prive: 375 },  // 93 km · avant 186 € → ×1,15/0,9
    { a: "v-chambery",   s: "chamrousse",            duree: "≈ 1 h 15",  prive: 335 },  // 85 km · avant 170 € → ×1,15/0,9
    { a: "v-chambery",   s: "serre-chevalier",       duree: "≈ 3 h 25",  prive: 690 },  // 173 km · avant 346 € → ×1,15/0,9
    { a: "v-chambery",   s: "montgenevre",           duree: "≈ 2 h",     prive: 600 },  // 150 km · avant 300 € → ×1,15/0,9
    { a: "v-chambery",   s: "verbier",               duree: "≈ 2 h 45",  prive: 795 },  // 199 km · avant 398 € → ×1,15/0,9
    { a: "v-chambery",   s: "zermatt",               duree: "≈ 3 h 45",  prive: 1115 },  // 280 km · avant 560 € → ×1,15/0,9
    { a: "v-chambery",   s: "saas-fee",              duree: "≈ 3 h 45",  prive: 1100 },  // 276 km · avant 552 € → ×1,15/0,9
    { a: "v-chambery",   s: "crans-montana",         duree: "≈ 3 h 10",  prive: 940 },  // 235 km · avant 470 € → ×1,15/0,9
    { a: "v-chambery",   s: "champery",              duree: "≈ 2 h 30",  prive: 845 },  // 211 km · avant 422 € → ×1,15/0,9
    { a: "v-chambery",   s: "champoussin",           duree: "≈ 2 h 45",  prive: 695 },  // 174 km · avant 348 € → ×1,15/0,9
    { a: "v-chambery",   s: "cervinia",              duree: "≈ 3 h 15",  prive: 975 },  // 244 km · avant 488 € → ×1,15/0,9
    { a: "v-chambery",   s: "champoluc",             duree: "≈ 3 h 20",  prive: 1015 },  // 254 km · avant 508 € → ×1,15/0,9
    { a: "v-chambery",   s: "gressoney",             duree: "≈ 3 h 35",  prive: 1095 },  // 274 km · avant 548 € → ×1,15/0,9
    { a: "v-chambery",   s: "la-thuile",             duree: "≈ 2 h 20",  prive: 680 },  // 170 km · avant 340 € → ×1,15/0,9
    { a: "v-chambery",   s: "aoste",                 duree: "≈ 2 h 30",  prive: 765 },  // 191 km · avant 382 € → ×1,15/0,9
    { a: "v-chambery",   s: "sestriere",             duree: "≈ 2 h",     prive: 610 },  // 152 km · avant 304 € → ×1,15/0,9
    { a: "v-chambery",   s: "sauze-doulx",           duree: "≈ 1 h 45",  prive: 545 },  // 137 km · avant 274 € → ×1,15/0,9
    { a: "v-grenoble",   s: "chamonix",              duree: "≈ 2 h 05",  prive: 960 },  // 149 km · avant 482 € → ×1,15/0,9
    { a: "v-grenoble",   s: "megeve",                duree: "≈ 1 h 30",  prive: 510 },  // 115 km · avant 253 € → ×1,15/0,9
    { a: "v-grenoble",   s: "avoriaz",               duree: "≈ 2 h 40",  prive: 860 },  // 195 km · avant 429 € → ×1,15/0,9
    { a: "v-grenoble",   s: "morzine",               duree: "≈ 2 h 25",  prive: 795 },  // 182 km · avant 400 € → ×1,15/0,9
    { a: "v-grenoble",   s: "la-clusaz",             duree: "≈ 1 h 40",  prive: 545 },  // 125 km · avant 275 € → ×1,15/0,9
    { a: "v-grenoble",   s: "courchevel",            duree: "≈ 1 h 40",  prive: 765 },  // 131 km · avant 385 € → ×1,15/0,9
    { a: "v-grenoble",   s: "meribel",               duree: "≈ 1 h 35",  prive: 740 },  // 124 km · avant 370 € → ×1,15/0,9
    { a: "v-grenoble",   s: "val-thorens",           duree: "≈ 1 h 55",  prive: 820 },  // 144 km · avant 411 € → ×1,15/0,9
    { a: "v-grenoble",   s: "la-plagne",             duree: "≈ 1 h 50",  prive: 815 },  // 140 km · avant 405 € → ×1,15/0,9
    { a: "v-grenoble",   s: "tignes",                duree: "≈ 2 h 20",  prive: 915 },  // 165 km · avant 458 € → ×1,15/0,9
    { a: "v-grenoble",   s: "val-disere",            duree: "≈ 2 h 25",  prive: 920 },  // 166 km · avant 462 € → ×1,15/0,9
    { a: "v-grenoble",   s: "les-deux-alpes",        duree: "≈ 1 h 15",  prive: 485 },  // 68 km · avant 242 € → ×1,15/0,9
    { a: "v-grenoble",   s: "alpe-dhuez",            duree: "≈ 1 h 15",  prive: 470 },  // 64 km · avant 233 € → ×1,15/0,9
    { a: "v-grenoble",   s: "les-arcs",              duree: "≈ 2 h 05",  prive: 885 },  // 157 km · avant 442 € → ×1,15/0,9
    { a: "v-grenoble",   s: "les-menuires",          duree: "≈ 1 h 45",  prive: 595 },  // 135 km · avant 297 € → ×1,15/0,9
    { a: "v-grenoble",   s: "la-tania",              duree: "≈ 1 h 35",  prive: 545 },  // 125 km · avant 275 € → ×1,15/0,9
    { a: "v-grenoble",   s: "brides-les-bains",      duree: "≈ 1 h 20",  prive: 500 },  // 113 km · avant 249 € → ×1,15/0,9
    { a: "v-grenoble",   s: "flaine",                duree: "≈ 2 h 20",  prive: 815 },  // 185 km · avant 407 € → ×1,15/0,9
    { a: "v-grenoble",   s: "les-gets",              duree: "≈ 2 h 15",  prive: 765 },  // 175 km · avant 385 € → ×1,15/0,9
    { a: "v-grenoble",   s: "chatel",                duree: "≈ 2 h 50",  prive: 955 },  // 217 km · avant 477 € → ×1,15/0,9
    { a: "v-grenoble",   s: "abondance",             duree: "≈ 2 h 35",  prive: 900 },  // 205 km · avant 451 € → ×1,15/0,9
    { a: "v-grenoble",   s: "combloux",              duree: "≈ 1 h 40",  prive: 525 },  // 120 km · avant 264 € → ×1,15/0,9
    { a: "v-grenoble",   s: "chamrousse",            duree: "≈ 45 min",  prive: 350 },  // 32 km · avant 176 € → ×1,15/0,9
    { a: "v-grenoble",   s: "serre-chevalier",       duree: "≈ 3 h 15",  prive: 555 },  // 127 km · avant 279 € → ×1,15/0,9
    { a: "v-grenoble",   s: "montgenevre",           duree: "≈ 2 h 15",  prive: 565 },  // 128 km · avant 282 € → ×1,15/0,9
    { a: "v-grenoble",   s: "verbier",               duree: "≈ 3 h 15",  prive: 920 },  // 209 km · avant 460 € → ×1,15/0,9
    { a: "v-grenoble",   s: "zermatt",               duree: "≈ 4 h 10",  prive: 1280 },  // 291 km · avant 640 € → ×1,15/0,9
    { a: "v-grenoble",   s: "saas-fee",              duree: "≈ 4 h 10",  prive: 1260 },  // 287 km · avant 631 € → ×1,15/0,9
    { a: "v-grenoble",   s: "crans-montana",         duree: "≈ 3 h 40",  prive: 1080 },  // 245 km · avant 539 € → ×1,15/0,9
    { a: "v-grenoble",   s: "champery",              duree: "≈ 3 h 10",  prive: 1190 },  // 270 km · avant 594 € → ×1,15/0,9
    { a: "v-grenoble",   s: "champoussin",           duree: "≈ 3 h 25",  prive: 1015 },  // 232 km · avant 510 € → ×1,15/0,9
    { a: "v-grenoble",   s: "cervinia",              duree: "≈ 3 h 40",  prive: 1115 },  // 254 km · avant 559 € → ×1,15/0,9
    { a: "v-grenoble",   s: "champoluc",             duree: "≈ 3 h 45",  prive: 1155 },  // 264 km · avant 581 € → ×1,15/0,9
    { a: "v-grenoble",   s: "gressoney",             duree: "≈ 4 h 05",  prive: 1250 },  // 284 km · avant 625 € → ×1,15/0,9
    { a: "v-grenoble",   s: "la-thuile",             duree: "≈ 3 h",     prive: 1010 },  // 229 km · avant 504 € → ×1,15/0,9
    { a: "v-grenoble",   s: "aoste",                 duree: "≈ 3 h",     prive: 885 },  // 201 km · avant 442 € → ×1,15/0,9
    { a: "v-grenoble",   s: "sestriere",             duree: "≈ 2 h 20",  prive: 790 },  // 180 km · avant 396 € → ×1,15/0,9
    { a: "v-grenoble",   s: "sauze-doulx",           duree: "≈ 2 h 05",  prive: 725 },  // 165 km · avant 363 € → ×1,15/0,9
    { a: "v-zurich",     s: "chamonix",              duree: "≈ 3 h 40",  prive: 1000 },  // 294 km · avant 501 € → ×1,15/0,9
    { a: "v-zurich",     s: "avoriaz",               duree: "≈ 4 h 10",  prive: 1010 },  // 297 km · avant 505 € → ×1,15/0,9
    { a: "v-zurich",     s: "morzine",               duree: "≈ 3 h 50",  prive: 970 },  // 285 km · avant 485 € → ×1,15/0,9
    { a: "v-zurich",     s: "les-gets",              duree: "≈ 3 h 55",  prive: 985 },  // 290 km · avant 493 € → ×1,15/0,9
    { a: "v-zurich",     s: "chatel",                duree: "≈ 3 h 05",  prive: 850 },  // 250 km · avant 425 € → ×1,15/0,9
    { a: "v-zurich",     s: "abondance",             duree: "≈ 3 h 20",  prive: 885 },  // 261 km · avant 444 € → ×1,15/0,9
    { a: "v-zurich",     s: "verbier",               duree: "≈ 3 h 20",  prive: 955 },  // 278 km · avant 479 € → ×1,15/0,9
    { a: "v-zurich",     s: "champery",              duree: "≈ 2 h 55",  prive: 835 },  // 243 km · avant 419 € → ×1,15/0,9
    { a: "v-zurich",     s: "champoussin",           duree: "≈ 3 h 20",  prive: 850 },  // 247 km · avant 426 € → ×1,15/0,9
    { a: "v-zurich",     s: "grindelwald",           duree: "≈ 2 h",     prive: 515 },  // 137 km · avant 257 € → ×1,15/0,9
    { a: "v-zurich",     s: "lauterbrunnen",         duree: "≈ 1 h 50",  prive: 440 },  // 129 km · avant 220 € → ×1,15/0,9
    { a: "v-zurich",     s: "davos",                 duree: "≈ 2 h",     prive: 540 },  // 149 km · avant 271 € → ×1,15/0,9
    { a: "v-zurich",     s: "st-moritz",             duree: "≈ 2 h 45",  prive: 725 },  // 204 km · avant 365 € → ×1,15/0,9
    { a: "v-zurich",     s: "laax",                  duree: "≈ 1 h 45",  prive: 485 },  // 143 km · avant 243 € → ×1,15/0,9
    { a: "v-zurich",     s: "livigno",               duree: "≈ 3 h",     prive: 705 },  // 207 km · avant 352 € → ×1,15/0,9
    { a: "v-zurich",     s: "st-anton",              duree: "≈ 2 h 30",  prive: 690 },  // 198 km · avant 345 € → ×1,15/0,9
    { a: "v-zurich",     s: "lech",                  duree: "≈ 2 h 30",  prive: 690 },  // 196 km · avant 345 € → ×1,15/0,9
    { a: "v-zurich",     s: "ischgl",                duree: "≈ 3 h 05",  prive: 865 },  // 236 km · avant 436 € → ×1,15/0,9
    { a: "v-zurich",     s: "galtur",                duree: "≈ 3 h 15",  prive: 835 },  // 245 km · avant 418 € → ×1,15/0,9
    { a: "v-zurich",     s: "kappl",                 duree: "≈ 2 h 55",  prive: 775 },  // 226 km · avant 386 € → ×1,15/0,9
    { a: "v-zurich",     s: "serfaus",               duree: "≈ 3 h 10",  prive: 830 },  // 243 km · avant 413 € → ×1,15/0,9
    { a: "v-zurich",     s: "solden",                duree: "≈ 3 h 35",  prive: 955 },  // 280 km · avant 477 € → ×1,15/0,9
    { a: "v-zurich",     s: "obergurgl",             duree: "≈ 3 h 50",  prive: 1000 },  // 294 km · avant 501 € → ×1,15/0,9
    { a: "v-milan",      s: "chamonix",              duree: "≈ 3 h",     prive: 845 },  // 240 km · avant 421 € → ×1,15/0,9
    { a: "v-milan",      s: "megeve",                duree: "≈ 3 h 30",  prive: 915 },  // 270 km · avant 459 € → ×1,15/0,9
    { a: "v-milan",      s: "flaine",                duree: "≈ 4 h",     prive: 1010 },  // 297 km · avant 506 € → ×1,15/0,9
    { a: "v-milan",      s: "les-gets",              duree: "≈ 3 h 55",  prive: 1010 },  // 297 km · avant 506 € → ×1,15/0,9
    { a: "v-milan",      s: "combloux",              duree: "≈ 3 h 25",  prive: 905 },  // 266 km · avant 452 € → ×1,15/0,9
    { a: "v-milan",      s: "serre-chevalier",       duree: "≈ 4 h 20",  prive: 875 },  // 257 km · avant 437 € → ×1,15/0,9
    { a: "v-milan",      s: "montgenevre",           duree: "≈ 2 h 55",  prive: 790 },  // 233 km · avant 397 € → ×1,15/0,9
    { a: "v-milan",      s: "verbier",               duree: "≈ 3 h 35",  prive: 875 },  // 258 km · avant 438 € → ×1,15/0,9
    { a: "v-milan",      s: "zermatt",               duree: "≈ 3 h 15",  prive: 795 },  // 227 km · avant 399 € → ×1,15/0,9
    { a: "v-milan",      s: "saas-fee",              duree: "≈ 3 h 15",  prive: 760 },  // 223 km · avant 380 € → ×1,15/0,9
    { a: "v-milan",      s: "crans-montana",         duree: "≈ 3 h 30",  prive: 820 },  // 242 km · avant 412 € → ×1,15/0,9
    { a: "v-milan",      s: "champery",              duree: "≈ 4 h 05",  prive: 1000 },  // 294 km · avant 500 € → ×1,15/0,9
    { a: "v-milan",      s: "champoussin",           duree: "≈ 4 h 30",  prive: 1015 },  // 298 km · avant 507 € → ×1,15/0,9
    { a: "v-milan",      s: "st-moritz",             duree: "≈ 2 h 55",  prive: 570 },  // 167 km · avant 285 € → ×1,15/0,9
    { a: "v-milan",      s: "cervinia",              duree: "≈ 2 h 25",  prive: 710 },  // 187 km · avant 356 € → ×1,15/0,9
    { a: "v-milan",      s: "champoluc",             duree: "≈ 2 h 15",  prive: 665 },  // 175 km · avant 333 € → ×1,15/0,9
    { a: "v-milan",      s: "gressoney",             duree: "≈ 2 h 20",  prive: 760 },  // 170 km · avant 378 € → ×1,15/0,9
    { a: "v-milan",      s: "la-thuile",             duree: "≈ 2 h 50",  prive: 760 },  // 224 km · avant 381 € → ×1,15/0,9
    { a: "v-milan",      s: "aoste",                 duree: "≈ 2 h 15",  prive: 625 },  // 185 km · avant 315 € → ×1,15/0,9
    { a: "v-milan",      s: "sestriere",             duree: "≈ 2 h 55",  prive: 795 },  // 236 km · avant 401 € → ×1,15/0,9
    { a: "v-milan",      s: "sauze-doulx",           duree: "≈ 2 h 40",  prive: 750 },  // 220 km · avant 374 € → ×1,15/0,9
    { a: "v-milan",      s: "bormio",                duree: "≈ 3 h 10",  prive: 850 },  // 195 km · avant 428 € → ×1,15/0,9
    { a: "v-milan",      s: "madonna-di-campiglio",  duree: "≈ 3 h 10",  prive: 885 },  // 220 km · avant 444 € → ×1,15/0,9
    { a: "v-milan",      s: "serfaus",               duree: "≈ 4 h 40",  prive: 955 },  // 280 km · avant 476 € → ×1,15/0,9
    { a: "v-turin",      s: "chamonix",              duree: "≈ 2 h 20",  prive: 585 },  // 172 km · avant 293 € → ×1,15/0,9
    { a: "v-turin",      s: "megeve",                duree: "≈ 2 h 45",  prive: 690 },  // 201 km · avant 343 € → ×1,15/0,9
    { a: "v-turin",      s: "avoriaz",               duree: "≈ 3 h 35",  prive: 845 },  // 249 km · avant 424 € → ×1,15/0,9
    { a: "v-turin",      s: "morzine",               duree: "≈ 3 h 20",  prive: 805 },  // 236 km · avant 402 € → ×1,15/0,9
    { a: "v-turin",      s: "la-clusaz",             duree: "≈ 3 h 10",  prive: 795 },  // 235 km · avant 399 € → ×1,15/0,9
    { a: "v-turin",      s: "courchevel",            duree: "≈ 3 h 10",  prive: 820 },  // 241 km · avant 410 € → ×1,15/0,9
    { a: "v-turin",      s: "meribel",               duree: "≈ 3 h",     prive: 795 },  // 234 km · avant 398 € → ×1,15/0,9
    { a: "v-turin",      s: "val-thorens",           duree: "≈ 3 h 20",  prive: 885 },  // 253 km · avant 442 € → ×1,15/0,9
    { a: "v-turin",      s: "la-plagne",             duree: "≈ 3 h 15",  prive: 850 },  // 250 km · avant 425 € → ×1,15/0,9
    { a: "v-turin",      s: "les-deux-alpes",        duree: "≈ 2 h 50",  prive: 585 },  // 171 km · avant 292 € → ×1,15/0,9
    { a: "v-turin",      s: "alpe-dhuez",            duree: "≈ 3 h 10",  prive: 640 },  // 189 km · avant 322 € → ×1,15/0,9
    { a: "v-turin",      s: "les-menuires",          duree: "≈ 3 h 10",  prive: 830 },  // 245 km · avant 416 € → ×1,15/0,9
    { a: "v-turin",      s: "la-tania",              duree: "≈ 3 h",     prive: 795 },  // 235 km · avant 401 € → ×1,15/0,9
    { a: "v-turin",      s: "brides-les-bains",      duree: "≈ 2 h 50",  prive: 760 },  // 223 km · avant 380 € → ×1,15/0,9
    { a: "v-turin",      s: "flaine",                duree: "≈ 3 h 15",  prive: 780 },  // 229 km · avant 390 € → ×1,15/0,9
    { a: "v-turin",      s: "les-gets",              duree: "≈ 3 h 10",  prive: 780 },  // 229 km · avant 390 € → ×1,15/0,9
    { a: "v-turin",      s: "chatel",                duree: "≈ 3 h 30",  prive: 790 },  // 233 km · avant 396 € → ×1,15/0,9
    { a: "v-turin",      s: "abondance",             duree: "≈ 3 h 45",  prive: 830 },  // 244 km · avant 415 € → ×1,15/0,9
    { a: "v-turin",      s: "combloux",              duree: "≈ 2 h 40",  prive: 670 },  // 198 km · avant 336 € → ×1,15/0,9
    { a: "v-turin",      s: "chamrousse",            duree: "≈ 3 h 20",  prive: 885 },  // 260 km · avant 443 € → ×1,15/0,9
    { a: "v-turin",      s: "serre-chevalier",       duree: "≈ 3 h",     prive: 670 },  // 121 km · avant 338 € → ×1,15/0,9
    { a: "v-turin",      s: "montgenevre",           duree: "≈ 1 h 35",  prive: 705 },  // 98 km · avant 351 € → ×1,15/0,9
    { a: "v-turin",      s: "verbier",               duree: "≈ 2 h 50",  prive: 650 },  // 189 km · avant 323 € → ×1,15/0,9
    { a: "v-turin",      s: "zermatt",               duree: "≈ 3 h 45",  prive: 945 },  // 279 km · avant 474 € → ×1,15/0,9
    { a: "v-turin",      s: "saas-fee",              duree: "≈ 3 h 45",  prive: 930 },  // 275 km · avant 467 € → ×1,15/0,9
    { a: "v-turin",      s: "crans-montana",         duree: "≈ 3 h 35",  prive: 830 },  // 243 km · avant 413 € → ×1,15/0,9
    { a: "v-turin",      s: "champery",              duree: "≈ 3 h 25",  prive: 765 },  // 226 km · avant 384 € → ×1,15/0,9
    { a: "v-turin",      s: "champoussin",           duree: "≈ 3 h 45",  prive: 780 },  // 230 km · avant 391 € → ×1,15/0,9
    { a: "v-turin",      s: "cervinia",              duree: "≈ 1 h 40",  prive: 595 },  // 119 km · avant 297 € → ×1,15/0,9
    { a: "v-turin",      s: "champoluc",             duree: "≈ 1 h 30",  prive: 365 },  // 107 km · avant 182 € → ×1,15/0,9
    { a: "v-turin",      s: "gressoney",             duree: "≈ 1 h 35",  prive: 345 },  // 102 km · avant 174 € → ×1,15/0,9
    { a: "v-turin",      s: "la-thuile",             duree: "≈ 2 h 10",  prive: 530 },  // 156 km · avant 265 € → ×1,15/0,9
    { a: "v-turin",      s: "aoste",                 duree: "≈ 1 h 30",  prive: 400 },  // 117 km · avant 199 € → ×1,15/0,9
    { a: "v-turin",      s: "sestriere",             duree: "≈ 1 h 30",  prive: 545 },  // 100 km · avant 272 € → ×1,15/0,9
    { a: "v-turin",      s: "sauze-doulx",           duree: "≈ 1 h 20",  prive: 290 },  // 85 km · avant 144 € → ×1,15/0,9
    { a: "v-munich",     s: "st-moritz",             duree: "≈ 4 h 05",  prive: 945 },  // 277 km · avant 472 € → ×1,15/0,9
    { a: "v-munich",     s: "laax",                  duree: "≈ 3 h 15",  prive: 1000 },  // 295 km · avant 502 € → ×1,15/0,9
    { a: "v-munich",     s: "livigno",               duree: "≈ 4 h 05",  prive: 920 },  // 271 km · avant 461 € → ×1,15/0,9
    { a: "v-munich",     s: "cortina",               duree: "≈ 4 h 10",  prive: 1225 },  // 299 km · avant 613 € → ×1,15/0,9
    { a: "v-munich",     s: "alta-badia",            duree: "≈ 3 h 45",  prive: 1125 },  // 270 km · avant 563 € → ×1,15/0,9
    { a: "v-munich",     s: "st-anton",              duree: "≈ 2 h 35",  prive: 790 },  // 187 km · avant 397 € → ×1,15/0,9
    { a: "v-munich",     s: "lech",                  duree: "≈ 2 h 50",  prive: 830 },  // 187 km · avant 416 € → ×1,15/0,9
    { a: "v-munich",     s: "ischgl",                duree: "≈ 2 h 45",  prive: 975 },  // 191 km · avant 491 € → ×1,15/0,9
    { a: "v-munich",     s: "galtur",                duree: "≈ 2 h 55",  prive: 680 },  // 200 km · avant 341 € → ×1,15/0,9
    { a: "v-munich",     s: "kappl",                 duree: "≈ 2 h 35",  prive: 975 },  // 182 km · avant 491 € → ×1,15/0,9
    { a: "v-munich",     s: "serfaus",               duree: "≈ 2 h 35",  prive: 625 },  // 183 km · avant 312 € → ×1,15/0,9
    { a: "v-munich",     s: "solden",                duree: "≈ 2 h 40",  prive: 650 },  // 191 km · avant 326 € → ×1,15/0,9
    { a: "v-munich",     s: "obergurgl",             duree: "≈ 2 h 55",  prive: 695 },  // 205 km · avant 349 € → ×1,15/0,9
    { a: "v-munich",     s: "mayrhofen",             duree: "≈ 2 h",     prive: 670 },  // 160 km · avant 336 € → ×1,15/0,9
    { a: "v-munich",     s: "hintertux",             duree: "≈ 2 h 20",  prive: 735 },  // 178 km · avant 367 € → ×1,15/0,9
    { a: "v-munich",     s: "kitzbuhel",             duree: "≈ 1 h 45",  prive: 570 },  // 128 km · avant 286 € → ×1,15/0,9
    { a: "v-munich",     s: "saalbach",              duree: "≈ 2 h 35",  prive: 780 },  // 193 km · avant 392 € → ×1,15/0,9
    { a: "v-munich",     s: "zell-am-see",           duree: "≈ 2 h 25",  prive: 625 },  // 183 km · avant 312 € → ×1,15/0,9
    { a: "v-munich",     s: "kaprun",                duree: "≈ 2 h 35",  prive: 610 },  // 178 km · avant 304 € → ×1,15/0,9
    { a: "v-munich",     s: "bad-gastein",           duree: "≈ 2 h 40",  prive: 905 },  // 228 km · avant 452 € → ×1,15/0,9
    { a: "v-innsbruck",  s: "davos",                 duree: "≈ 2 h 30",  prive: 600 },  // 176 km · avant 300 € → ×1,15/0,9
    { a: "v-innsbruck",  s: "st-moritz",             duree: "≈ 2 h 40",  prive: 640 },  // 188 km · avant 321 € → ×1,15/0,9
    { a: "v-innsbruck",  s: "laax",                  duree: "≈ 3 h 05",  prive: 805 },  // 237 km · avant 404 € → ×1,15/0,9
    { a: "v-innsbruck",  s: "livigno",               duree: "≈ 2 h 40",  prive: 615 },  // 182 km · avant 310 € → ×1,15/0,9
    { a: "v-innsbruck",  s: "madonna-di-campiglio",  duree: "≈ 3 h 10",  prive: 750 },  // 222 km · avant 377 € → ×1,15/0,9
    { a: "v-innsbruck",  s: "cortina",               duree: "≈ 2 h 25",  prive: 545 },  // 160 km · avant 273 € → ×1,15/0,9
    { a: "v-innsbruck",  s: "alta-badia",            duree: "≈ 2 h",     prive: 445 },  // 131 km · avant 223 € → ×1,15/0,9
    { a: "v-innsbruck",  s: "st-anton",              duree: "≈ 1 h 15",  prive: 390 },  // 98 km · avant 195 € → ×1,15/0,9
    { a: "v-innsbruck",  s: "lech",                  duree: "≈ 1 h 35",  prive: 400 },  // 117 km · avant 200 € → ×1,15/0,9
    { a: "v-innsbruck",  s: "ischgl",                duree: "≈ 1 h 25",  prive: 510 },  // 102 km · avant 253 € → ×1,15/0,9
    { a: "v-innsbruck",  s: "galtur",                duree: "≈ 1 h 35",  prive: 510 },  // 112 km · avant 253 € → ×1,15/0,9
    { a: "v-innsbruck",  s: "kappl",                 duree: "≈ 1 h 15",  prive: 315 },  // 93 km · avant 158 € → ×1,15/0,9
    { a: "v-innsbruck",  s: "serfaus",               duree: "≈ 1 h 15",  prive: 320 },  // 94 km · avant 161 € → ×1,15/0,9
    { a: "v-innsbruck",  s: "solden",                duree: "≈ 1 h 10",  prive: 515 },  // 86 km · avant 259 € → ×1,15/0,9
    { a: "v-innsbruck",  s: "obergurgl",             duree: "≈ 1 h 25",  prive: 335 },  // 99 km · avant 170 € → ×1,15/0,9
    { a: "v-innsbruck",  s: "mayrhofen",             duree: "≈ 1 h 05",  prive: 260 },  // 68 km · avant 130 € → ×1,15/0,9
    { a: "v-innsbruck",  s: "hintertux",             duree: "≈ 1 h 20",  prive: 295 },  // 87 km · avant 148 € → ×1,15/0,9
    { a: "v-innsbruck",  s: "kitzbuhel",             duree: "≈ 1 h 25",  prive: 335 },  // 92 km · avant 170 € → ×1,15/0,9
    { a: "v-innsbruck",  s: "saalbach",              duree: "≈ 2 h 25",  prive: 510 },  // 150 km · avant 255 € → ×1,15/0,9
    { a: "v-innsbruck",  s: "zell-am-see",           duree: "≈ 2 h 15",  prive: 475 },  // 140 km · avant 238 € → ×1,15/0,9
    { a: "v-innsbruck",  s: "kaprun",                duree: "≈ 2 h 15",  prive: 485 },  // 142 km · avant 243 € → ×1,15/0,9
    { a: "v-innsbruck",  s: "bad-gastein",           duree: "≈ 2 h 55",  prive: 665 },  // 188 km · avant 334 € → ×1,15/0,9
    { a: "v-salzbourg",  s: "cortina",               duree: "≈ 3 h 55",  prive: 915 },  // 269 km · avant 458 € → ×1,15/0,9
    { a: "v-salzbourg",  s: "st-anton",              duree: "≈ 3 h 15",  prive: 955 },  // 281 km · avant 478 € → ×1,15/0,9
    { a: "v-salzbourg",  s: "ischgl",                duree: "≈ 3 h 30",  prive: 970 },  // 285 km · avant 486 € → ×1,15/0,9
    { a: "v-salzbourg",  s: "galtur",                duree: "≈ 3 h 40",  prive: 1000 },  // 295 km · avant 502 € → ×1,15/0,9
    { a: "v-salzbourg",  s: "kappl",                 duree: "≈ 3 h 20",  prive: 940 },  // 276 km · avant 470 € → ×1,15/0,9
    { a: "v-salzbourg",  s: "serfaus",               duree: "≈ 3 h 20",  prive: 945 },  // 278 km · avant 472 € → ×1,15/0,9
    { a: "v-salzbourg",  s: "solden",                duree: "≈ 3 h 15",  prive: 915 },  // 269 km · avant 458 € → ×1,15/0,9
    { a: "v-salzbourg",  s: "obergurgl",             duree: "≈ 3 h 30",  prive: 960 },  // 283 km · avant 481 € → ×1,15/0,9
    { a: "v-salzbourg",  s: "mayrhofen",             duree: "≈ 2 h 10",  prive: 600 },  // 178 km · avant 303 € → ×1,15/0,9
    { a: "v-salzbourg",  s: "hintertux",             duree: "≈ 2 h 30",  prive: 670 },  // 197 km · avant 335 € → ×1,15/0,9
    { a: "v-salzbourg",  s: "kitzbuhel",             duree: "≈ 1 h 25",  prive: 275 },  // 81 km · avant 138 € → ×1,15/0,9
    { a: "v-salzbourg",  s: "saalbach",              duree: "≈ 1 h 35",  prive: 320 },  // 93 km · avant 159 € → ×1,15/0,9
    { a: "v-salzbourg",  s: "zell-am-see",           duree: "≈ 1 h 25",  prive: 460 },  // 83 km · avant 230 € → ×1,15/0,9
    { a: "v-salzbourg",  s: "kaprun",                duree: "≈ 1 h 30",  prive: 365 },  // 107 km · avant 182 € → ×1,15/0,9
    { a: "v-salzbourg",  s: "bad-gastein",           duree: "≈ 1 h 25",  prive: 345 }  // 102 km · avant 174 € → ×1,15/0,9
  ];

  /* Transferts entre deux stations : [station A, station B, durée, prix] (même prix dans les deux sens)
     Prix = (distance routière × 1,70 €/km, minimum 90 €) × 1,15 / 0,9, arrondi aux 5 € → minimum 115 € (CONFIG.prixMinimum) */
  const ENTRE_STATIONS = [
    ["chamonix", "megeve", "≈ 35 min", 180],
    ["chamonix", "avoriaz", "≈ 1 h 25", 280],
    ["chamonix", "morzine", "≈ 1 h 10", 235],
    ["chamonix", "la-clusaz", "≈ 1 h 10", 275],
    ["chamonix", "courchevel", "≈ 2 h", 400],
    ["chamonix", "meribel", "≈ 1 h 50", 375],
    ["chamonix", "val-thorens", "≈ 2 h 10", 440],
    ["chamonix", "la-plagne", "≈ 2 h 05", 430],
    ["chamonix", "les-menuires", "≈ 2 h", 415],
    ["chamonix", "la-tania", "≈ 1 h 50", 385],
    ["chamonix", "brides-les-bains", "≈ 1 h 40", 335],
    ["chamonix", "flaine", "≈ 1 h 05", 210],
    ["chamonix", "les-gets", "≈ 1 h", 210],
    ["chamonix", "chatel", "≈ 1 h 30", 295],
    ["chamonix", "abondance", "≈ 1 h 35", 320],
    ["chamonix", "combloux", "≈ 30 min", 180],
    ["chamonix", "chamrousse", "≈ 2 h 30", 585],
    ["chamonix", "verbier", "≈ 1 h 10", 210],
    ["chamonix", "zermatt", "≈ 2 h 10", 485],
    ["chamonix", "saas-fee", "≈ 2 h 05", 475],
    ["chamonix", "crans-montana", "≈ 1 h 35", 330],
    ["chamonix", "champery", "≈ 1 h 25", 275],
    ["chamonix", "champoussin", "≈ 1 h 45", 290],
    ["chamonix", "cervinia", "≈ 1 h 45", 375],
    ["chamonix", "champoluc", "≈ 1 h 50", 405],
    ["chamonix", "gressoney", "≈ 2 h 05", 475],
    ["chamonix", "la-thuile", "≈ 45 min", 180],
    ["chamonix", "aoste", "≈ 1 h", 195],
    ["chamonix", "sauze-doulx", "≈ 2 h 45", 640],
    ["megeve", "avoriaz", "≈ 1 h 25", 235],
    ["megeve", "morzine", "≈ 1 h 05", 195],
    ["megeve", "la-clusaz", "≈ 35 min", 180],
    ["megeve", "courchevel", "≈ 1 h 25", 290],
    ["megeve", "meribel", "≈ 1 h 15", 260],
    ["megeve", "val-thorens", "≈ 1 h 35", 330],
    ["megeve", "la-plagne", "≈ 1 h 30", 315],
    ["megeve", "tignes", "≈ 2 h", 400],
    ["megeve", "val-disere", "≈ 2 h 05", 405],
    ["megeve", "les-deux-alpes", "≈ 2 h 40", 625],
    ["megeve", "alpe-dhuez", "≈ 2 h 35", 610],
    ["megeve", "les-arcs", "≈ 1 h 50", 375],
    ["megeve", "les-menuires", "≈ 1 h 25", 295],
    ["megeve", "la-tania", "≈ 1 h 15", 265],
    ["megeve", "brides-les-bains", "≈ 1 h 05", 225],
    ["megeve", "flaine", "≈ 1 h", 180],
    ["megeve", "les-gets", "≈ 55 min", 180],
    ["megeve", "chatel", "≈ 1 h 50", 315],
    ["megeve", "abondance", "≈ 1 h 35", 275],
    ["megeve", "chamrousse", "≈ 1 h 55", 470],
    ["megeve", "serre-chevalier", "≈ 3 h 50", 650],
    ["megeve", "montgenevre", "≈ 2 h 25", 570],
    ["megeve", "verbier", "≈ 1 h 45", 320],
    ["megeve", "zermatt", "≈ 2 h 40", 595],
    ["megeve", "saas-fee", "≈ 2 h 40", 585],
    ["megeve", "crans-montana", "≈ 2 h 10", 445],
    ["megeve", "champery", "≈ 1 h 55", 390],
    ["megeve", "champoussin", "≈ 2 h 20", 400],
    ["megeve", "cervinia", "≈ 2 h 10", 475],
    ["megeve", "champoluc", "≈ 2 h 15", 510],
    ["megeve", "gressoney", "≈ 2 h 35", 580],
    ["megeve", "la-thuile", "≈ 1 h 15", 225],
    ["megeve", "aoste", "≈ 1 h 30", 295],
    ["megeve", "sestriere", "≈ 2 h 25", 580],
    ["megeve", "sauze-doulx", "≈ 2 h 10", 525],
    ["avoriaz", "la-clusaz", "≈ 1 h 30", 260],
    ["avoriaz", "courchevel", "≈ 2 h 45", 525],
    ["avoriaz", "meribel", "≈ 2 h 40", 490],
    ["avoriaz", "val-thorens", "≈ 3 h", 565],
    ["avoriaz", "la-plagne", "≈ 2 h 55", 555],
    ["avoriaz", "tignes", "≈ 3 h 25", 635],
    ["avoriaz", "val-disere", "≈ 3 h 30", 640],
    ["avoriaz", "les-arcs", "≈ 3 h 10", 610],
    ["avoriaz", "les-menuires", "≈ 2 h 50", 530],
    ["avoriaz", "la-tania", "≈ 2 h 40", 500],
    ["avoriaz", "brides-les-bains", "≈ 2 h 25", 460],
    ["avoriaz", "flaine", "≈ 1 h 20", 210],
    ["avoriaz", "les-gets", "≈ 30 min", 180],
    ["avoriaz", "chatel", "≈ 1 h 10", 180],
    ["avoriaz", "abondance", "≈ 55 min", 180],
    ["avoriaz", "combloux", "≈ 1 h 20", 220],
    ["avoriaz", "verbier", "≈ 2 h 20", 420],
    ["avoriaz", "zermatt", "≈ 3 h 10", 655],
    ["avoriaz", "saas-fee", "≈ 3 h 05", 650],
    ["avoriaz", "crans-montana", "≈ 2 h 35", 500],
    ["avoriaz", "champery", "≈ 1 h 35", 240],
    ["avoriaz", "champoussin", "≈ 1 h 40", 225],
    ["avoriaz", "cervinia", "≈ 3 h 05", 640],
    ["avoriaz", "champoluc", "≈ 3 h 10", 670],
    ["avoriaz", "la-thuile", "≈ 2 h 10", 390],
    ["avoriaz", "aoste", "≈ 2 h 20", 460],
    ["morzine", "la-clusaz", "≈ 1 h 10", 220],
    ["morzine", "courchevel", "≈ 2 h 30", 475],
    ["morzine", "meribel", "≈ 2 h 20", 455],
    ["morzine", "val-thorens", "≈ 2 h 40", 515],
    ["morzine", "la-plagne", "≈ 2 h 35", 510],
    ["morzine", "tignes", "≈ 3 h 05", 585],
    ["morzine", "val-disere", "≈ 3 h 10", 595],
    ["morzine", "les-arcs", "≈ 2 h 55", 565],
    ["morzine", "les-menuires", "≈ 2 h 30", 485],
    ["morzine", "la-tania", "≈ 2 h 20", 460],
    ["morzine", "brides-les-bains", "≈ 2 h 10", 415],
    ["morzine", "flaine", "≈ 1 h 05", 180],
    ["morzine", "chatel", "≈ 50 min", 180],
    ["morzine", "abondance", "≈ 35 min", 180],
    ["morzine", "combloux", "≈ 1 h", 180],
    ["morzine", "verbier", "≈ 2 h", 385],
    ["morzine", "zermatt", "≈ 2 h 50", 610],
    ["morzine", "saas-fee", "≈ 2 h 45", 600],
    ["morzine", "crans-montana", "≈ 2 h 15", 460],
    ["morzine", "champery", "≈ 1 h 15", 195],
    ["morzine", "champoussin", "≈ 1 h 20", 190],
    ["morzine", "cervinia", "≈ 2 h 45", 595],
    ["morzine", "champoluc", "≈ 2 h 50", 625],
    ["morzine", "la-thuile", "≈ 1 h 50", 345],
    ["morzine", "aoste", "≈ 2 h", 415],
    ["la-clusaz", "courchevel", "≈ 1 h 35", 320],
    ["la-clusaz", "meribel", "≈ 1 h 25", 290],
    ["la-clusaz", "val-thorens", "≈ 1 h 45", 360],
    ["la-clusaz", "la-plagne", "≈ 1 h 40", 345],
    ["la-clusaz", "tignes", "≈ 2 h 10", 430],
    ["la-clusaz", "val-disere", "≈ 2 h 15", 440],
    ["la-clusaz", "les-arcs", "≈ 2 h", 405],
    ["la-clusaz", "les-menuires", "≈ 1 h 35", 330],
    ["la-clusaz", "la-tania", "≈ 1 h 25", 295],
    ["la-clusaz", "brides-les-bains", "≈ 1 h 15", 260],
    ["la-clusaz", "flaine", "≈ 1 h 15", 235],
    ["la-clusaz", "les-gets", "≈ 1 h 05", 195],
    ["la-clusaz", "chatel", "≈ 1 h 50", 365],
    ["la-clusaz", "abondance", "≈ 1 h 35", 330],
    ["la-clusaz", "combloux", "≈ 45 min", 180],
    ["la-clusaz", "chamrousse", "≈ 2 h 10", 500],
    ["la-clusaz", "serre-chevalier", "≈ 4 h", 680],
    ["la-clusaz", "montgenevre", "≈ 2 h 35", 600],
    ["la-clusaz", "verbier", "≈ 2 h 20", 475],
    ["la-clusaz", "crans-montana", "≈ 2 h 40", 600],
    ["la-clusaz", "champery", "≈ 2 h 15", 430],
    ["la-clusaz", "champoussin", "≈ 2 h 25", 420],
    ["la-clusaz", "cervinia", "≈ 2 h 45", 625],
    ["la-clusaz", "champoluc", "≈ 2 h 50", 665],
    ["la-clusaz", "la-thuile", "≈ 1 h 50", 385],
    ["la-clusaz", "aoste", "≈ 2 h 05", 455],
    ["la-clusaz", "sestriere", "≈ 2 h 35", 610],
    ["la-clusaz", "sauze-doulx", "≈ 2 h 20", 555],
    ["courchevel", "meribel", "≈ 25 min", 180],
    ["courchevel", "val-thorens", "≈ 1 h 05", 180],
    ["courchevel", "la-plagne", "≈ 1 h", 195],
    ["courchevel", "tignes", "≈ 1 h 30", 275],
    ["courchevel", "val-disere", "≈ 1 h 35", 280],
    ["courchevel", "les-deux-alpes", "≈ 2 h 50", 670],
    ["courchevel", "alpe-dhuez", "≈ 2 h 45", 665],
    ["courchevel", "les-arcs", "≈ 1 h 20", 250],
    ["courchevel", "les-menuires", "≈ 55 min", 180],
    ["courchevel", "brides-les-bains", "≈ 20 min", 180],
    ["courchevel", "flaine", "≈ 2 h 25", 455],
    ["courchevel", "les-gets", "≈ 2 h 20", 455],
    ["courchevel", "chatel", "≈ 3 h 10", 595],
    ["courchevel", "abondance", "≈ 2 h 55", 555],
    ["courchevel", "combloux", "≈ 1 h 30", 295],
    ["courchevel", "chamrousse", "≈ 2 h 10", 525],
    ["courchevel", "montgenevre", "≈ 2 h 35", 615],
    ["courchevel", "verbier", "≈ 3 h 05", 600],
    ["courchevel", "champery", "≈ 3 h 15", 665],
    ["courchevel", "aoste", "≈ 2 h 50", 570],
    ["courchevel", "sestriere", "≈ 2 h 35", 625],
    ["courchevel", "sauze-doulx", "≈ 2 h 20", 580],
    ["meribel", "val-thorens", "≈ 55 min", 180],
    ["meribel", "la-plagne", "≈ 55 min", 180],
    ["meribel", "tignes", "≈ 1 h 20", 250],
    ["meribel", "val-disere", "≈ 1 h 30", 260],
    ["meribel", "les-deux-alpes", "≈ 2 h 40", 650],
    ["meribel", "alpe-dhuez", "≈ 2 h 40", 640],
    ["meribel", "les-arcs", "≈ 1 h 10", 225],
    ["meribel", "les-menuires", "≈ 45 min", 180],
    ["meribel", "flaine", "≈ 2 h 15", 420],
    ["meribel", "les-gets", "≈ 2 h 10", 420],
    ["meribel", "chatel", "≈ 3 h 05", 570],
    ["meribel", "abondance", "≈ 2 h 50", 530],
    ["meribel", "combloux", "≈ 1 h 20", 280],
    ["meribel", "chamrousse", "≈ 2 h", 500],
    ["meribel", "serre-chevalier", "≈ 3 h 55", 670],
    ["meribel", "montgenevre", "≈ 2 h 25", 595],
    ["meribel", "verbier", "≈ 3 h", 580],
    ["meribel", "champery", "≈ 3 h 10", 640],
    ["meribel", "champoussin", "≈ 3 h 30", 655],
    ["meribel", "aoste", "≈ 2 h 40", 545],
    ["meribel", "sestriere", "≈ 2 h 25", 600],
    ["meribel", "sauze-doulx", "≈ 2 h 15", 555],
    ["val-thorens", "la-plagne", "≈ 1 h 15", 235],
    ["val-thorens", "tignes", "≈ 1 h 45", 320],
    ["val-thorens", "val-disere", "≈ 1 h 50", 330],
    ["val-thorens", "les-arcs", "≈ 1 h 30", 295],
    ["val-thorens", "la-tania", "≈ 55 min", 180],
    ["val-thorens", "brides-les-bains", "≈ 45 min", 180],
    ["val-thorens", "flaine", "≈ 2 h 35", 490],
    ["val-thorens", "les-gets", "≈ 2 h 30", 490],
    ["val-thorens", "chatel", "≈ 3 h 25", 640],
    ["val-thorens", "abondance", "≈ 3 h 05", 600],
    ["val-thorens", "combloux", "≈ 1 h 40", 345],
    ["val-thorens", "chamrousse", "≈ 2 h 20", 570],
    ["val-thorens", "montgenevre", "≈ 2 h 45", 665],
    ["val-thorens", "verbier", "≈ 3 h 15", 650],
    ["val-thorens", "aoste", "≈ 3 h", 615],
    ["val-thorens", "sestriere", "≈ 2 h 45", 670],
    ["val-thorens", "sauze-doulx", "≈ 2 h 35", 615],
    ["la-plagne", "tignes", "≈ 1 h 05", 195],
    ["la-plagne", "val-disere", "≈ 1 h 10", 205],
    ["la-plagne", "les-arcs", "≈ 55 min", 180],
    ["la-plagne", "les-menuires", "≈ 1 h 05", 210],
    ["la-plagne", "la-tania", "≈ 55 min", 180],
    ["la-plagne", "brides-les-bains", "≈ 40 min", 180],
    ["la-plagne", "flaine", "≈ 2 h 30", 475],
    ["la-plagne", "les-gets", "≈ 2 h 25", 475],
    ["la-plagne", "chatel", "≈ 3 h 20", 625],
    ["la-plagne", "abondance", "≈ 3 h 05", 585],
    ["la-plagne", "combloux", "≈ 1 h 40", 330],
    ["la-plagne", "chamrousse", "≈ 2 h 15", 555],
    ["la-plagne", "montgenevre", "≈ 2 h 45", 650],
    ["la-plagne", "verbier", "≈ 3 h 15", 635],
    ["la-plagne", "sestriere", "≈ 2 h 40", 655],
    ["la-plagne", "sauze-doulx", "≈ 2 h 30", 610],
    ["tignes", "les-arcs", "≈ 55 min", 180],
    ["tignes", "les-menuires", "≈ 1 h 35", 290],
    ["tignes", "la-tania", "≈ 1 h 25", 260],
    ["tignes", "brides-les-bains", "≈ 1 h 10", 220],
    ["tignes", "flaine", "≈ 3 h", 565],
    ["tignes", "les-gets", "≈ 2 h 55", 565],
    ["tignes", "combloux", "≈ 2 h 05", 415],
    ["tignes", "chamrousse", "≈ 2 h 45", 640],
    ["val-disere", "les-arcs", "≈ 1 h", 180],
    ["val-disere", "les-menuires", "≈ 1 h 40", 295],
    ["val-disere", "la-tania", "≈ 1 h 30", 260],
    ["val-disere", "brides-les-bains", "≈ 1 h 15", 220],
    ["val-disere", "flaine", "≈ 3 h 05", 570],
    ["val-disere", "les-gets", "≈ 3 h", 570],
    ["val-disere", "combloux", "≈ 2 h 15", 420],
    ["val-disere", "chamrousse", "≈ 2 h 50", 650],
    ["les-deux-alpes", "alpe-dhuez", "≈ 40 min", 180],
    ["les-deux-alpes", "la-tania", "≈ 2 h 40", 655],
    ["les-deux-alpes", "brides-les-bains", "≈ 2 h 30", 610],
    ["les-deux-alpes", "combloux", "≈ 2 h 45", 640],
    ["les-deux-alpes", "chamrousse", "≈ 1 h 10", 210],
    ["les-deux-alpes", "serre-chevalier", "≈ 2 h 20", 250],
    ["les-deux-alpes", "montgenevre", "≈ 1 h 20", 250],
    ["les-deux-alpes", "sestriere", "≈ 1 h 45", 320],
    ["les-deux-alpes", "sauze-doulx", "≈ 1 h 50", 330],
    ["alpe-dhuez", "les-menuires", "≈ 2 h 45", 670],
    ["alpe-dhuez", "la-tania", "≈ 2 h 35", 640],
    ["alpe-dhuez", "brides-les-bains", "≈ 2 h 25", 600],
    ["alpe-dhuez", "combloux", "≈ 2 h 40", 625],
    ["alpe-dhuez", "chamrousse", "≈ 1 h 05", 195],
    ["alpe-dhuez", "serre-chevalier", "≈ 2 h 35", 305],
    ["alpe-dhuez", "montgenevre", "≈ 1 h 35", 315],
    ["alpe-dhuez", "sestriere", "≈ 2 h", 385],
    ["alpe-dhuez", "sauze-doulx", "≈ 2 h 10", 390],
    ["les-arcs", "les-menuires", "≈ 1 h 25", 265],
    ["les-arcs", "la-tania", "≈ 1 h 10", 235],
    ["les-arcs", "brides-les-bains", "≈ 1 h", 195],
    ["les-arcs", "flaine", "≈ 2 h 50", 540],
    ["les-arcs", "les-gets", "≈ 2 h 45", 540],
    ["les-arcs", "abondance", "≈ 3 h 20", 650],
    ["les-arcs", "combloux", "≈ 1 h 55", 390],
    ["les-arcs", "chamrousse", "≈ 2 h 35", 615],
    ["les-arcs", "sauze-doulx", "≈ 2 h 45", 665],
    ["les-menuires", "la-tania", "≈ 50 min", 180],
    ["les-menuires", "brides-les-bains", "≈ 35 min", 180],
    ["les-menuires", "flaine", "≈ 2 h 25", 460],
    ["les-menuires", "les-gets", "≈ 2 h 20", 460],
    ["les-menuires", "chatel", "≈ 3 h 15", 610],
    ["les-menuires", "abondance", "≈ 3 h", 570],
    ["les-menuires", "combloux", "≈ 1 h 35", 315],
    ["les-menuires", "chamrousse", "≈ 2 h 10", 540],
    ["les-menuires", "montgenevre", "≈ 2 h 40", 635],
    ["les-menuires", "verbier", "≈ 3 h 10", 615],
    ["les-menuires", "champery", "≈ 3 h 20", 680],
    ["les-menuires", "aoste", "≈ 2 h 55", 585],
    ["les-menuires", "sestriere", "≈ 2 h 35", 640],
    ["les-menuires", "sauze-doulx", "≈ 2 h 25", 585],
    ["la-tania", "flaine", "≈ 2 h 15", 430],
    ["la-tania", "les-gets", "≈ 2 h 10", 430],
    ["la-tania", "chatel", "≈ 3 h 05", 580],
    ["la-tania", "abondance", "≈ 2 h 50", 540],
    ["la-tania", "combloux", "≈ 1 h 25", 280],
    ["la-tania", "chamrousse", "≈ 2 h", 510],
    ["la-tania", "montgenevre", "≈ 2 h 30", 600],
    ["la-tania", "verbier", "≈ 3 h", 585],
    ["la-tania", "champery", "≈ 3 h 10", 650],
    ["la-tania", "champoussin", "≈ 3 h 35", 665],
    ["la-tania", "aoste", "≈ 2 h 45", 555],
    ["la-tania", "sestriere", "≈ 2 h 30", 610],
    ["la-tania", "sauze-doulx", "≈ 2 h 15", 565],
    ["brides-les-bains", "flaine", "≈ 2 h 05", 390],
    ["brides-les-bains", "les-gets", "≈ 2 h", 390],
    ["brides-les-bains", "chatel", "≈ 2 h 50", 530],
    ["brides-les-bains", "abondance", "≈ 2 h 35", 500],
    ["brides-les-bains", "combloux", "≈ 1 h 10", 240],
    ["brides-les-bains", "chamrousse", "≈ 1 h 50", 460],
    ["brides-les-bains", "serre-chevalier", "≈ 3 h 40", 640],
    ["brides-les-bains", "montgenevre", "≈ 2 h 15", 565],
    ["brides-les-bains", "verbier", "≈ 2 h 45", 540],
    ["brides-les-bains", "crans-montana", "≈ 3 h 10", 665],
    ["brides-les-bains", "champery", "≈ 3 h", 610],
    ["brides-les-bains", "champoussin", "≈ 3 h 20", 615],
    ["brides-les-bains", "aoste", "≈ 2 h 30", 515],
    ["brides-les-bains", "sestriere", "≈ 2 h 15", 570],
    ["brides-les-bains", "sauze-doulx", "≈ 2 h", 515],
    ["flaine", "les-gets", "≈ 55 min", 180],
    ["flaine", "chatel", "≈ 1 h 50", 290],
    ["flaine", "abondance", "≈ 1 h 30", 250],
    ["flaine", "combloux", "≈ 55 min", 180],
    ["flaine", "verbier", "≈ 2 h 15", 415],
    ["flaine", "saas-fee", "≈ 3 h 10", 680],
    ["flaine", "crans-montana", "≈ 2 h 40", 540],
    ["flaine", "champery", "≈ 2 h 15", 350],
    ["flaine", "champoussin", "≈ 2 h 20", 335],
    ["flaine", "cervinia", "≈ 2 h 40", 570],
    ["flaine", "champoluc", "≈ 2 h 45", 600],
    ["flaine", "gressoney", "≈ 3 h 05", 670],
    ["flaine", "la-thuile", "≈ 1 h 45", 320],
    ["flaine", "aoste", "≈ 2 h", 390],
    ["les-gets", "chatel", "≈ 55 min", 180],
    ["les-gets", "abondance", "≈ 40 min", 180],
    ["les-gets", "combloux", "≈ 50 min", 180],
    ["les-gets", "verbier", "≈ 2 h 05", 400],
    ["les-gets", "zermatt", "≈ 2 h 55", 625],
    ["les-gets", "saas-fee", "≈ 2 h 50", 615],
    ["les-gets", "crans-montana", "≈ 2 h 20", 475],
    ["les-gets", "champery", "≈ 1 h 20", 210],
    ["les-gets", "champoussin", "≈ 1 h 25", 205],
    ["les-gets", "cervinia", "≈ 2 h 40", 570],
    ["les-gets", "champoluc", "≈ 2 h 40", 600],
    ["les-gets", "gressoney", "≈ 3 h", 670],
    ["les-gets", "la-thuile", "≈ 1 h 40", 320],
    ["les-gets", "aoste", "≈ 1 h 55", 390],
    ["chatel", "combloux", "≈ 1 h 45", 295],
    ["chatel", "verbier", "≈ 1 h 10", 250],
    ["chatel", "zermatt", "≈ 2 h", 485],
    ["chatel", "saas-fee", "≈ 2 h", 470],
    ["chatel", "crans-montana", "≈ 1 h 25", 330],
    ["chatel", "champery", "≈ 30 min", 180],
    ["chatel", "champoussin", "≈ 35 min", 180],
    ["chatel", "lauterbrunnen", "≈ 2 h 35", 670],
    ["chatel", "cervinia", "≈ 3 h", 595],
    ["chatel", "champoluc", "≈ 3 h", 625],
    ["chatel", "la-thuile", "≈ 2 h 15", 430],
    ["chatel", "aoste", "≈ 2 h 05", 415],
    ["abondance", "combloux", "≈ 1 h 30", 260],
    ["abondance", "verbier", "≈ 1 h 25", 290],
    ["abondance", "zermatt", "≈ 2 h 15", 525],
    ["abondance", "saas-fee", "≈ 2 h 15", 510],
    ["abondance", "crans-montana", "≈ 1 h 40", 365],
    ["abondance", "champery", "≈ 40 min", 180],
    ["abondance", "champoussin", "≈ 50 min", 180],
    ["abondance", "cervinia", "≈ 3 h 10", 625],
    ["abondance", "champoluc", "≈ 3 h 15", 665],
    ["abondance", "la-thuile", "≈ 2 h 20", 430],
    ["abondance", "aoste", "≈ 2 h 20", 455],
    ["combloux", "chamrousse", "≈ 2 h 05", 490],
    ["combloux", "serre-chevalier", "≈ 3 h 55", 665],
    ["combloux", "montgenevre", "≈ 2 h 30", 585],
    ["combloux", "verbier", "≈ 1 h 40", 315],
    ["combloux", "zermatt", "≈ 2 h 40", 585],
    ["combloux", "saas-fee", "≈ 2 h 35", 580],
    ["combloux", "crans-montana", "≈ 2 h 05", 430],
    ["combloux", "champery", "≈ 1 h 50", 375],
    ["combloux", "champoussin", "≈ 2 h 15", 390],
    ["combloux", "cervinia", "≈ 2 h 10", 460],
    ["combloux", "champoluc", "≈ 2 h 10", 500],
    ["combloux", "gressoney", "≈ 2 h 30", 570],
    ["combloux", "la-thuile", "≈ 1 h 10", 220],
    ["combloux", "aoste", "≈ 1 h 25", 280],
    ["combloux", "sestriere", "≈ 2 h 30", 595],
    ["combloux", "sauze-doulx", "≈ 2 h 20", 540],
    ["chamrousse", "serre-chevalier", "≈ 3 h 10", 405],
    ["chamrousse", "montgenevre", "≈ 2 h 10", 415],
    ["chamrousse", "sestriere", "≈ 2 h 35", 475],
    ["chamrousse", "sauze-doulx", "≈ 2 h 30", 635],
    ["serre-chevalier", "montgenevre", "≈ 1 h 30", 180],
    ["serre-chevalier", "sestriere", "≈ 1 h 55", 180],
    ["serre-chevalier", "sauze-doulx", "≈ 2 h", 180],
    ["montgenevre", "champoluc", "≈ 2 h 45", 665],
    ["montgenevre", "gressoney", "≈ 2 h 45", 650],
    ["montgenevre", "sestriere", "≈ 25 min", 180],
    ["montgenevre", "sauze-doulx", "≈ 35 min", 180],
    ["verbier", "zermatt", "≈ 1 h 50", 430],
    ["verbier", "saas-fee", "≈ 1 h 50", 415],
    ["verbier", "crans-montana", "≈ 1 h 15", 275],
    ["verbier", "champery", "≈ 1 h 05", 220],
    ["verbier", "champoussin", "≈ 1 h 25", 235],
    ["verbier", "cervinia", "≈ 2 h 20", 440],
    ["verbier", "champoluc", "≈ 2 h 25", 470],
    ["verbier", "gressoney", "≈ 2 h 40", 540],
    ["verbier", "la-thuile", "≈ 1 h 55", 335],
    ["verbier", "aoste", "≈ 1 h 25", 260],
    ["zermatt", "saas-fee", "≈ 45 min", 180],
    ["zermatt", "crans-montana", "≈ 1 h 15", 240],
    ["zermatt", "champery", "≈ 1 h 55", 455],
    ["zermatt", "champoussin", "≈ 2 h 15", 470],
    ["zermatt", "la-thuile", "≈ 2 h 55", 610],
    ["zermatt", "aoste", "≈ 2 h 45", 595],
    ["saas-fee", "crans-montana", "≈ 1 h 15", 225],
    ["saas-fee", "champery", "≈ 1 h 50", 440],
    ["saas-fee", "champoussin", "≈ 2 h 15", 455],
    ["saas-fee", "la-thuile", "≈ 2 h 55", 600],
    ["saas-fee", "aoste", "≈ 2 h 45", 580],
    ["crans-montana", "champery", "≈ 1 h 20", 290],
    ["crans-montana", "champoussin", "≈ 1 h 40", 295],
    ["crans-montana", "cervinia", "≈ 3 h", 610],
    ["crans-montana", "champoluc", "≈ 3 h 05", 640],
    ["crans-montana", "la-thuile", "≈ 2 h 20", 445],
    ["crans-montana", "aoste", "≈ 2 h 10", 430],
    ["champery", "champoussin", "≈ 35 min", 180],
    ["champery", "grindelwald", "≈ 2 h 35", 680],
    ["champery", "lauterbrunnen", "≈ 2 h 25", 650],
    ["champery", "cervinia", "≈ 2 h 50", 570],
    ["champery", "champoluc", "≈ 2 h 55", 600],
    ["champery", "gressoney", "≈ 3 h 10", 670],
    ["champery", "la-thuile", "≈ 2 h 10", 405],
    ["champery", "aoste", "≈ 1 h 55", 390],
    ["champoussin", "lauterbrunnen", "≈ 2 h 50", 665],
    ["champoussin", "cervinia", "≈ 3 h 10", 580],
    ["champoussin", "champoluc", "≈ 3 h 15", 615],
    ["champoussin", "la-thuile", "≈ 2 h 30", 420],
    ["champoussin", "aoste", "≈ 2 h 20", 400],
    ["grindelwald", "lauterbrunnen", "≈ 20 min", 180],
    ["davos", "st-moritz", "≈ 1 h 10", 235],
    ["davos", "laax", "≈ 1 h 15", 280],
    ["davos", "livigno", "≈ 1 h 10", 210],
    ["davos", "st-anton", "≈ 2 h 05", 455],
    ["davos", "lech", "≈ 2 h 15", 510],
    ["davos", "ischgl", "≈ 2 h 15", 460],
    ["davos", "galtur", "≈ 2 h 25", 490],
    ["davos", "kappl", "≈ 2 h 05", 430],
    ["davos", "serfaus", "≈ 1 h 40", 345],
    ["davos", "solden", "≈ 2 h 35", 565],
    ["davos", "obergurgl", "≈ 2 h 50", 610],
    ["st-moritz", "laax", "≈ 1 h 30", 315],
    ["st-moritz", "bormio", "≈ 1 h 35", 320],
    ["st-moritz", "madonna-di-campiglio", "≈ 3 h 05", 555],
    ["st-moritz", "st-anton", "≈ 2 h 20", 490],
    ["st-moritz", "lech", "≈ 2 h 40", 555],
    ["st-moritz", "ischgl", "≈ 2 h 30", 510],
    ["st-moritz", "galtur", "≈ 2 h 40", 540],
    ["st-moritz", "kappl", "≈ 2 h 20", 475],
    ["st-moritz", "serfaus", "≈ 1 h 50", 390],
    ["st-moritz", "solden", "≈ 2 h 45", 610],
    ["st-moritz", "obergurgl", "≈ 3 h", 655],
    ["laax", "livigno", "≈ 2 h 25", 515],
    ["laax", "st-anton", "≈ 2 h", 490],
    ["laax", "lech", "≈ 2 h", 485],
    ["laax", "ischgl", "≈ 2 h 35", 615],
    ["laax", "galtur", "≈ 2 h 45", 655],
    ["laax", "kappl", "≈ 2 h 25", 585],
    ["laax", "serfaus", "≈ 2 h 40", 650],
    ["cervinia", "champoluc", "≈ 1 h 10", 235],
    ["cervinia", "gressoney", "≈ 1 h 30", 295],
    ["cervinia", "la-thuile", "≈ 1 h 35", 320],
    ["cervinia", "aoste", "≈ 55 min", 190],
    ["cervinia", "sauze-doulx", "≈ 2 h 40", 665],
    ["champoluc", "gressoney", "≈ 1 h 25", 265],
    ["champoluc", "la-thuile", "≈ 1 h 40", 360],
    ["champoluc", "aoste", "≈ 1 h 05", 225],
    ["champoluc", "sestriere", "≈ 2 h 45", 680],
    ["champoluc", "sauze-doulx", "≈ 2 h 30", 625],
    ["gressoney", "la-thuile", "≈ 1 h 55", 420],
    ["gressoney", "aoste", "≈ 1 h 20", 290],
    ["gressoney", "sestriere", "≈ 2 h 45", 655],
    ["gressoney", "sauze-doulx", "≈ 2 h 35", 600],
    ["la-thuile", "aoste", "≈ 50 min", 180],
    ["aoste", "sauze-doulx", "≈ 2 h 30", 650],
    ["sestriere", "sauze-doulx", "≈ 30 min", 180],
    ["livigno", "bormio", "≈ 50 min", 180],
    ["livigno", "st-anton", "≈ 2 h 15", 470],
    ["livigno", "lech", "≈ 2 h 40", 530],
    ["livigno", "ischgl", "≈ 2 h 30", 485],
    ["livigno", "galtur", "≈ 2 h 40", 515],
    ["livigno", "kappl", "≈ 2 h 15", 455],
    ["livigno", "serfaus", "≈ 1 h 50", 365],
    ["livigno", "solden", "≈ 2 h 45", 585],
    ["livigno", "obergurgl", "≈ 3 h", 635],
    ["bormio", "madonna-di-campiglio", "≈ 2 h 15", 400],
    ["madonna-di-campiglio", "cortina", "≈ 3 h 30", 650],
    ["madonna-di-campiglio", "alta-badia", "≈ 2 h 55", 525],
    ["cortina", "alta-badia", "≈ 40 min", 180],
    ["cortina", "kitzbuhel", "≈ 2 h 40", 580],
    ["cortina", "saalbach", "≈ 2 h 55", 640],
    ["cortina", "zell-am-see", "≈ 2 h 40", 580],
    ["cortina", "kaprun", "≈ 2 h 35", 565],
    ["alta-badia", "mayrhofen", "≈ 2 h 50", 665],
    ["alta-badia", "kaprun", "≈ 3 h 05", 670],
    ["st-anton", "lech", "≈ 25 min", 180],
    ["st-anton", "ischgl", "≈ 45 min", 180],
    ["st-anton", "galtur", "≈ 55 min", 180],
    ["st-anton", "kappl", "≈ 35 min", 180],
    ["st-anton", "serfaus", "≈ 50 min", 180],
    ["st-anton", "solden", "≈ 1 h 20", 295],
    ["st-anton", "obergurgl", "≈ 1 h 30", 345],
    ["st-anton", "mayrhofen", "≈ 2 h 10", 565],
    ["st-anton", "hintertux", "≈ 2 h 25", 625],
    ["st-anton", "kitzbuhel", "≈ 2 h 30", 640],
    ["lech", "ischgl", "≈ 1 h 10", 220],
    ["lech", "galtur", "≈ 1 h 20", 250],
    ["lech", "kappl", "≈ 1 h", 190],
    ["lech", "serfaus", "≈ 1 h 15", 240],
    ["lech", "solden", "≈ 1 h 45", 365],
    ["lech", "obergurgl", "≈ 1 h 55", 415],
    ["lech", "mayrhofen", "≈ 2 h 30", 625],
    ["ischgl", "serfaus", "≈ 1 h", 190],
    ["ischgl", "solden", "≈ 1 h 30", 315],
    ["ischgl", "obergurgl", "≈ 1 h 45", 360],
    ["ischgl", "mayrhofen", "≈ 2 h 20", 570],
    ["ischgl", "hintertux", "≈ 2 h 40", 640],
    ["ischgl", "kitzbuhel", "≈ 2 h 40", 655],
    ["galtur", "kappl", "≈ 20 min", 180],
    ["galtur", "serfaus", "≈ 1 h 10", 220],
    ["galtur", "solden", "≈ 1 h 40", 345],
    ["galtur", "obergurgl", "≈ 1 h 55", 390],
    ["galtur", "mayrhofen", "≈ 2 h 30", 610],
    ["galtur", "hintertux", "≈ 2 h 50", 670],
    ["kappl", "serfaus", "≈ 50 min", 180],
    ["kappl", "solden", "≈ 1 h 20", 280],
    ["kappl", "obergurgl", "≈ 1 h 30", 330],
    ["kappl", "mayrhofen", "≈ 2 h 10", 545],
    ["kappl", "hintertux", "≈ 2 h 25", 600],
    ["kappl", "kitzbuhel", "≈ 2 h 30", 625],
    ["serfaus", "solden", "≈ 1 h 20", 290],
    ["serfaus", "obergurgl", "≈ 1 h 35", 335],
    ["serfaus", "mayrhofen", "≈ 2 h 10", 545],
    ["serfaus", "hintertux", "≈ 2 h 30", 610],
    ["serfaus", "kitzbuhel", "≈ 2 h 30", 625],
    ["solden", "mayrhofen", "≈ 2 h 10", 515],
    ["solden", "hintertux", "≈ 2 h 25", 580],
    ["solden", "kitzbuhel", "≈ 2 h 30", 595],
    ["obergurgl", "mayrhofen", "≈ 2 h 20", 565],
    ["obergurgl", "hintertux", "≈ 2 h 40", 625],
    ["obergurgl", "kitzbuhel", "≈ 2 h 45", 650],
    ["mayrhofen", "hintertux", "≈ 25 min", 180],
    ["mayrhofen", "kitzbuhel", "≈ 1 h 25", 290],
    ["mayrhofen", "saalbach", "≈ 2 h", 390],
    ["mayrhofen", "zell-am-see", "≈ 1 h 40", 335],
    ["mayrhofen", "kaprun", "≈ 1 h 35", 320],
    ["mayrhofen", "bad-gastein", "≈ 2 h 20", 475],
    ["hintertux", "kitzbuhel", "≈ 1 h 45", 350],
    ["hintertux", "saalbach", "≈ 2 h 20", 460],
    ["hintertux", "zell-am-see", "≈ 2 h", 400],
    ["hintertux", "kaprun", "≈ 1 h 55", 385],
    ["hintertux", "bad-gastein", "≈ 2 h 40", 540],
    ["kitzbuhel", "saalbach", "≈ 1 h 15", 250],
    ["kitzbuhel", "zell-am-see", "≈ 55 min", 190],
    ["kitzbuhel", "kaprun", "≈ 50 min", 180],
    ["kitzbuhel", "bad-gastein", "≈ 1 h 35", 330],
    ["saalbach", "zell-am-see", "≈ 20 min", 180],
    ["saalbach", "kaprun", "≈ 30 min", 180],
    ["saalbach", "bad-gastein", "≈ 1 h 05", 225],
    ["zell-am-see", "bad-gastein", "≈ 50 min", 180],
    ["kaprun", "bad-gastein", "≈ 50 min", 180]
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

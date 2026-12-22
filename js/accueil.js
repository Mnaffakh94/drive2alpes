/* ===== Page d'accueil : calculateur rapide + cartes des stations ===== */

remplirDeparts($("aeroport"));
for (let i = 1; i <= CONFIG.placesMax; i++) $("passagers").add(new Option(String(i), i));
$("passagers").value = 2;
const demain = TARIFS.demainParis();
$("date-aller").min = $("date-retour").min = demain;

function remplirStations() {
  const a = $("aeroport").value, avant = $("station").value;
  $("station").innerHTML = "";
  TRAJETS.filter(x => x.a === a)
    .sort((x, y) => STATIONS[x.s].nom.localeCompare(STATIONS[y.s].nom, langue))
    .forEach(x => $("station").add(new Option(`${STATIONS[x.s].nom} · ${isoler(x.duree)}`, x.s)));
  if ([...$("station").options].some(o => o.value === avant)) $("station").value = avant;
}

function calculer() {
  const tr = TARIFS.trajet($("aeroport").value, $("station").value);
  const nb = +$("passagers").value, ar = $("retour").checked;
  const prix = TARIFS.calculer({ aeroport: tr.a, station: tr.s, ar, sieges: 0, courses: false, passagers: nb });
  $("prix-lbl").textContent = ar ? T.ar : T.aller;
  $("ticket-trajet").textContent = ville(tr.a) + fleche() + STATIONS[tr.s].nom;
  $("prix").textContent = prix ? euros(prix.total) : T.devis;
  $("prix-det").innerHTML = prix
    ? `${T.van_prive} · <b>${euros(prix.unitaire)}</b> ${T.par_trajet}` + (ar ? " × 2" : "") + ` · ${passagers(nb)} · ${isoler("≈ " + tr.duree.replace("≈ ", ""))}`
      + `<span class="pp">${echapper(t("par_pers", { p: euros(prix.parPersonne) }))}</span>`
      + `<span class="acompte-acc">${echapper(t("acompte_accueil", { a: euros(prix.acompte), r: euros(prix.reste) }))}</span>`
    : T.devis_txt;

  const p = new URLSearchParams({ a: tr.a, s: tr.s, p: nb });
  if ($("date-aller").value) p.set("d", $("date-aller").value);
  if (ar) { p.set("r", "1"); if ($("date-retour").value) p.set("dr", $("date-retour").value); }
  $("btn-reserver").href = "reservation.html?" + p;
}

/* ---------- Cartes des destinations ---------- */
const photoPexels = (id, w) => `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=${w}`;
function vue(st) {
  return `<img src="${photoPexels(st.photo, 600)}" srcset="${photoPexels(st.photo, 400)} 400w, ${photoPexels(st.photo, 800)} 800w" sizes="(max-width:600px) 100vw, 300px" alt="" loading="lazy" decoding="async">`;
}

let filtre = "tous";
function afficherCartes() {
  const box = $("cartes"); box.innerHTML = "";
  let liste = TRAJETS.filter(x => AEROPORTS[x.a] && (filtre === "tous" || x.a === filtre));   // cartes : trajets depuis les aéroports
  if (filtre === "tous") { // une seule carte par station : le trajet le moins cher
    const meilleur = {};
    liste.forEach(x => { const m = meilleur[x.s]; if (!m || (x.prive ?? 1e9) < (m.prive ?? 1e9)) meilleur[x.s] = x; });
    liste = liste.filter(x => meilleur[x.s] === x);
  }
  liste.forEach(tr => {
    const st = STATIONS[tr.s];
    const depuis = t("depuis", { v: (T.villeDe || T.ville)[tr.a] });
    const b = document.createElement("button"); b.type = "button"; b.className = "carte";
    b.innerHTML = `<div class="vue">${vue(st)}<span class="massif"></span><div class="alt"><small></small><span class="m"></span></div></div>
      <div class="corps"><h3></h3><div class="depuis"><svg class="ico"><use href="#i-avion"/></svg><span class="d"></span></div>
      <div class="bas"><div><span class="des"></span><b class="p"></b><small class="pp"></small></div><div class="fleche"><svg class="ico fl"><use href="#i-fleche"/></svg></div></div></div>`;
    b.querySelector(".massif").textContent = st.massif;
    b.querySelector(".vue img").alt = t("photo", { n: st.nom });
    b.querySelector(".alt small").textContent = T.altitude;
    b.querySelector(".m").textContent = isoler(st.alt.toLocaleString(loc()) + " m");
    b.querySelector("h3").textContent = st.nom;
    b.querySelector(".d").textContent = depuis + " · " + isoler(tr.duree);
    b.querySelector(".des").textContent = T.des;
    b.querySelector(".p").textContent = tr.prive == null ? T.devis : euros(tr.prive);
    b.querySelector(".pp").textContent = tr.prive == null ? "" : t("pers7", { p: euros(Math.round(tr.prive / CONFIG.placesMax)) });
    b.setAttribute("aria-label", `${st.nom} – ${depuis}, ${tr.prive == null ? T.devis : t("des_court", { p: euros(tr.prive) })}`);
    b.onclick = () => {
      $("aeroport").value = tr.a; remplirStations(); $("station").value = tr.s; calculer();
      $("calculateur").scrollIntoView({ behavior: reduitMouvement ? "auto" : "smooth", block: "center" });
    };
    box.appendChild(b);
  });
}
function afficherFiltres() {
  $("filtres").innerHTML = "";
  [["tous", T.tous], ...Object.keys(AEROPORTS).map(id => [id, ville(id)])].forEach(([id, nom]) => {
    const b = document.createElement("button"); b.type = "button"; b.textContent = nom;
    if (id === filtre) b.className = "actif";
    b.onclick = () => { filtre = id; document.querySelectorAll("#filtres button").forEach(x => x.classList.toggle("actif", x === b)); afficherCartes(); };
    $("filtres").appendChild(b);
  });
}

/* Liens texte vers chaque station (trajet le moins cher depuis un aéroport) : utiles pour Google */
function afficherPopulaires() {
  const meilleur = {};
  TRAJETS.filter(x => AEROPORTS[x.a] && x.prive != null).forEach(x => { if (!meilleur[x.s] || x.prive < meilleur[x.s].prive) meilleur[x.s] = x; });
  $("liste-populaires").innerHTML = Object.values(meilleur)
    .sort((x, y) => STATIONS[x.s].nom.localeCompare(STATIONS[y.s].nom, langue))
    .map(x => `<li><a href="reservation.html?a=${x.a}&amp;s=${x.s}&amp;lang=${langue}">${echapper(ville(x.a) + fleche() + STATIONS[x.s].nom)}</a> <span>${echapper(t("des_court", { p: euros(x.prive) }))}</span></li>`).join("");
}

auChangementDeLangue.push(() => {
  $("villes").textContent = Object.keys(AEROPORTS).map(ville).join(" · ");
  $("nb-aero").textContent = Object.keys(AEROPORTS).length;
  $("nb-stations").textContent = Object.keys(STATIONS).length;
  remplirDeparts($("aeroport"));
  [...$("passagers").options].forEach(o => o.text = passagers(+o.value));
  remplirStations(); calculer(); afficherFiltres(); afficherCartes(); afficherPopulaires();
});

$("aeroport").onchange = () => { remplirStations(); calculer(); };
["station", "passagers", "date-aller", "date-retour"].forEach(id => $(id).addEventListener("input", calculer));
$("retour").onchange = () => { $("bloc-retour").style.display = $("retour").checked ? "block" : "none"; calculer(); };
if (CONFIG.photoVan) $("photo-van").src = CONFIG.photoVan;
appliquerLangue(langue, false);
apparitions();

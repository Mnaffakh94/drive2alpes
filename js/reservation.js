/* ===== Page de réservation : 5 étapes ===== */
const CLE_RESA = "skinavette-resa";
const INDICATIFS = [
  ["FR", "+33"], ["BE", "+32"], ["CH", "+41"], ["LU", "+352"], ["MC", "+377"], ["GB", "+44"], ["IE", "+353"],
  ["DE", "+49"], ["AT", "+43"], ["NL", "+31"], ["IT", "+39"], ["ES", "+34"], ["PT", "+351"], ["DK", "+45"],
  ["SE", "+46"], ["NO", "+47"], ["FI", "+358"], ["PL", "+48"], ["CZ", "+420"], ["US", "+1"], ["AU", "+61"],
  ["IL", "+972"], ["AE", "+971"], ["SA", "+966"], ["QA", "+974"], ["KW", "+965"], ["MA", "+212"], ["DZ", "+213"],
  ["TN", "+216"], ["EG", "+20"], ["LB", "+961"], ["TR", "+90"], ["UA", "+380"], ["RU", "+7"]
];
const INDICATIF_PAR_LANGUE = { fr: "+33", en: "+44", de: "+49", nl: "+31", it: "+39", es: "+34", ar: "+971", ru: "+7" };
const MESSAGES_ERREUR = { requis: "err_requis", date: "err_date", retour: "err_retour", email: "err_email", tel: "err_tel", sieges: "err_sieges", devis: "err_devis" };
const CHAMPS = ["aeroport", "station", "dateAller", "heureAller", "dateRetour", "heureRetour", "passagers", "valises", "skis",
  "sieges", "nom", "email", "indicatif", "telephone", "vol", "volRetour", "adresse", "message"];

let R = {};
let etape = 1;
const params = new URLSearchParams(location.search);

/* ---------- Mémoire (pour revenir après la page de paiement) ---------- */
function sauver() { try { sessionStorage.setItem(CLE_RESA, JSON.stringify(R)); } catch (e) {} }
function charger() { try { return JSON.parse(sessionStorage.getItem(CLE_RESA) || "null"); } catch (e) { return null; } }

/* ---------- Formulaire ---------- */
function remplirListes() {
  remplirDeparts($("aeroport"));
  for (let i = 1; i <= CONFIG.placesMax; i++) $("passagers").add(new Option(String(i), i));
  for (let i = 0; i <= CONFIG.valisesMax; i++) $("valises").add(new Option(String(i), i));
  for (let i = 0; i <= CONFIG.skisMax; i++) $("skis").add(new Option(String(i), i));
  for (let i = 0; i <= OPTIONS.siegesMax; i++) $("sieges").add(new Option(String(i), i));
  INDICATIFS.forEach(([pays, ind]) => $("indicatif").add(new Option(`${pays} ${ind}`, ind)));
  $("dateAller").min = $("dateRetour").min = TARIFS.demainParis();
}

function remplirStations() {
  const a = $("aeroport").value, avant = R.station || $("station").value;
  $("station").innerHTML = "";
  TRAJETS.filter(x => x.a === a)
    .sort((x, y) => STATIONS[x.s].nom.localeCompare(STATIONS[y.s].nom, langue))
    .forEach(x => $("station").add(new Option(`${STATIONS[x.s].nom} · ${isoler(x.duree)}`, x.s)));
  if ([...$("station").options].some(o => o.value === avant)) $("station").value = avant;
}

function lireFormulaire() {
  CHAMPS.forEach(c => { R[c] = $(c).value; });
  R.ar = document.querySelector('input[name="type"]:checked').value === "1";
  R.courses = $("courses").checked;
  R.langue = langue;
  sauver();
}

function ecrireFormulaire() {
  if (R.aeroport && TARIFS.typeDepart(R.aeroport)) $("aeroport").value = R.aeroport;
  remplirStations();
  CHAMPS.forEach(c => { if (c !== "aeroport" && R[c] != null && R[c] !== "") $(c).value = R[c]; });
  document.querySelector(`input[name="type"][value="${R.ar ? 1 : 0}"]`).checked = true;
  $("courses").checked = !!R.courses;
  majVisibilite();
}

function majVisibilite() {
  const ar = document.querySelector('input[name="type"]:checked').value === "1";
  $("bloc-ret").hidden = !ar;
  $("bloc-volret").hidden = !ar;
}

function propre() { return TARIFS.nettoyer({ ...R, langue }); }

/* ---------- Erreurs ---------- */
function afficherErreurs(e) {
  document.querySelectorAll("[data-champ]").forEach(c => { c.classList.remove("erreur"); const s = c.querySelector(".err"); if (s) s.textContent = ""; });
  let premier = null;
  Object.entries(e).forEach(([champ, code]) => {
    const c = document.querySelector(`[data-champ="${champ}"]`);
    if (!c) return;
    c.classList.add("erreur");
    const s = c.querySelector(".err"); if (s) s.textContent = t(MESSAGES_ERREUR[code] || "err_requis");
    if (!premier) premier = c;
  });
  if (premier) {
    premier.scrollIntoView({ behavior: reduitMouvement ? "auto" : "smooth", block: "center" });
    const f = premier.querySelector("input,select,textarea"); if (f) f.focus({ preventScroll: true });
  }
  return !premier;
}

/* ---------- Récapitulatifs ---------- */
const ligne = (lbl, val) => `<div class="rl"><span>${echapper(lbl)}</span><b>${val}</b></div>`;
const sansParentheses = s => s.replace(/\s*\(.*?\)\s*/g, "");

function htmlTrajet(r, modifiable) {
  const st = STATIONS[r.station];
  let h = `<div class="boite-tete"><b>${echapper(ville(r.aeroport) + fleche() + (st ? st.nom : ""))}</b>` +
    (modifiable ? `<button type="button" class="lien-modif" data-aller="1">${T.modifier}</button>` : "") + `</div>`;
  h += ligne(T.wa_aero, echapper(nomDepart(r.aeroport)));
  h += ligne(T.l_type, r.ar ? T.ar : T.aller);
  h += ligne(T.wa_arr, echapper(dateLongue(r.dateAller)) + (r.heureAller ? " · " + isoler(r.heureAller) : ""));
  if (r.ar) h += ligne(T.wa_ret, echapper(dateLongue(r.dateRetour)) + (r.heureRetour ? " · " + isoler(r.heureRetour) : ""));
  h += ligne(T.wa_pass, passagers(r.passagers));
  h += ligne(T.rc_bag, `🧳 ${r.valises} · 🎿 ${r.skis}`);
  return h;
}

function htmlVoyageur(r, modifiable) {
  let h = `<div class="boite-tete"><b>${echapper(r.nom)}</b>` +
    (modifiable ? `<button type="button" class="lien-modif" data-aller="3">${T.modifier}</button>` : "") + `</div>`;
  h += ligne(T.rc_contact, `<span dir="ltr">${echapper(r.email)}<br>${echapper(r.indicatif + " " + r.telephone)}</span>`);
  if (r.vol || r.volRetour) h += ligne(T.wa_vol, `<span dir="ltr">${echapper([r.vol, r.volRetour].filter(Boolean).join(" · "))}</span>`);
  h += ligne(T.rc_adresse, echapper(r.adresse).replace(/https:\/\/maps\.google\.com\/\?q=[-\d.]+,[-\d.]+/, u => `<a href="${u}" target="_blank" rel="noopener" dir="ltr">${u}</a>`).replace(/\n/g, "<br>"));
  if (r.message) h += ligne(sansParentheses(T.l_message), echapper(r.message));
  return h;
}

function htmlPrix(p) {
  if (!p) return ligne(T.total, T.devis);
  let h = ligne(p.nbTrajets === 2 ? t("l_base_ar", { p: euros(p.unitaire) }) : T.l_base_as, euros(p.base));
  if (p.sieges) h += ligne(t("l_sieges_l", { n: p.sieges }), p.montantSieges ? euros(p.montantSieges) : T.offert);
  if (p.courses) h += ligne(T.l_courses_l, p.montantCourses ? euros(p.montantCourses) : T.offert);
  return h + `<div class="rl total"><span>${T.total}</span><b>${euros(p.total)}</b></div>`
    + `<p class="pp">${echapper(t("par_pers", { p: euros(p.parPersonne) }))}</p>`
    + `<div class="rl acompte"><span>${echapper(t("l_acompte", { pc: CONFIG.acomptePourcent }))}</span><b>${euros(p.acompte)}</b></div>`
    + `<div class="rl reste"><span>${echapper(T.l_reste)}</span><b>${euros(p.reste)}</b></div>`;
}

function majResume() {
  const r = propre(), st = STATIONS[r.station], p = TARIFS.calculer(r);
  if (st) {
    const src = `https://images.pexels.com/photos/${st.photo}/pexels-photo-${st.photo}.jpeg?auto=compress&cs=tinysrgb&w=600`;
    if ($("resume-img").getAttribute("src") !== src) $("resume-img").src = src;
    $("resume-img").alt = t("photo", { n: st.nom });
  }
  $("resume-type").textContent = r.ar ? T.ar : T.aller;
  $("resume-trajet").textContent = ville(r.aeroport) + fleche() + (st ? st.nom : "");
  const infos = [];
  if (r.dateAller) infos.push(["i-calendrier", dateLongue(r.dateAller) + (r.heureAller ? " · " + isoler(r.heureAller) : "")]);
  if (r.ar && r.dateRetour) infos.push(["i-calendrier", T.wa_ret + (langue === "fr" ? " : " : ": ") + dateLongue(r.dateRetour)]);
  infos.push(["i-groupe", passagers(r.passagers)]);
  infos.push(["i-valise", `🧳 ${r.valises} · 🎿 ${r.skis}`]);
  $("resume-infos").innerHTML = infos.map(([i, txt]) => `<li><svg class="ico"><use href="#${i}"/></svg><span>${echapper(txt)}</span></li>`).join("");
  $("resume-total").textContent = p ? euros(p.total) : T.devis;
  $("resume-pp").textContent = p ? t("par_pers", { p: euros(p.parPersonne) }) : "";
}

function rendreEtape2() {
  const r = propre();
  $("recap-trajet").innerHTML = htmlTrajet(r, true);
  $("opt-siege-d").textContent = t("opt_siege_d", { p: euros(OPTIONS.siegeBebe) });
  $("opt-courses-d").textContent = t("opt_courses_d", { p: euros(OPTIONS.arretCourses) });
  $("lignes-2").innerHTML = htmlPrix(TARIFS.calculer(r));
}

function rendreEtape4() {
  const r = propre(), p = TARIFS.calculer(r);
  $("recap-final").innerHTML = `<div class="bloc">${htmlTrajet(r, true)}</div><div class="bloc">${htmlVoyageur(r, true)}</div><div class="bloc">${htmlPrix(p)}</div>`;
  $("txt-payer").textContent = p ? t("payer", { p: euros(p.acompte) }) : T.devis;
}

/* ---------- Navigation entre les étapes ---------- */
function etapeAutorisee(n) {
  const r = propre();
  if (n >= 2 && Object.keys(TARIFS.valider(r, 1)).length) return 1;
  if (n >= 4 && Object.keys(TARIFS.valider(r, 3)).length) return 3;
  return n;
}

function montrer(n, focus) {
  etape = n;
  document.querySelectorAll(".panneau").forEach(p => p.hidden = +p.dataset.n !== n);
  document.querySelectorAll("#progres li").forEach(li => {
    const k = +li.dataset.n;
    li.classList.toggle("fait", k < n); li.classList.toggle("actuel", k === n);
    if (k === n) li.setAttribute("aria-current", "step"); else li.removeAttribute("aria-current");
  });
  $("barre-pleine").style.width = ((n - 1) / 4 * 100) + "%";
  $("progres-txt").textContent = t("etape_n", { n }) + " · " + T["et" + n];
  document.body.classList.toggle("etape-finale", n === 5);
  if (n === 2) rendreEtape2();
  if (n === 4) rendreEtape4();
  majResume();
  if (focus !== false) {
    window.scrollTo({ top: 0, behavior: reduitMouvement ? "auto" : "smooth" });
    const h = $("h-" + n); if (h) h.focus({ preventScroll: true });
  }
}

function allerA(n, pousser) {
  lireFormulaire();
  const ok = etapeAutorisee(n);
  if (ok !== n) { montrer(ok); afficherErreurs(TARIFS.valider(propre(), ok === 1 ? 1 : 3)); }
  else montrer(n);
  if (pousser !== false && etape !== 5) history.pushState({ etape }, "", "#" + etape);
}

document.addEventListener("click", e => {
  const s = e.target.closest("[data-suivant]"), r = e.target.closest("[data-retour]"), m = e.target.closest("[data-aller]");
  if (s) {
    lireFormulaire();
    const err = etape === 1 ? TARIFS.valider(propre(), 1) : etape === 3 ? TARIFS.valider(propre(), 3) : etape === 2 ? TARIFS.valider(propre(), 1) : {};
    if (afficherErreurs(err)) allerA(+s.dataset.suivant);
  }
  if (r) allerA(+r.dataset.retour);
  if (m) allerA(+m.dataset.aller);
});
addEventListener("popstate", () => { const n = parseInt(location.hash.slice(1), 10); if (n >= 1 && n <= 4) allerA(n, false); });

/* ---------- Paiement de l'acompte (SumUp) puis envoi de la réservation ---------- */
const NOMS_AEROPORTS_FR = { geneve: "Genève (GVA)", lyon: "Lyon Saint-Exupéry (LYS)", chambery: "Chambéry (CMF)", grenoble: "Grenoble (GNB)",
  zurich: "Zurich (ZRH)", malpensa: "Milan Malpensa (MXP)", linate: "Milan Linate (LIN)", bergamo: "Bergame (BGY)",
  turin: "Turin (TRN)", munich: "Munich (MUC)", innsbruck: "Innsbruck (INN)", salzburg: "Salzbourg (SZG)" };
const nomFr = id => NOMS_AEROPORTS_FR[id] || (VILLES[id] ? VILLES[id].nom + (id === "v-moutiers" ? "" : " (ville / hôtel)") : STATIONS[String(id).slice(3)] ? "Station " + STATIONS[id.slice(3)].nom : id);
const LANGUES_FR = { fr: "français", en: "anglais", de: "allemand", nl: "néerlandais", it: "italien", es: "espagnol", ar: "arabe", ru: "russe" };
const eurosFr = n => n.toLocaleString("fr-FR") + " €";
const dateFr = (d, h) => d ? new Date(d + "T12:00").toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric" }) + (h ? " à " + h : "") : "";

/* Mémorise les réservations déjà comptées dans Google Ads (évite les doublons) */
const CLE_CONV = "drive2alpes-conversions";
function dejaCompte(numero) {
  let liste = [];
  try { liste = JSON.parse(localStorage.getItem(CLE_CONV) || "[]"); } catch (e) {}
  if (window.__conversions && window.__conversions.has(numero)) return true;
  (window.__conversions = window.__conversions || new Set()).add(numero);
  if (liste.includes(numero)) return true;
  try { localStorage.setItem(CLE_CONV, JSON.stringify(liste.concat(numero).slice(-50))); } catch (e) {}
  return false;
}

function nouveauNumero() {
  const A = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789", b = new Uint8Array(6);
  crypto.getRandomValues(b);
  return "SNA-" + Array.from(b, x => A[x % 32]).join("");
}

/* Tous les détails, en français, pour l'e-mail que Netlify vous envoie */
function champsEmail(r, p, numero, pay) {
  const st = TARIFS.STATIONS[r.station];
  const trajet = `${nomFr(r.aeroport)} → ${st ? st.nom : r.station}`;
  const montant = p ? eurosFr(p.total) : "sur devis";
  const detail = !p ? "sur devis" : [
    `${p.nbTrajets === 2 ? "Aller-retour (2 × " + eurosFr(p.unitaire) + ")" : "Aller simple"} : ${eurosFr(p.base)}`,
    p.sieges ? `Sièges bébé (${p.sieges}) : ${p.montantSieges ? eurosFr(p.montantSieges) : "offert"}` : "",
    p.courses ? `Arrêt courses : ${p.montantCourses ? eurosFr(p.montantCourses) : "offert"}` : "",
    `TOTAL : ${eurosFr(p.total)}`,
    `soit ${eurosFr(p.parPersonne)} par personne (${p.passagers} passager${p.passagers > 1 ? "s" : ""})`,
    `ACOMPTE ${CONFIG.acomptePourcent} % PAYÉ EN LIGNE (SumUp) : ${eurosFr(pay.acompte)}`,
    `RESTE À PAYER AU CHAUFFEUR : ${eurosFr(pay.reste)}`].filter(Boolean).join(" · ");
  const refSumup = [pay.transaction && "transaction " + pay.transaction, pay.id && "paiement " + pay.id].filter(Boolean).join(" · ") || "voir l'app SumUp";
  return {
    "form-name": "reservation",
    subject: `Réservation CONFIRMÉE ${numero} – acompte payé ${eurosFr(pay.acompte)} – ${trajet}`,
    numero,
    montant: `Acompte payé : ${eurosFr(pay.acompte)} – reste à payer au chauffeur : ${eurosFr(pay.reste)} (total ${montant})`,
    "a-faire": `Encaisser ${eurosFr(pay.reste)} à bord le jour du trajet. Réf. SumUp : ${refSumup} (réservation ${numero}).`,
    nom: r.nom, email: r.email, telephone: r.indicatif + " " + r.telephone, langue: LANGUES_FR[r.langue] || r.langue,
    aeroport: nomFr(r.aeroport), station: st ? st.nom : r.station,
    type: r.ar ? "aller-retour" : "aller simple",
    arrivee: dateFr(r.dateAller, r.heureAller), retour: r.ar ? dateFr(r.dateRetour, r.heureRetour) + " (départ du chalet)" : "—",
    passagers: String(r.passagers), valises: String(r.valises), skis: String(r.skis),
    "sieges-bebe": String(r.sieges || 0), "arret-courses": r.courses ? "oui" : "non",
    vol: r.vol || "—", "vol-retour": r.volRetour || "—", adresse: r.adresse, message: r.message || "—",
    "detail-prix": detail
  };
}

/* Paiements en cours, gardés dans le navigateur le temps de passer par la page SumUp */
const CLE_PAIEMENTS = "drive2alpes-paiements", CLE_ENVOYEES = "drive2alpes-envoyees";
function lirePaiements() { try { return JSON.parse(localStorage.getItem(CLE_PAIEMENTS) || "{}"); } catch (e) { return {}; } }
function garderPaiement(numero, d) {
  const l = lirePaiements(); l[numero] = { ...d, t: Date.now() };
  const cles = Object.keys(l).sort((x, y) => l[y].t - l[x].t).slice(0, 5);   // 5 derniers paiements maximum
  try { localStorage.setItem(CLE_PAIEMENTS, JSON.stringify(Object.fromEntries(cles.map(k => [k, l[k]])))); } catch (e) {}
}
function dejaEnvoyee(numero) { try { return JSON.parse(localStorage.getItem(CLE_ENVOYEES) || "[]").includes(numero); } catch (e) { return false; } }
function marquerEnvoyee(numero) {
  let l = []; try { l = JSON.parse(localStorage.getItem(CLE_ENVOYEES) || "[]"); } catch (e) {}
  try { localStorage.setItem(CLE_ENVOYEES, JSON.stringify(l.concat(numero).slice(-30))); } catch (e) {}
}

/* Étape 4 : le client paie l'acompte de 30 % sur la page sécurisée SumUp.
   Le montant est recalculé par le serveur (fonction Netlify) à partir de tarifs.js. */
async function envoyer() {
  lireFormulaire();
  const r = propre();
  const err = { ...TARIFS.valider(r, 1), ...TARIFS.valider(r, 3) };
  if (Object.keys(err).length) { allerA(err.nom || err.email || err.telephone || err.adresse || err.indicatif ? 3 : 1); afficherErreurs(err); return; }
  const p = TARIFS.calculer(r);
  const numero = nouveauNumero();             // un numéro par tentative de paiement
  R.numero = numero; sauver();
  const btn = $("btn-payer");
  btn.disabled = true; $("txt-payer").textContent = T.chargement; $("alerte").hidden = true;
  try {
    const rep = await fetch("/.netlify/functions/creer-paiement", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ numero, reservation: r })
    });
    const d = await rep.json().catch(() => ({}));
    if (d.deja_paye) { location.href = "reservation.html?paiement=" + numero + "&lang=" + langue; return; }
    if (!rep.ok || !d.url || !/^https:\/\//.test(d.url) && !/^http:\/\/localhost[:/]/.test(d.url)) throw new Error(d.erreur || rep.status);
    garderPaiement(numero, { r, id: d.id });
    suivre("begin_checkout", { value: d.acompte, currency: "EUR" });
    location.href = d.url;                    // page de paiement SumUp
    return;
  } catch (e) {
    $("alerte").textContent = T.err_paiement; $("alerte").hidden = false;
    lienWaResa($("alerte"), numero, r, p);
  }
  btn.disabled = false; if (etape === 4) rendreEtape4();
}
$("btn-payer").onclick = envoyer;

/* ===== Position GPS pour l'adresse de prise en charge (autour de la gare de Moûtiers) ===== */
const GPS_CENTRE = { lat: 45.4870, lng: 6.5317 }, GPS_RAYON_KM = 20;
const RE_GPS = /\n?GPS [^\n]*https:\/\/maps\.google\.com\/\?q=[-\d.]+,[-\d.]+/;
function distanceKm(a, b) { // distance à vol d'oiseau (formule de haversine)
  const r = x => x * Math.PI / 180, dLat = r(b.lat - a.lat), dLng = r(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(r(a.lat)) * Math.cos(r(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
}
const lienMaps = adr => { const m = /https:\/\/maps\.google\.com\/\?q=[-\d.]+,[-\d.]+/.exec(adr || ""); return m ? m[0] : ""; };
let gpsEtat = null; // { cle, vars, classe } : message affiché sous le bouton
function afficherGps(cle, vars, classe) {
  gpsEtat = cle ? { cle, vars, classe } : null;
  const el = $("gps-info"); el.hidden = !cle; el.className = "gps-info" + (classe ? " " + classe : "");
  el.textContent = cle ? t(cle, vars) : "";
}
auChangementDeLangue.push(() => { if (gpsEtat) afficherGps(gpsEtat.cle, gpsEtat.vars, gpsEtat.classe); });
if ("geolocation" in navigator && window.isSecureContext !== false) {
  const b = $("btn-gps"); b.hidden = false;
  b.onclick = () => {
    b.disabled = true; afficherGps("gps_cours");
    navigator.geolocation.getCurrentPosition(pos => {
      b.disabled = false;
      const ici = { lat: pos.coords.latitude, lng: pos.coords.longitude };
      if (distanceKm(ici, GPS_CENTRE) > GPS_RAYON_KM) { afficherGps("gps_loin", null, "alerte"); $("adresse").focus(); return; }
      const la = ici.lat.toFixed(5), lo = ici.lng.toFixed(5);
      const ligneGps = `GPS ${la}, ${lo} – https://maps.google.com/?q=${la},${lo}`;
      const a = $("adresse"), reste = a.value.replace(RE_GPS, "").trim();
      a.value = (reste ? reste + "\n" : "") + ligneGps;
      a.style.height = "auto"; a.style.height = (a.scrollHeight + 4) + "px"; // tout le lien reste visible
      a.dispatchEvent(new Event("input", { bubbles: true })); a.dispatchEvent(new Event("change", { bubbles: true }));
      afficherGps("gps_ok", { m: Math.max(1, Math.round(pos.coords.accuracy || 0)) }, "ok");
    }, () => { b.disabled = false; afficherGps("gps_erreur", null, "alerte"); $("adresse").focus(); },
    { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 });
  };
}

/* Message WhatsApp pré-rempli avec la réservation */
function texteWa(numero, r, p, pay) {
  const st = TARIFS.STATIONS[r.station];
  pay = pay || {};
  return t(pay.paye ? "wa_envoi" : "wa_sans_paiement", { n: numero, trajet: `${nomDepart(r.aeroport)} → ${st ? st.nom : ""}`,
    date: dateLongue(r.dateAller) + (r.heureAller ? " " + r.heureAller : ""),
    p: p ? `${euros(p.total)} (${t("par_pers", { p: euros(p.parPersonne) })})` : T.devis,
    a: euros(pay.acompte != null ? pay.acompte : p ? p.acompte : 0), r: euros(pay.reste != null ? pay.reste : p ? p.reste : 0),
    ref: pay.transaction || pay.id || numero })
    + (lienMaps(r.adresse) ? `\n📍 ${T.wa_gps}${langue === "fr" ? " : " : ": "}${lienMaps(r.adresse)}` : "")
    + `\n${r.nom} · ${r.indicatif} ${r.telephone}`;
}
function lienWaResa(conteneur, numero, r, p, pay) {
  const a = document.createElement("a");
  a.href = lienWa(texteWa(numero, r, p)); a.target = "_blank"; a.rel = "noopener";
  a.textContent = " → WhatsApp"; conteneur.appendChild(a);
}

/* ---------- Retour de SumUp : vérification du paiement puis confirmation ---------- */
let confirmation = null;   // { etat: "verif" | "ok" | "echec", numero, r, p, pay }
function rendreConfirmation() {
  const d = confirmation; if (!d) return;
  const rond = $("rond-ok");
  rond.classList.toggle("attente", d.etat === "verif"); rond.classList.toggle("echec", d.etat === "echec");
  $("ico-rond").setAttribute("href", d.etat === "echec" ? "#i-alerte" : d.etat === "verif" ? "#i-horloge" : "#i-coche");
  $("numero").textContent = d.numero; $("bloc-numero").hidden = false;
  $("actions-echec").hidden = d.etat !== "echec";
  $("btn-wa-resa").hidden = d.etat !== "ok";
  $("bloc-ref").hidden = !(d.etat === "ok" && d.pay && (d.pay.transaction || d.pay.id));
  if (d.pay) $("ref-sumup").textContent = d.pay.transaction || d.pay.id || "";
  if (d.etat === "verif") { $("h-5").innerHTML = T.v_h; $("r5-msg").textContent = T.v_p; }
  if (d.etat === "echec") { $("h-5").innerHTML = T.echec_h; $("r5-msg").textContent = T.echec_p; }
  if (d.etat === "ok") {
    $("h-5").innerHTML = T.r5_h;
    $("r5-msg").textContent = t("r5_p", { a: euros(d.pay.acompte), r: euros(d.pay.reste != null ? d.pay.reste : 0) });
    $("btn-wa-resa").href = lienWa(texteWa(d.numero, d.r || {}, d.p, d.pay));
  }
  const blocs = d.r ? `<div class="bloc">${htmlTrajet(d.r, false)}</div>` + (d.p ? `<div class="bloc">${htmlPrix(d.p)}</div>` : "") : "";
  $("recap-confirm").innerHTML = blocs; $("recap-confirm").hidden = !blocs;
}

const attendre = ms => new Promise(f => setTimeout(f, ms));
async function verifierPaiement(numero) {
  const local = lirePaiements()[numero] || {};
  const r = local.r ? TARIFS.nettoyer(local.r) : null, p = r ? TARIFS.calculer(r) : null;
  confirmation = { etat: "verif", numero, r, p, pay: null };
  montrer(5); rendreConfirmation();
  let res = null;
  for (let essai = 0; essai < 6; essai++) {           // SumUp peut mettre quelques secondes à passer en PAID
    try {
      const rep = await fetch("/.netlify/functions/verifier-paiement", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ numero, id: params.get("checkout_id") || local.id || "", reservation: local.r || null })
      });
      res = await rep.json().catch(() => null);
      if (res && (res.paye || ["FAILED", "EXPIRED", "INTROUVABLE", "MONTANT_INCORRECT"].includes(res.statut))) break;
    } catch (e) { res = null; }
    await attendre(2500);
  }
  if (!res || !res.paye) { confirmation = { ...confirmation, etat: "echec" }; rendreConfirmation(); return; }

  const pay = { paye: true, acompte: res.acompte, reste: res.reste != null ? res.reste : (p ? p.reste : null), transaction: res.transaction, id: res.id };
  confirmation = { ...confirmation, etat: "ok", pay };
  rendreConfirmation();
  /* Réservation envoyée (Netlify Forms) une seule fois, après paiement vérifié */
  if (!dejaEnvoyee(numero)) {
    const champs = r && p ? champsEmail(r, p, numero, pay) : {
      "form-name": "reservation", numero, subject: `Réservation ${numero} – acompte payé ${eurosFr(pay.acompte)} (détails dans SumUp)`,
      montant: `Acompte payé : ${eurosFr(pay.acompte)} – reste à payer au chauffeur : voir la description du paiement dans SumUp`,
      "a-faire": `Le client a payé sur un autre appareil : détails du trajet dans la description du paiement SumUp (réf. ${pay.transaction || pay.id || numero}).`
    };
    for (let essai = 0; essai < 3; essai++) {
      try {
        const rep = await fetch("/", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams(champs).toString() });
        if (rep.ok) { marquerEnvoyee(numero); break; }
      } catch (e) {}
      await attendre(1500);
    }
  }
  try { sessionStorage.removeItem(CLE_RESA); } catch (e) {}
  /* Google Ads : réservation payée (une seule fois par réservation) */
  if (!dejaCompte(numero)) {
    const valeur = p ? p.total : pay.acompte;
    suivre("generate_lead", { value: valeur, currency: "EUR" });
    if (/^AW-\d+\/\S+$/.test(CONFIG.adsConversionReservation || ""))
      suivre("conversion", { send_to: CONFIG.adsConversionReservation, value: valeur, currency: "EUR", transaction_id: numero });
  }
}

$("btn-reessayer").onclick = () => {
  const local = confirmation && lirePaiements()[confirmation.numero];
  if (local && local.r) { R = { ...R, ...local.r }; sauver(); ecrireFormulaire(); }
  history.replaceState(null, "", location.pathname + "#4");
  allerA(4, false);
  envoyer();
};
$("btn-modifier").onclick = () => {
  const local = confirmation && lirePaiements()[confirmation.numero];
  if (local && local.r) { R = { ...R, ...local.r }; sauver(); ecrireFormulaire(); }
  history.replaceState(null, "", location.pathname + "#4");
  allerA(4, false);
};

/* ---------- Démarrage ---------- */
remplirListes();
R = charger() || {};
if (params.get("a")) {                       // arrivée depuis la page d'accueil
  R = { ...R, aeroport: params.get("a"), station: params.get("s") || "", passagers: params.get("p") || R.passagers,
        dateAller: params.get("d") || R.dateAller || "", ar: params.get("r") === "1", dateRetour: params.get("dr") || R.dateRetour || "" };
}
if (!R.aeroport) R.aeroport = "geneve";
if (!R.passagers) R.passagers = "2";
if (R.valises == null) R.valises = R.passagers;
if (R.skis == null) R.skis = R.passagers;
if (!R.indicatif) R.indicatif = INDICATIF_PAR_LANGUE[langue] || "+33";
ecrireFormulaire();

auChangementDeLangue.push(() => {
  remplirDeparts($("aeroport"));
  [...$("passagers").options].forEach(o => o.text = passagers(+o.value));
  lireFormulaire(); remplirStations();
  if (etape === 5) rendreConfirmation();
  else montrer(etape, false);
  document.querySelectorAll(".champ.erreur, .option.erreur").forEach(c => { c.classList.remove("erreur"); const s = c.querySelector(".err"); if (s) s.textContent = ""; });
});

$("aeroport").addEventListener("change", () => { R.station = ""; remplirStations(); lireFormulaire(); majResume(); });
document.querySelectorAll('input[name="type"]').forEach(i => i.addEventListener("change", () => { majVisibilite(); lireFormulaire(); majResume(); }));
document.querySelectorAll(".panneaux input, .panneaux select, .panneaux textarea").forEach(el => el.addEventListener("input", () => {
  lireFormulaire(); majResume();
  if (etape === 2) $("lignes-2").innerHTML = htmlPrix(TARIFS.calculer(propre()));
  const c = el.closest(".champ.erreur, .option.erreur");
  if (c) { c.classList.remove("erreur"); const s = c.querySelector(".err"); if (s) s.textContent = ""; }
}));
$("courses").addEventListener("change", () => { lireFormulaire(); $("lignes-2").innerHTML = htmlPrix(TARIFS.calculer(propre())); majResume(); });

appliquerLangue(langue, false);

if (/^SNA-[A-Z2-9]{6}$/.test(params.get("paiement") || "")) {   // retour de la page de paiement SumUp
  verifierPaiement(params.get("paiement"));
} else {
  const n = parseInt(location.hash.slice(1), 10) || 1;
  history.replaceState({}, "", location.pathname + (n > 1 ? "#" + n : ""));
  allerA(Math.min(Math.max(n, 1), 4), false);
}

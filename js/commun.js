/* ===== Code commun aux pages : langues, sélecteur, en-tête, animations ===== */
const $ = id => document.getElementById(id);
const { CONFIG, OPTIONS, AEROPORTS, VILLES, STATIONS, TRAJETS } = TARIFS;
const reduitMouvement = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const CLE_LANGUE = "skinavette-langue";

let langue = TEXTES[window.LANGUE_INITIALE] ? window.LANGUE_INITIALE : "fr";
let T = TEXTES[langue];
const loc = () => langue === "ar" ? "ar-u-nu-latn" : langue;               // chiffres occidentaux en arabe
const t = (cle, vars) => String(T[cle] ?? TEXTES.fr[cle] ?? cle).replace(/\{(\w+)\}/g, (_, k) => vars[k]);
const euros = n => new Intl.NumberFormat(loc(), { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(n);
const passagers = n => { const f = T.pass; return (f[new Intl.PluralRules(loc()).select(n)] || f.other).replace("{n}", n); };
const isoler = s => langue === "ar" ? "\u2066" + s + "\u2069" : s;          // garde « 1 h 30 » lisible en arabe
const ville = id => T.ville[id] || (T.vl || TEXTES.fr.vl)[id] || (STATIONS[String(id).slice(3)] || {}).nom || "";
/* Nom complet d'un départ : aéroport, ville (hôtel) ou station */
const nomDepart = id => AEROPORTS[id] ? T.ap[id] : VILLES[id] ? (id === "v-moutiers" ? ville(id) : t("dep_ville", { v: ville(id) })) : STATIONS[String(id).slice(3)] ? t("dep_station", { v: ville(id) }) : "";
/* Liste déroulante des départs, en 3 groupes */
function remplirDeparts(sel) {
  const avant = sel.value;
  sel.innerHTML = "";
  const tri = ids => ids.sort((x, y) => ville(x).localeCompare(ville(y), langue));
  [["g_aero", Object.keys(AEROPORTS)], ["g_ville", tri(Object.keys(VILLES))],
   ["g_station", tri(Object.keys(STATIONS).map(s => "st-" + s).filter(id => TRAJETS.some(x => x.a === id)))]]
    .forEach(([cle, ids]) => {
      const g = document.createElement("optgroup"); g.label = T[cle] || TEXTES.fr[cle];
      ids.forEach(id => g.appendChild(new Option(nomDepart(id), id)));
      sel.appendChild(g);
    });
  if (avant && TARIFS.typeDepart(avant)) sel.value = avant;
}
const lienWa = txt => "https://wa.me/" + CONFIG.whatsapp + (txt ? "?text=" + encodeURIComponent(txt) : "");
const fleche = () => langue === "ar" ? " ← " : " → ";
const dateLongue = d => d ? new Date(d + "T12:00").toLocaleDateString(loc(), { weekday: "long", day: "numeric", month: "long", year: "numeric" }) : "";
const echapper = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

const auChangementDeLangue = [];   // chaque page y ajoute ce qu'elle doit redessiner

function meta(sel, val) { const m = document.querySelector(sel); if (m) m.setAttribute("content", val); }

function appliquerLangue(l, memoriser) {
  if (!TEXTES[l]) l = "en";
  langue = l; T = TEXTES[l];
  const h = document.documentElement;
  h.lang = l; h.dir = l === "ar" ? "rtl" : "ltr";
  const titre = t(document.body.dataset.titre || "title"), desc = t(document.body.dataset.desc || "desc");
  document.title = titre;
  meta('meta[name="description"]', desc);
  meta('meta[property="og:title"]', titre);
  meta('meta[property="og:description"]', desc);
  meta('meta[property="og:locale"]', { fr: "fr_FR", en: "en_GB", de: "de_DE", nl: "nl_NL", it: "it_IT", es: "es_ES", ar: "ar_AR", ru: "ru_RU" }[l]);

  document.querySelectorAll("[data-i18n]").forEach(e => e.innerHTML = t(e.dataset.i18n));
  document.querySelectorAll("[data-i18n-alt]").forEach(e => e.alt = t(e.dataset.i18nAlt));
  document.querySelectorAll("[data-i18n-aria]").forEach(e => e.setAttribute("aria-label", t(e.dataset.i18nAria)));
  document.querySelectorAll("[data-i18n-ph]").forEach(e => e.placeholder = t(e.dataset.i18nPh));
  document.querySelectorAll(".lien-wa").forEach(a => a.href = lienWa(T.wa_q));

  const btn = $("btn-langue");
  btn.querySelector("use").setAttribute("href", "#f-" + l);
  btn.querySelector(".code").textContent = l.toUpperCase();
  document.querySelectorAll("#menu-langue button").forEach(b => b.setAttribute("aria-current", b.dataset.l === l ? "true" : "false"));

  auChangementDeLangue.forEach(f => f());
  if (memoriser) try { localStorage.setItem(CLE_LANGUE, l); } catch (e) {}
  h.classList.remove("trad-attente");
}

(function contenuFixe() {
  const [nom1, ...nom2] = CONFIG.nom.split(" ");
  document.querySelectorAll(".nom-logo, .nom-pied").forEach(e => {
    e.textContent = nom1 + (nom2.length ? " " : "");
    if (nom2.length) { const i = document.createElement("i"); i.textContent = nom2.join(" "); e.appendChild(i); }
  });
  document.querySelectorAll(".lien-tel").forEach(a => a.href = "tel:" + CONFIG.telephone.replace(/\s/g, ""));
  document.querySelectorAll(".tel-txt").forEach(e => e.textContent = CONFIG.telephone);
  const an = $("annee"); if (an) an.textContent = new Date().getFullYear();
})();

(function selecteurLangue() {
  const btn = $("btn-langue"), menu = $("menu-langue");
  LANGUES.forEach(([code, nom]) => {
    const li = document.createElement("li");
    li.innerHTML = `<button type="button" data-l="${code}" lang="${code}"><svg class="drap" aria-hidden="true"><use href="#f-${code}"/></svg><b>${code.toUpperCase()}</b><span>${nom}</span></button>`;
    li.firstChild.onclick = () => { appliquerLangue(code, true); fermer(); btn.focus(); };
    menu.appendChild(li);
  });
  const ouvrir = () => { menu.hidden = false; btn.setAttribute("aria-expanded", "true"); (menu.querySelector('[aria-current="true"]') || menu.querySelector("button")).focus(); };
  const fermer = () => { menu.hidden = true; btn.setAttribute("aria-expanded", "false"); };
  btn.onclick = e => { e.stopPropagation(); menu.hidden ? ouvrir() : fermer(); };
  document.addEventListener("click", e => { if (!menu.hidden && !e.target.closest("#langues")) fermer(); });
  document.addEventListener("keydown", e => {
    if (menu.hidden) return;
    if (e.key === "Escape") { fermer(); btn.focus(); }
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      const bs = [...menu.querySelectorAll("button")], i = bs.indexOf(document.activeElement);
      bs[(i + (e.key === "ArrowDown" ? 1 : -1) + bs.length) % bs.length].focus();
    }
  });
})();

(function defilement() {
  const entete = $("entete");
  if (entete.classList.contains("fixe")) return;
  const maj = () => entete.classList.toggle("plein", window.scrollY > 40);
  addEventListener("scroll", maj, { passive: true });
  maj();
})();

function apparitions() {
  const els = document.querySelectorAll(".apparait:not(.vu)");
  if (reduitMouvement || !("IntersectionObserver" in window)) { els.forEach(e => e.classList.add("vu")); return; }
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("vu"); io.unobserve(e.target); } }), { threshold: .12, rootMargin: "0px 0px -40px 0px" });
  els.forEach((e, i) => { e.style.transitionDelay = (i % 4) * 80 + "ms"; io.observe(e); });
}

/* ---------- Google Ads : clics téléphone et WhatsApp ---------- */
const suivre = (evenement, params) => { try { if (typeof gtag === "function") gtag("event", evenement, params || {}); } catch (e) {} };
document.addEventListener("click", e => {
  const a = e.target.closest && e.target.closest("a[href]");
  if (!a) return;
  const h = a.getAttribute("href") || "";
  if (h.startsWith("tel:")) {
    suivre("click_call");
    suivre("conversion", { send_to: "AW-18593137034/X4FbCPnQvr4dEIqD86FF", value: 1.0, currency: "EUR", transport_type: "beacon" });  // Google Ads : « Clic Appeler (site) »
  } else if (/^https:\/\/(wa\.me|api\.whatsapp\.com)\//.test(h)) {
    suivre("click_whatsapp");
    suivre("conversion", { send_to: "AW-18593137034/9SP_CKTJvb4dEIqD86FF", value: 1.0, currency: "EUR", transport_type: "beacon" });  // Google Ads : « Réservation WhatsApp (site) »
  }
}, true);

/* ---------- Référencement : adresse canonique selon la langue de l'adresse (?lang=xx) ---------- */
(function () {
  const c = document.getElementById("canonique"); if (!c) return;
  const base = c.href.split("?")[0], q = new URLSearchParams(location.search).get("lang");
  if (q && TEXTES[q]) { c.href = base + "?lang=" + q; meta('meta[property="og:url"]', c.href); }
})();

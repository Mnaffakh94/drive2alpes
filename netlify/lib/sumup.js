/* =====================================================================
   DRIVE2ALPES – outils communs aux fonctions de paiement SumUp
   La clé SumUp n'est JAMAIS écrite ici : elle est lue dans les variables
   d'environnement Netlify (SUMUP_API_KEY et SUMUP_MERCHANT_CODE).
   ===================================================================== */
const TARIFS = require("../../js/tarifs.js");

const API = (process.env.SUMUP_API_BASE || "https://api.sumup.com").replace(/\/+$/, "");
const RE_NUMERO = /^SNA-[A-Z2-9]{6}$/;

function reponse(code, donnees) {
  return { statusCode: code, headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" }, body: JSON.stringify(donnees) };
}

function configuration() {
  const cle = (process.env.SUMUP_API_KEY || "").trim(), marchand = (process.env.SUMUP_MERCHANT_CODE || "").trim();
  return cle && marchand ? { cle, marchand } : null;
}

/* Dit quelles variables manquent (jamais leur valeur), pour aider au diagnostic */
function variablesManquantes() {
  return ["SUMUP_API_KEY", "SUMUP_MERCHANT_CODE"].filter(n => !(process.env[n] || "").trim());
}

/* Lit le corps JSON envoyé par le navigateur (20 ko maximum) */
function lireCorps(event) {
  if (event.httpMethod !== "POST") return { erreur: reponse(405, { erreur: "methode" }) };
  const brut = event.isBase64Encoded ? Buffer.from(event.body || "", "base64").toString("utf8") : (event.body || "");
  if (brut.length > 20000) return { erreur: reponse(413, { erreur: "trop_long" }) };
  try { return { corps: JSON.parse(brut) }; } catch (e) { return { erreur: reponse(400, { erreur: "json" }) }; }
}

/* Recalcule TOUT côté serveur à partir de tarifs.js : on ne fait jamais confiance au prix envoyé par le navigateur */
function recalculer(donnees) {
  const r = TARIFS.nettoyer(donnees);
  const err = TARIFS.valider(r, "tout");
  if (Object.keys(err).length) return { erreur: reponse(400, { erreur: "reservation", champs: err }) };
  const p = TARIFS.calculer(r);
  if (!p) return { erreur: reponse(400, { erreur: "sur_devis" }) };
  return { r, p };
}

async function appelSumup(conf, methode, chemin, corps) {
  const rep = await fetch(API + chemin, {
    method: methode,
    headers: { Authorization: "Bearer " + conf.cle, "Content-Type": "application/json", Accept: "application/json" },
    body: corps ? JSON.stringify(corps) : undefined
  });
  let donnees = null;
  try { donnees = await rep.json(); } catch (e) {}
  return { statut: rep.status, donnees };
}

/* Retrouve les paiements SumUp d'une réservation (par sa référence SNA-XXXXXX) */
async function chercherParReference(conf, numero) {
  const { statut, donnees } = await appelSumup(conf, "GET", "/v0.1/checkouts?checkout_reference=" + encodeURIComponent(numero));
  if (statut !== 200) return [];
  const liste = Array.isArray(donnees) ? donnees : (donnees && Array.isArray(donnees.items) ? donnees.items : []);
  return liste.filter(c => c && c.checkout_reference === numero);
}

const codeTransaction = c => (c && (c.transaction_code || (Array.isArray(c.transactions) && c.transactions.map(t => t.transaction_code).find(Boolean)))) || "";

module.exports = { variablesManquantes, TARIFS, RE_NUMERO, reponse, configuration, lireCorps, recalculer, appelSumup, chercherParReference, codeTransaction };

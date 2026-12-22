/* =====================================================================
   DRIVE2ALPES – vérification du paiement de l'acompte auprès de SumUp
   Appelée au retour de la page de paiement : POST /.netlify/functions/verifier-paiement
   Corps : { numero: "SNA-XXXXXX", id: "<id du paiement SumUp, facultatif>", reservation: { ... } }
   Réponse : { paye: true/false, statut: "PAID" | "PENDING" | "FAILED" | "EXPIRED" | ..., acompte, total, reste, transaction, id }
   La réservation n'est « confirmée » que si SumUp répond PAID pour le bon montant.
   ===================================================================== */
const S = require("../lib/sumup.js");

exports.handler = async (event) => {
  const conf = S.configuration();
  if (!conf) return S.reponse(503, { erreur: "configuration", manque: S.variablesManquantes() });
  const { corps, erreur } = S.lireCorps(event);
  if (erreur) return erreur;
  const numero = String(corps.numero || "");
  if (!S.RE_NUMERO.test(numero)) return S.reponse(400, { erreur: "numero" });

  // Montants recalculés côté serveur à partir de tarifs.js (sans revérifier la date :
  // un client qui paie à 23 h 59 la veille revient parfois après minuit)
  let montants = null;
  if (corps.reservation) {
    const p = S.TARIFS.calculer(S.TARIFS.nettoyer(corps.reservation));
    if (p) montants = { acompte: p.acompte, total: p.total, reste: p.reste };
  }

  try {
    let paiements = [];
    const id = String(corps.id || "");
    if (/^[\w-]{6,64}$/.test(id)) {
      const { statut, donnees } = await S.appelSumup(conf, "GET", "/v0.1/checkouts/" + encodeURIComponent(id));
      if (statut === 200 && donnees && donnees.checkout_reference === numero) paiements = [donnees];
    }
    if (!paiements.length) paiements = await S.chercherParReference(conf, numero);
    if (!paiements.length) return S.reponse(200, { paye: false, statut: "INTROUVABLE" });

    const bonMarchand = c => !c.merchant_code || c.merchant_code === conf.marchand;
    const bonMontant = c => c.currency === "EUR" && (!montants || Number(c.amount) === montants.acompte);
    const paye = paiements.find(c => c.status === "PAID" && bonMarchand(c) && bonMontant(c));
    const c = paye || paiements[paiements.length - 1];
    const acompte = montants ? montants.acompte : Number(c.amount);
    return S.reponse(200, {
      paye: !!paye, statut: paye ? "PAID" : (c.status === "PAID" ? "MONTANT_INCORRECT" : c.status),
      acompte, total: montants ? montants.total : null, reste: montants ? montants.reste : null,
      transaction: S.codeTransaction(c), id: c.id
    });
  } catch (e) {
    console.error("SumUp injoignable", e.message);
    return S.reponse(502, { erreur: "reseau" });
  }
};

/* =====================================================================
   DRIVE2ALPES – création du paiement de l'acompte (SumUp Hosted Checkout)
   Appelée par reservation.html à l'étape 4 : POST /.netlify/functions/creer-paiement
   Corps : { numero: "SNA-XXXXXX", reservation: { ... } }
   Réponse : { url: "<page de paiement SumUp>", id, acompte, total, reste }
   ===================================================================== */
const S = require("../lib/sumup.js");

exports.handler = async (event) => {
  const conf = S.configuration();
  if (!conf) return S.reponse(503, { erreur: "configuration", manque: S.variablesManquantes() });   // variables SUMUP_* absentes dans Netlify
  const { corps, erreur } = S.lireCorps(event);
  if (erreur) return erreur;
  const numero = String(corps.numero || "");
  if (!S.RE_NUMERO.test(numero)) return S.reponse(400, { erreur: "numero" });
  const calc = S.recalculer(corps.reservation);
  if (calc.erreur) return calc.erreur;
  const { r, p } = calc;

  const st = S.TARIFS.STATIONS[r.station];
  const T = S.TARIFS, a = r.aeroport;
  const depart = T.AEROPORTS[a] ? "aeroport " + T.AEROPORTS[a].code : T.VILLES[a] ? T.VILLES[a].nom : T.STATIONS[a.slice(3)] ? T.STATIONS[a.slice(3)].nom : a;
  const site = (process.env.URL || ("https://" + String(event.headers.host || "").replace(/[^\w.:-]/g, ""))).replace(/\/+$/, "");
  const description = `DRIVE2ALPES ${numero} - acompte ${S.TARIFS.CONFIG.acomptePourcent} % (${p.acompte} EUR sur ${p.total} EUR, reste ${p.reste} EUR au chauffeur) - `
    + `${depart} > ${st ? st.nom : r.station} le ${r.dateAller} ${r.heureAller}${r.ar ? " + retour " + r.dateRetour : ""} - ${r.nom} ${r.indicatif} ${r.telephone}`;
  const demande = {
    checkout_reference: numero,
    amount: p.acompte,
    currency: "EUR",
    merchant_code: conf.marchand,
    description: description.slice(0, 250),
    redirect_url: `${site}/reservation.html?paiement=${numero}&lang=${r.langue}`,
    hosted_checkout: { enabled: true }
  };

  try {
    let { statut, donnees } = await S.appelSumup(conf, "POST", "/v0.1/checkouts", demande);
    if (statut === 409) {        // un paiement existe déjà pour ce numéro : on le réutilise s'il est encore ouvert
      const existants = await S.chercherParReference(conf, numero);
      if (existants.some(c => c.status === "PAID")) return S.reponse(200, { deja_paye: true, acompte: p.acompte, total: p.total, reste: p.reste });
      const ouvert = existants.find(c => c.status === "PENDING" && c.hosted_checkout_url && Number(c.amount) === p.acompte);
      if (ouvert) { statut = 200; donnees = ouvert; }
      else return S.reponse(409, { erreur: "numero_utilise" });
    }
    if ((statut !== 200 && statut !== 201) || !donnees || !donnees.hosted_checkout_url) {
      console.error("SumUp création", statut, donnees && (donnees.error_code || donnees.message));
      return S.reponse(502, { erreur: "sumup", statut });
    }
    if (Number(donnees.amount) !== p.acompte || donnees.currency !== "EUR") return S.reponse(502, { erreur: "montant" });
    return S.reponse(200, { url: donnees.hosted_checkout_url, id: donnees.id, acompte: p.acompte, total: p.total, reste: p.reste });
  } catch (e) {
    console.error("SumUp injoignable", e.message);
    return S.reponse(502, { erreur: "reseau" });
  }
};

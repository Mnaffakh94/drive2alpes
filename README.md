# DRIVE2ALPES

Site de drive2alpes.com (aussi accessible sur drive2alpes.netlify.app) : transferts en van Mercedes 7 places (aéroports, villes, stations de ski).

## Mise en ligne
Netlify déploie automatiquement ce dépôt à chaque modification (pas de build, dossier publié : la racine).
Pour mettre à jour : sur GitHub, **Add file → Upload files**, glisser les fichiers, puis **Commit changes**.

## Paiement de l'acompte SumUp (30 %)
Les fonctions serveur sont dans `netlify/functions/`. Elles ont besoin de deux variables, à coller **uniquement** dans
Netlify → Site configuration → Environment variables (jamais dans ce dépôt) :

- `SUMUP_API_KEY` : clé API SumUp (`sup_sk_…`)
- `SUMUP_MERCHANT_CODE` : code marchand SumUp (`M…`)

Après les avoir ajoutées : Deploys → Trigger deploy → Deploy site.

Les tarifs (et le pourcentage d'acompte, `acomptePourcent`) sont dans `js/tarifs.js`.

_Dernière mise à jour : 22 décembre 2026, déploiement depuis le dépôt public._

import { useState } from "react";
import TableauCommandes from "../components/TableauCommandes.jsx";
import Paiement from "../components/Paiement.jsx";
import { navigate } from "../router.js";
import { useSession } from "../session.js";
import { COMMANDES_HISTORIQUE, commandesSelonEtat, paiementsSelonEtat } from "../data/compte.js";

export default function Historique() {
  const session = useSession();
  // Étape à laquelle la fenêtre de paiement est ouverte (null : fermée)
  const [etapePaiement, setEtapePaiement] = useState(null);
  const agir = (l) => {
    if (l.etapePaiement) setEtapePaiement(l.etapePaiement);
    else if (l.lien) navigate(l.lien);
  };

  return (
    <main className="pf-compte">
      <nav className="pf-compte-nav" aria-label="Mon compte">
        <p className="pf-compte-nav__titre">MON COMPTE</p>
        <button type="button" className="pf-compte-nav__lien pf-compte-nav__lien--13" onClick={() => navigate("/compte")}>
          Espace client
        </button>
        <span className="pf-compte-nav__lien pf-compte-nav__lien--13 pf-compte-nav__lien--actif" aria-current="page">
          Historique
        </span>
      </nav>

      <div className="pf-compte__contenu pf-historique">
        <div className="pf-historique__resume">
          <p className="pf-surtitre-compte">ESPACE PERSONNEL</p>
          <h1 className="pf-compte__titre pf-historique__titre">Historique</h1>
          <p className="pf-body pf-muted">Retrouvez vos commandes, vos livraisons et vos paiements.</p>
        </div>

        <section className="pf-compte__section">
          <h2 className="pf-h2">Commandes et livraisons</h2>
          <TableauCommandes
            lignes={commandesSelonEtat(COMMANDES_HISTORIQUE, session)}
            colonnes={["COMMANDE", "DATE", "MONTANT", "STATUT", "ACTION"]}
            densite="historique"
            onAction={agir}
          />
        </section>

        <section className="pf-compte__section">
          <h2 className="pf-h2">Historique des paiements</h2>
          {paiementsSelonEtat(session).length > 0 ? (
            <TableauCommandes
              lignes={paiementsSelonEtat(session)}
              colonnes={["PAIEMENT", "DATE", "MONTANT", "STATUT", "FACTURE"]}
              densite="historique"
              onAction={agir}
            />
          ) : (
            <p className="pf-body pf-muted">
              Aucun paiement pour le moment. Le moyen de paiement se choisit après la confirmation du vendeur.
            </p>
          )}
          <p className="pf-caption pf-muted">
            Paiement simulé après confirmation du vendeur. Aucun débit réel.
          </p>
        </section>

        <p className="pf-caption pf-muted">
          Démonstration · Les dates et les livraisons illustratives ne correspondent à
          aucune transaction réelle.
        </p>
      </div>
      <Paiement
        ouvert={etapePaiement !== null}
        etapeInitiale={etapePaiement || "recapitulatif"}
        onFermer={() => setEtapePaiement(null)}
      />
    </main>
  );
}

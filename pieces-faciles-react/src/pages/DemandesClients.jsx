import { useState } from "react";
import Button from "../components/Button.jsx";
import NavVendeur from "../components/NavVendeur.jsx";
import { useSession } from "../session.js";
import { DEMANDE_DEMO } from "../data/compte.js";
import { PIECES } from "../data/catalogue.js";

export const LIBELLE_DECISION = {
  attente: "Nouvelle demande · À confirmer",
  confirmee: "Disponibilité confirmée",
  refusee: "Demande refusée",
};

export default function DemandesClients() {
  const { demande0241 } = useSession();
  const nouvelle = demande0241 === "attente";
  const [onglet, setOnglet] = useState(nouvelle ? "nouvelles" : "traitees");
  const piece = PIECES[DEMANDE_DEMO.pieceId];
  const visible = (onglet === "nouvelles") === nouvelle;

  return (
    <main className="pf-vendeur-page">
      <div className="pf-vendeur-page__titre">
        <p className="pf-surtitre-vendeur">ESPACE VENDEUR / DEMANDES</p>
        <h1 className="pf-h2">Demandes clients</h1>
        <p className="pf-body pf-muted">
          Confirmez la disponibilité avant de convenir du paiement et de la remise avec l’acheteur.
        </p>
      </div>

      <NavVendeur actif="demandes" />

      <section className="pf-carte-vendeur pf-demandes">
        <h2 className="pf-carte-piece__nom">
          {nouvelle ? "1 demande à traiter" : "Aucune demande à traiter"}
        </h2>
        <div className="pf-rangee-boutons" role="tablist" aria-label="Filtrer les demandes">
          {[
            ["nouvelles", `Nouvelles · ${nouvelle ? 1 : 0}`],
            ["traitees", `Traitées · ${nouvelle ? 0 : 1}`],
          ].map(([id, libelle]) => (
            <Button
              key={id}
              role="tab"
              aria-selected={onglet === id}
              variant="secondary"
              className={onglet === id ? "pf-btn--choisi" : ""}
              style={{ width: 240 }}
              onClick={() => setOnglet(id)}
            >
              {libelle}
            </Button>
          ))}
        </div>

        <div className="pf-demandes__entete" aria-hidden="true">
          <span>DEMANDE / PIÈCE</span>
          <span>QUANTITÉ</span>
          <span>MONTANT PIÈCES</span>
          <span>STATUT</span>
          <span>ACTION</span>
        </div>

        {visible ? (
          <div className="pf-demande">
            <div className="pf-demande__piece">
              <p className="pf-label">#{DEMANDE_DEMO.id} · {DEMANDE_DEMO.acheteur}</p>
              <p className="pf-body">{piece.nom}</p>
              <p className="pf-caption pf-muted">Réf. {piece.ref}</p>
            </div>
            <p className="pf-demande__quantite" data-label="QUANTITÉ">{DEMANDE_DEMO.quantite}</p>
            <p className="pf-label" data-label="MONTANT PIÈCES">{DEMANDE_DEMO.montant}</p>
            <p className="pf-demande__statut" data-label="STATUT">{LIBELLE_DECISION[demande0241]}</p>
            <Button as="a" href={`#/demande/${DEMANDE_DEMO.id}`} className="pf-demande__action">
              Voir la demande
            </Button>
          </div>
        ) : (
          <p className="pf-body pf-muted">Aucune demande dans cette catégorie.</p>
        )}
      </section>

      <section className="pf-carte-vendeur pf-carte-vendeur--douce pf-conseil-vendeur pf-demandes__parcours">
        <h2 className="pf-carte-piece__nom">Du client au vendeur, un seul état</h2>
        <p className="pf-body">
          Le prototype conserve la dernière demande de démonstration. Une confirmation actualise le
          stock et le suivi acheteur ; un refus laisse le stock inchangé.
        </p>
        <Button as="a" href="#/historique" variant="secondary" style={{ width: 300 }}>
          Consulter le suivi acheteur
        </Button>
      </section>
    </main>
  );
}

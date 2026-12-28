import { useState } from "react";
import Button from "../components/Button.jsx";
import Fenetre from "../components/Fenetre.jsx";
import { majSession, useSession } from "../session.js";
import { DEMANDE_DEMO } from "../data/compte.js";
import { PIECES } from "../data/catalogue.js";
import { LIBELLE_DECISION } from "./DemandesClients.jsx";

// Fenêtre « Réponse au client » affichée après la décision du vendeur
const REPONSES = {
  refusee: {
    titre: "Demande refusée",
    texte: "L’état de la demande a été mis à jour. Le stock n’a pas été modifié.",
  },
  confirmee: {
    titre: "Disponibilité confirmée",
    texte: "L’acheteur peut maintenant régler sa commande depuis son suivi. Le stock a été mis à jour.",
  },
};

export default function DetailDemande() {
  const { demande0241, stocks } = useSession();
  const piece = PIECES[DEMANDE_DEMO.pieceId];
  const stock = stocks[piece.id] ?? 0;
  const enAttente = demande0241 === "attente";
  const suffisant = stock >= DEMANDE_DEMO.quantite;

  // Le stock diminue une seule fois, à la confirmation ; un refus ne le change pas.
  const [confirmationRefus, setConfirmationRefus] = useState(false);
  const [reponse, setReponse] = useState(null); // null | "confirmee" | "refusee"
  const confirmer = () => {
    majSession({
      demande0241: "confirmee",
      // Après confirmation, l'acheteur choisit son moyen : Wave, Orange Money ou Espèces
      paiement: null,
      moyenPaiement: null,
      stocks: { ...stocks, [piece.id]: stock - DEMANDE_DEMO.quantite },
    });
    setReponse("confirmee");
  };
  const refuser = () => {
    setConfirmationRefus(false);
    majSession({ demande0241: "refusee", paiement: null, moyenPaiement: null });
    setReponse("refusee");
  };

  return (
    <main className="pf-vendeur-page">
      <div className="pf-vendeur-page__titre">
        <p className="pf-surtitre-vendeur">DEMANDES CLIENTS / #{DEMANDE_DEMO.id}</p>
        <h1 className="pf-h2">Détail de la demande</h1>
        <p className="pf-surtitre-vendeur" role="status">{LIBELLE_DECISION[demande0241]}</p>
      </div>

      <nav className="pf-nav-vendeur" aria-label="Navigation de la demande">
        <Button as="a" href="#/demandes" variant="secondary" style={{ width: 260 }}>Retour aux demandes</Button>
        <Button as="a" href="#/espace-vendeur" variant="secondary" style={{ width: 220 }}>Mes annonces</Button>
      </nav>

      <div className="pf-vendeur-page__colonnes">
        <div className="pf-detail-demande">
          <section className="pf-carte-vendeur pf-detail-demande__piece">
            <h2 className="pf-carte-piece__nom">La pièce demandée</h2>
            <div className="pf-detail-demande__produit">
              <img src={piece.photo} alt={piece.nom} />
              <div className="pf-detail-demande__description">
                <p className="pf-carte-piece__nom">{piece.nom}</p>
                <p className="pf-body pf-muted">Réf. {piece.ref}</p>
                <p className="pf-body pf-muted">
                  Véhicule déclaré : {piece.vehicule.replace(/ • /g, " · ")} (à confirmer)
                </p>
                <p className="pf-label">Quantité : {DEMANDE_DEMO.quantite}</p>
              </div>
            </div>
            <div className="pf-detail-demande__montant">
              <p className="pf-indicateur__libelle">Montant des pièces</p>
              <p className="pf-commande__prix">{DEMANDE_DEMO.montant}</p>
            </div>
          </section>

          <section className="pf-carte-vendeur pf-detail-demande__acheteur">
            <h2 className="pf-carte-piece__nom">Acheteur &amp; remise</h2>
            <p className="pf-label">{DEMANDE_DEMO.acheteur} · Profil de démonstration</p>
            <p className="pf-body">{DEMANDE_DEMO.remise}</p>
            <p className="pf-body pf-muted">
              Adresse précise, frais de livraison et mode de paiement à convenir directement entre
              acheteur et vendeur. Aucune coordonnée personnelle n’est créée ou envoyée.
            </p>
          </section>
        </div>

        <aside className="pf-carte-vendeur pf-carte-vendeur--reponse" aria-label="Votre réponse">
          <h2 className="pf-carte-piece__nom">Votre réponse</h2>
          <p className="pf-body pf-muted">Stock disponible : {stock} unité{stock > 1 ? "s" : ""}</p>

          {enAttente ? (
            <div className="pf-detail-demande__actions">
              <p className="pf-body">
                {suffisant
                  ? "Avant toute confirmation, vérifiez la disponibilité et le lien entre la référence, le numéro OE et le véhicule de l’acheteur. Si le lien manque, demandez un complément."
                  : "Stock insuffisant : ajoutez des unités dans « Mes annonces » avant de confirmer."}
              </p>
              <Button className="pf-pleine-largeur" disabled={!suffisant} onClick={confirmer}>
                Confirmer la disponibilité
              </Button>
              <Button
                variant="secondary"
                className="pf-pleine-largeur"
                aria-haspopup="dialog"
                onClick={() => setConfirmationRefus(true)}
              >
                Refuser la demande
              </Button>
              <p className="pf-caption pf-muted">
                Le stock diminue à la confirmation, pas à la réception de la demande.
              </p>
            </div>
          ) : (
            <div className="pf-detail-demande__actions">
              <span className={demande0241 === "confirmee" ? "pf-succes" : "pf-statut pf-statut--warning"}>
                {demande0241 === "confirmee" ? "DISPONIBILITÉ CONFIRMÉE" : "DEMANDE REFUSÉE"}
              </span>
              <p className="pf-body pf-muted">
                {demande0241 === "confirmee"
                  ? "L’acheteur peut maintenant payer sa commande depuis son suivi."
                  : "L’acheteur est informé. Votre stock reste inchangé."}
              </p>
            </div>
          )}

          <Button as="a" href="#/historique" variant="secondary" className="pf-pleine-largeur">
            Voir le suivi acheteur
          </Button>
          <p className="pf-caption pf-muted">
            Simulation uniquement : aucun paiement, aucun SMS et aucun message WhatsApp ne sont envoyés.
          </p>
        </aside>
      </div>

      <Fenetre
        ouvert={confirmationRefus}
        avecFermer={false}
        titre="Refuser cette demande ?"
        onFermer={() => setConfirmationRefus(false)}
      >
        <p className="pf-body">
          La demande passera dans l’onglet Traitées. Le stock ne sera pas modifié. Vous pourrez
          consulter la réponse dans le suivi acheteur.
        </p>
        <div className="pf-fenetre__decision">
          <Button variant="secondary" onClick={() => setConfirmationRefus(false)}>
            Conserver la demande
          </Button>
          <Button onClick={refuser}>Confirmer le refus</Button>
        </div>
      </Fenetre>

      <Fenetre
        ouvert={!!reponse}
        ton="marque"
        fermerPrincipal
        titre={REPONSES[reponse]?.titre || "Information"}
        onFermer={() => setReponse(null)}
      >
        <p className="pf-body">{REPONSES[reponse]?.texte || "Vous pouvez poursuivre votre visite."}</p>
        <p className="pf-caption pf-muted">
          Démo : aucun paiement n’est encaissé et aucun SMS ou message WhatsApp n’est envoyé.
        </p>
      </Fenetre>
    </main>
  );
}

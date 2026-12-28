import { useEffect, useState } from "react";
import TableauCommandes from "../components/TableauCommandes.jsx";
import Paiement from "../components/Paiement.jsx";
import FenetreCommande from "../components/FenetreCommande.jsx";
import { navigate } from "../router.js";
import { majSession, useSession } from "../session.js";
import { COMMANDES_HISTORIQUE, commandesSelonEtat, paiementsSelonEtat } from "../data/compte.js";

/** Notifications de démonstration (maquette « Historique des commandes et paiements »). */
const NOTIFICATIONS = [
  { titre: "Nouvelle annonce", texte: "Plaquettes de frein avant · Auto Pièces Dakar", lien: "/piece/plaquettes" },
  { titre: "Réponse du vendeur", texte: "Disponibilité et retrait à confirmer", lien: "/commander/plaquettes" },
  { titre: "Suivi de demande", texte: "Votre demande est en cours de traitement", lien: "/commander/plaquettes" },
  { titre: "Commande", texte: "Filtre à huile · Expédition en cours", lien: "/commander/filtre-huile" },
];

export default function Historique() {
  const session = useSession();
  // Étape à laquelle la fenêtre de paiement est ouverte (null : fermée)
  const [etapePaiement, setEtapePaiement] = useState(null);
  // Détail de la commande livrée PF-0238 (retour possible)
  const [commande, setCommande] = useState(false);
  const agir = (l) => {
    if (l.etapePaiement) setEtapePaiement(l.etapePaiement);
    else if (l.id === "PF-0238") setCommande(true);
    else if (l.lien) navigate(l.lien);
  };

  // « Ouvrir mes commandes » depuis la fiche pièce : on ouvre directement la commande livrée
  useEffect(() => {
    if (session.commandeOuverte === "PF-0238") {
      setCommande(true);
      majSession({ commandeOuverte: null });
    }
  }, [session.commandeOuverte]);

  const lignes = commandesSelonEtat(COMMANDES_HISTORIQUE, session).map((l) =>
    l.id === "PF-0238" && session.retour0238 === "envoye" ? { ...l, note: "Retour demandé · En attente du vendeur" } : l
  );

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

        <section className="pf-notifications" aria-labelledby="pf-notifications-titre">
          <h2 id="pf-notifications-titre" className="pf-notifications__titre">Notifications</h2>
          <p className="pf-notifications__sous-titre">Exemples d’activité récente</p>
          {NOTIFICATIONS.map((n) => (
            <button key={n.titre} type="button" className="pf-notification" onClick={() => navigate(n.lien)}>
              <span className="pf-notification__titre">{n.titre}</span>
              <span className="pf-notification__texte">{n.texte}</span>
            </button>
          ))}
        </section>

        <section className="pf-compte__section">
          <h2 className="pf-h2">Commandes et livraisons</h2>
          <TableauCommandes
            lignes={lignes}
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
      <FenetreCommande ouvert={commande} onFermer={() => setCommande(false)} />
      <Paiement
        ouvert={etapePaiement !== null}
        etapeInitiale={etapePaiement || "recapitulatif"}
        onFermer={() => setEtapePaiement(null)}
      />
    </main>
  );
}

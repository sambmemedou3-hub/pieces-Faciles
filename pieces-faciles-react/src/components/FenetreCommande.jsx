import { useEffect, useState } from "react";
import Fenetre from "./Fenetre.jsx";
import Button from "./Button.jsx";
import { majSession, useSession } from "../session.js";

/**
 * « Commande PF-0238 » (pièce livrée) : détails de livraison et demande de retour
 * quand la pièce ne convient pas. Aucun remboursement n'est déclenché.
 */
export default function FenetreCommande({ ouvert, onFermer }) {
  const { retour0238 } = useSession();
  // vue : "detail" | "motif" | "livraison"
  const [vue, setVue] = useState("detail");
  useEffect(() => {
    if (ouvert) setVue("detail");
  }, [ouvert]);

  if (vue === "livraison") {
    return (
      <Fenetre ouvert={ouvert} onFermer={() => setVue("detail")} compacte titre="Suivi de livraison" surtitre="LIVRAISON DE DÉMONSTRATION">
        <div className="pf-fenetre__duo">
          <p className="pf-caption pf-muted">PF-0238</p>
          <span className="pf-statut pf-statut--success">Livré</span>
        </div>
        <div>
          <p className="pf-fenetre__sous-titre">Plaquettes de frein avant</p>
          <p className="pf-label pf-prix">18 500 FCFA</p>
          <p className="pf-caption pf-muted">Remise à Pikine · 14 mai 2026</p>
        </div>
        <ul className="pf-etapes-livraison">
          <li>Commande confirmée</li>
          <li>Colis expédié</li>
          <li>Remis au destinataire</li>
        </ul>
      </Fenetre>
    );
  }

  return (
    <Fenetre ouvert={ouvert} onFermer={onFermer} compacte avecFermer={false} titre="Commande PF-0238">
      <p className="pf-body pf-muted">Plaquettes de frein avant · 18 500 FCFA · Livré</p>
      <div className="pf-rangee-boutons">
        <Button variant="marque" onClick={() => setVue("livraison")}>
          Détails de livraison
        </Button>
        <Button variant="marque" onClick={onFermer}>
          Fermer le détail
        </Button>
      </div>

      {retour0238 === "envoye" ? (
        <div className="pf-retour" role="status">
          <p className="pf-retour__titre">Demande de retour envoyée</p>
          <p className="pf-body pf-muted">
            En attente de la réponse d’Auto Pièces Dakar. Le vendeur vous précisera les modalités de retour.
          </p>
        </div>
      ) : vue === "motif" ? (
        <div className="pf-retour">
          <p className="pf-retour__surtitre">MOTIF DU RETOUR</p>
          <p className="pf-body">La pièce reçue ne convient pas à mon véhicule.</p>
          <p className="pf-body pf-muted">
            Auto Pièces Dakar vous indiquera comment renvoyer la pièce. Aucun remboursement n’est déclenché par
            cette demande.
          </p>
          <div className="pf-rangee-boutons">
            <Button onClick={() => majSession({ retour0238: "envoye" })}>Envoyer au vendeur</Button>
            <Button variant="marque" onClick={() => setVue("detail")}>
              Annuler la demande
            </Button>
          </div>
        </div>
      ) : (
        <Button variant="marque" className="pf-fenetre__gauche" onClick={() => setVue("motif")}>
          La pièce ne convient pas
        </Button>
      )}
    </Fenetre>
  );
}

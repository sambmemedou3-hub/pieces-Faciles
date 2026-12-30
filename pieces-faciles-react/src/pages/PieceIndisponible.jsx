import Button from "../components/Button.jsx";
import AlerteMessage from "../components/AlerteMessage.jsx";
import { PIECES } from "../data/catalogue.js";
import { majSession, useSession } from "../session.js";

/**
 * Maquette « App • 06 Pièce indisponible » : être prévenu du retour en stock,
 * par SMS (message simple) ou sur WhatsApp.
 * Exemple de démonstration : la pièce est présentée comme indisponible pour illustrer l'alerte.
 */
export default function PieceIndisponible({ id }) {
  const piece = PIECES[id] || PIECES.plaquettes;
  const { canalAlerte } = useSession();

  return (
    <main className="pf-contenu pf-indisponible">
      <Button variant="secondary" style={{ width: 250 }} onClick={() => window.history.back()}>
        Retour
      </Button>

      <p className="pf-fil">
        <a href="#/">Accueil</a> / <a href="#/pieces">Pièces</a> / Pièce indisponible
      </p>

      <div className="pf-indisponible__grille">
        <div className="pf-bloc pf-indisponible__visuel">
          <img src={piece.visuel} alt={piece.nom} />
        </div>

        <section className="pf-bloc pf-indisponible__alerte" aria-labelledby="pf-indisponible-titre">
          <span className="pf-badge-etat pf-badge-etat--danger">Indisponible</span>
          <h1 id="pf-indisponible-titre" className="pf-h2">{piece.nom}</h1>
          <p className="pf-body pf-muted">
            On vous prévient par SMS ou sur WhatsApp si cette pièce revient en stock.
          </p>
          <AlerteMessage
            objet="si cette pièce revient en stock"
            canalInitial={canalAlerte || "sms"}
            onEnregistre={(canal) => majSession({ canalAlerte: canal })}
          />
          <p className="pf-note-discrete">
            Exemple de démonstration : la pièce est présentée comme indisponible pour illustrer l’alerte.
          </p>
        </section>
      </div>
    </main>
  );
}

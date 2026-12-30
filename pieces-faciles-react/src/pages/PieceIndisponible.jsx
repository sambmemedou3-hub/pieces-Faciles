import Button from "../components/Button.jsx";
import AlerteMessage from "../components/AlerteMessage.jsx";
import { PIECES, PIECES_SANS_ANNONCE } from "../data/catalogue.js";
import { majSession, useSession } from "../session.js";

/**
 * Maquette « App • 06 Pièce indisponible » : être prévenu par SMS (message simple)
 * ou sur WhatsApp.
 * - Pièce du catalogue (ex. plaquettes) : exemple de rupture de stock, alerte au retour en stock.
 * - Pièce sans annonce (étrier, disque, depuis la vue éclatée de l'accueil) : aucun vendeur
 *   ne la propose encore ; on montre la vraie pièce et l'alerte prévient dès qu'elle est proposée.
 */
export default function PieceIndisponible({ id }) {
  const sansAnnonce = PIECES_SANS_ANNONCE[id];
  const piece = sansAnnonce || PIECES[id] || PIECES.plaquettes;
  const { canalAlerte } = useSession();

  return (
    <main className="pf-contenu pf-indisponible">
      <Button variant="secondary" style={{ width: 250 }} onClick={() => window.history.back()}>
        Retour
      </Button>

      <p className="pf-fil">
        <a href="#/">Accueil</a> / <a href="#/pieces">Pièces</a> / {sansAnnonce ? "Pièce à demander" : "Pièce indisponible"}
      </p>

      <div className="pf-indisponible__grille">
        <figure className="pf-bloc pf-indisponible__visuel">
          <img src={piece.visuel} alt={piece.alt || piece.nom} />
          {sansAnnonce && (
            <figcaption className="pf-caption pf-muted">
              {sansAnnonce.credit.lien ? (
                <a className="pf-text-link" href={sansAnnonce.credit.lien} target="_blank" rel="noreferrer">
                  {sansAnnonce.credit.texte}
                </a>
              ) : (
                sansAnnonce.credit.texte
              )}
            </figcaption>
          )}
        </figure>

        <section className="pf-bloc pf-indisponible__alerte" aria-labelledby="pf-indisponible-titre">
          {sansAnnonce ? (
            <span className="pf-badge-etat pf-badge-etat--neutre">Pas encore proposée</span>
          ) : (
            <span className="pf-badge-etat pf-badge-etat--danger">Indisponible</span>
          )}
          <h1 id="pf-indisponible-titre" className="pf-h2">{piece.nom}</h1>
          <p className="pf-body pf-muted">
            {sansAnnonce
              ? "Aucun vendeur ne propose encore cette pièce sur Pièces Faciles. On vous prévient par SMS ou sur WhatsApp dès qu’un vendeur la propose."
              : "On vous prévient par SMS ou sur WhatsApp si cette pièce revient en stock."}
          </p>
          <AlerteMessage
            objet={sansAnnonce ? "dès qu’un vendeur propose cette pièce" : "si cette pièce revient en stock"}
            canalInitial={canalAlerte || "sms"}
            onEnregistre={(canal) => majSession({ canalAlerte: canal })}
          />
          {sansAnnonce ? (
            <Button as="a" variant="secondary" href="#/pieces/freinage" className="pf-pleine-largeur">
              Voir les pièces de freinage disponibles
            </Button>
          ) : (
            <p className="pf-note-discrete">
              Exemple de démonstration : la pièce est présentée comme indisponible pour illustrer l’alerte.
            </p>
          )}
        </section>
      </div>
    </main>
  );
}

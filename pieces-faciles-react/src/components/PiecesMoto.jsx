import { PIECES_MOTO } from "../data/motos.js";

/**
 * Pièces détachées moto courantes (photos d'exemple).
 * Aucune n'est présentée comme compatible : il n'y a pas encore d'annonce moto dans la démo.
 */
export default function PiecesMoto({ compact = false }) {
  return (
    <section className={`pf-pieces-moto${compact ? " pf-pieces-moto--compact" : ""}`} aria-labelledby="pf-pieces-moto-titre">
      <div className="pf-pieces-moto__entete">
        <h3 className="pf-pieces-moto__titre" id="pf-pieces-moto-titre">Pièces détachées moto · exemples</h3>
        <p className="pf-pieces-moto__aide">
          Photos d’exemple. Aucune de ces pièces n’est encore déclarée compatible avec une moto précise : confirmez avec le vendeur.
        </p>
      </div>
      <ul className="pf-pieces-moto__liste">
        {PIECES_MOTO.map((p) => (
          <li key={p.id} className="pf-piece-moto">
            <img className="pf-piece-moto__photo" src={p.photo} alt="" loading="lazy" />
            <span className="pf-piece-moto__categorie">{p.categorie}</span>
            <span className="pf-piece-moto__nom">{p.nom}</span>
            {!compact && <span className="pf-piece-moto__conseil">{p.conseil}</span>}
            <span className="pf-piece-moto__statut">À confirmer</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

import { STATUTS } from "../data/compte.js";

/**
 * Tableau commandes / paiements. Deux densités :
 *  - « compte » : référence en gras puis nom de la pièce, date sur deux lignes (Mon compte)
 *  - « historique » : référence discrète puis nom de la pièce en gras (Historique)
 * Sur petit écran, chaque ligne devient une carte.
 */
export default function TableauCommandes({ lignes, colonnes, densite = "compte", onAction }) {
  return (
    <div className={`pf-tableau pf-tableau--${densite}`} role="table">
      <div className="pf-tableau__entete" role="row">
        {colonnes.map((c) => (
          <span key={c} role="columnheader">{c}</span>
        ))}
      </div>
      {lignes.map((l) => {
        const statut = STATUTS[l.statut];
        return (
          <div key={l.id} className="pf-tableau__ligne" role="row">
            <div className="pf-tableau__cellule pf-tableau__ref" role="cell">
              <span className="pf-tableau__id">{l.id}</span>
              <span className="pf-tableau__piece">{l.piece}</span>
              {l.note && <span className="pf-statut-retour">{l.note}</span>}
            </div>
            <div className="pf-tableau__cellule pf-tableau__date" role="cell" data-label={colonnes[1]}>
              {densite === "compte" ? (
                <>
                  <span>{l.date}</span>
                  <small>{l.mention}</small>
                </>
              ) : (
                <span>{l.mention ? `${l.date} · ${l.mention}` : l.date}</span>
              )}
            </div>
            <div className="pf-tableau__cellule pf-tableau__montant" role="cell" data-label={colonnes[2]}>
              {l.montant}
            </div>
            <div className="pf-tableau__cellule" role="cell" data-label={colonnes[3]}>
              <span className={`pf-statut pf-statut--${statut.ton}`}>{statut.libelle}</span>
            </div>
            <div className="pf-tableau__cellule pf-tableau__action" role="cell">
              <button type="button" className="pf-btn pf-btn--secondary" onClick={() => onAction?.(l)}>
                {l.action}
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}

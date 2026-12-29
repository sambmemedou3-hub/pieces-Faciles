import { navigate } from "../router.js";

/**
 * Maquette mobile « Véhicule de la recherche » + « Alerte · Compatibilité à confirmer ».
 * Rappelle le véhicule utilisé pour les résultats et propose d’en changer.
 */
export default function BandeauVehicule({ vehicule }) {
  return (
    <div className="pf-bandeau-vehicule-bloc">
      <div className="pf-bandeau-vehicule">
        <p className="pf-bandeau-vehicule__nom">Véhicule : {vehicule}</p>
        <button
          type="button"
          className="pf-bandeau-vehicule__changer"
          onClick={() => navigate("/enregistrer-vehicule")}
        >
          Changer de véhicule
        </button>
      </div>
      <div className="pf-alerte-compat" role="note">
        <p className="pf-alerte-compat__titre">Compatibilité à confirmer</p>
        <p className="pf-alerte-compat__texte">Demandez au vendeur si la pièce convient à votre véhicule.</p>
      </div>
    </div>
  );
}

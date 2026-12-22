import { useId, useState } from "react";
import interrupteurActive from "../assets/interrupteur-active.svg";
import interrupteurDesactive from "../assets/interrupteur-desactive.svg";

const EXEMPLE = "Pikine, Dakar";

/**
 * Localisation de la boutique : adresse ou quartier facultatif et partage
 * dans la recherche, que le vendeur active ou arrête à tout moment.
 * variante « douce » (création de boutique) ou « panneau » (espace vendeur).
 */
export default function LocalisationBoutique({ adresse, partage, onChange, variante = "douce", onApercu }) {
  const id = useId();
  const [manquante, setManquante] = useState(false);
  const remplie = adresse.trim() !== "";

  const majAdresse = (valeur) => {
    setManquante(false);
    // Sans adresse, rien ne peut être partagé.
    onChange({ adresse: valeur, partage: valeur.trim() ? partage : false });
  };

  const basculer = () => {
    if (!partage && !remplie) {
      setManquante(true);
      return;
    }
    setManquante(false);
    onChange({ adresse, partage: !partage });
  };

  return (
    <section className={`pf-localisation pf-localisation--${variante}`} aria-labelledby={`${id}-titre`}>
      <h2 id={`${id}-titre`} className="pf-localisation__titre">Localisation de la boutique</h2>

      <label className="pf-champ-boutique">
        <span>Adresse ou quartier (facultatif)</span>
        <input
          type="text"
          placeholder={EXEMPLE}
          value={adresse}
          onChange={(e) => majAdresse(e.target.value)}
        />
      </label>

      <button
        type="button"
        className="pf-localisation__lien"
        onClick={() => majAdresse(remplie ? "" : EXEMPLE)}
      >
        {remplie ? "Effacer l’adresse" : `Utiliser l’exemple : ${EXEMPLE}`}
      </button>

      <button
        type="button"
        role="switch"
        aria-checked={partage}
        className="pf-localisation__partage"
        onClick={basculer}
      >
        <span className="pf-localisation__libelle">
          <span className="pf-localisation__nom">Partager dans la recherche</span>
          <span className={`pf-localisation__etat${partage ? " pf-localisation__etat--actif" : ""}`}>
            {partage ? "Activé · Adresse visible" : "Désactivé · Adresse masquée"}
          </span>
        </span>
        <img src={partage ? interrupteurActive : interrupteurDesactive} alt="" width="48" height="28" />
      </button>

      {manquante && (
        <p className="pf-localisation__alerte" role="alert">
          Renseignez une adresse ou un quartier pour activer le partage.
        </p>
      )}

      <p className="pf-caption pf-muted">
        Vous choisissez ce que vous partagez et pouvez arrêter à tout moment. Votre adresse ou
        quartier sert uniquement à la recherche. Aucun suivi du téléphone.
      </p>

      {onApercu && (
        <button type="button" className="pf-localisation__lien" onClick={onApercu}>
          Voir les résultats côté acheteur
        </button>
      )}
    </section>
  );
}

import { useState } from "react";
import Button from "../components/Button.jsx";
import { navigate } from "../router.js";
import { majSession } from "../session.js";
import iconeVoiture from "../assets/type-voiture.svg";
import iconeMoto from "../assets/type-moto.svg";
import ChoixParMarque from "../components/ChoixParMarque.jsx";

const CHAMPS = [
  { id: "marque", label: "Marque", exemple: "Toyota" },
  { id: "modele", label: "Modèle", exemple: "Corolla" },
  { id: "annee", label: "Année", exemple: "2016", type: "number" },
  { id: "motorisation", label: "Motorisation", exemple: "1.6 L · Essence" },
];

export default function EnregistrerVehicule() {
  const [valeurs, setValeurs] = useState({ marque: "", modele: "", annee: "", motorisation: "" });
  const [type, setType] = useState("voiture");
  const [mode, setMode] = useState("marque"); // marque | manuel
  const parMarque = type === "voiture" && mode === "marque";

  const enregistrer = (e) => {
    e.preventDefault();
    // Champs vides : on reprend le véhicule de démonstration indiqué en exemple.
    const vehicule = Object.fromEntries(
      CHAMPS.map((c) => [c.id, valeurs[c.id].trim() || c.exemple])
    );
    majSession({ vehicule });
    navigate("/vehicule-enregistre");
  };

  return (
    <main className="pf-vehicule">
      <form className={`pf-carte-vehicule${parMarque ? " pf-carte-vehicule--large" : ""}`} onSubmit={enregistrer}>
        <p className="pf-surtitre-compte pf-surtitre-compte--brand">MON VÉHICULE</p>
        <h1 className="pf-carte-vehicule__titre">
          <span className="pf-bureau-texte">Enregistrer un véhicule</span>
          <span className="pf-mobile-texte">Choisissez votre véhicule</span>
        </h1>
        <p className="pf-connexion__texte">
          {parMarque
            ? "Choisissez la marque, puis le modèle, l’année et le moteur."
            : "Vérifiez les informations du véhicule de démonstration avant de l’enregistrer."}
        </p>

        <fieldset className="pf-type-vehicule">
          <legend>Type de véhicule</legend>
          <div className="pf-type-vehicule__choix">
            {[
              ["voiture", "Voiture", iconeVoiture],
              ["moto", "Moto", iconeMoto],
            ].map(([id, libelle, icone]) => (
              <button
                key={id}
                type="button"
                className="pf-type-vehicule__option"
                aria-pressed={type === id}
                onClick={() => setType(id)}
              >
                <img src={icone} alt="" width="24" height="24" />
                <span>{libelle}</span>
                {type === id && (
                  <span className="pf-type-vehicule__check" aria-label="Catégorie sélectionnée">
                    ✓
                  </span>
                )}
              </button>
            ))}
          </div>
          {type === "moto" && (
            <div className="pf-type-vehicule__moto" role="status">
              <p className="pf-type-vehicule__moto-titre">Moto</p>
              <p>Aucun modèle moto n’est disponible dans cette démonstration. Vous pouvez revenir à Voiture.</p>
            </div>
          )}
        </fieldset>

        {type === "voiture" && (
          <div className="pf-mode-vehicule" role="group" aria-label="Façon de choisir le véhicule">
            {[
              ["marque", "Par marque"],
              ["manuel", "Saisie manuelle"],
            ].map(([id, libelle]) => (
              <Button
                key={id}
                variant="marque"
                aria-pressed={mode === id}
                className={mode === id ? "pf-btn--choisi-marque" : ""}
                onClick={() => setMode(id)}
              >
                {libelle}
              </Button>
            ))}
          </div>
        )}

        {parMarque && <ChoixParMarque onSaisieManuelle={() => setMode("manuel")} />}

        {type === "voiture" && mode === "manuel" && CHAMPS.map((c) => (
          <label key={c.id} className="pf-champ-vehicule">
            <span>{c.label}</span>
            <input
              type={c.type || "text"}
              inputMode={c.type === "number" ? "numeric" : undefined}
              min={c.type === "number" ? 1950 : undefined}
              max={c.type === "number" ? 2030 : undefined}
              placeholder={c.exemple}
              value={valeurs[c.id]}
              onChange={(e) => setValeurs({ ...valeurs, [c.id]: e.target.value })}
            />
          </label>
        ))}

        {!parMarque && (
          <Button type="submit" className="pf-pleine-largeur pf-carte-vehicule__cta" disabled={type === "moto"}>
            Enregistrer mon véhicule
          </Button>
        )}
      </form>
    </main>
  );
}

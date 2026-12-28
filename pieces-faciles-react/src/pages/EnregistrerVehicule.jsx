import { useState } from "react";
import Button from "../components/Button.jsx";
import { navigate } from "../router.js";
import { majSession } from "../session.js";

const CHAMPS = [
  { id: "marque", label: "Marque", exemple: "Toyota" },
  { id: "modele", label: "Modèle", exemple: "Corolla" },
  { id: "annee", label: "Année", exemple: "2016", type: "number" },
  { id: "motorisation", label: "Motorisation", exemple: "1.6 L · Essence" },
];

export default function EnregistrerVehicule() {
  const [valeurs, setValeurs] = useState({ marque: "", modele: "", annee: "", motorisation: "" });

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
      <form className="pf-carte-vehicule" onSubmit={enregistrer}>
        <p className="pf-surtitre-compte pf-surtitre-compte--brand">MON VÉHICULE</p>
        <h1 className="pf-carte-vehicule__titre">Enregistrer un véhicule</h1>
        <p className="pf-connexion__texte">
          Vérifiez les informations du véhicule de démonstration avant de l’enregistrer.
        </p>

        {CHAMPS.map((c) => (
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

        <Button type="submit" className="pf-pleine-largeur pf-carte-vehicule__cta">
          Enregistrer mon véhicule
        </Button>
      </form>
    </main>
  );
}

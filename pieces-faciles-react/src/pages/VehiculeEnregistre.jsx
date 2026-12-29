import { useEffect } from "react";
import Button from "../components/Button.jsx";
import { navigate } from "../router.js";
import { useSession } from "../session.js";

const DELAI = 5000;

export default function VehiculeEnregistre() {
  const { vehicule } = useSession();
  const v = vehicule || { marque: "Toyota", modele: "Corolla", annee: "2016" };

  // Redirection automatique vers les pièces compatibles après 5 s
  useEffect(() => {
    const t = setTimeout(() => navigate("/pieces"), DELAI);
    return () => clearTimeout(t);
  }, []);

  return (
    <main className="pf-vehicule pf-vehicule--succes">
      <section className="pf-carte-vehicule pf-carte-vehicule--succes" aria-live="polite">
        <span className="pf-succes">ENREGISTREMENT RÉUSSI</span>
        <h1 className="pf-carte-vehicule__titre pf-carte-vehicule__titre--grand">Véhicule enregistré</h1>
        <p className="pf-vehicule-nom">
          {v.marque} {v.modele} · {v.annee}
        </p>
        <p className="pf-connexion__texte">
          Vous pouvez rechercher par référence OE ou voir les résultats pour ce véhicule.
        </p>
        <div className="pf-delai">
          <div className="pf-delai__rail">
            <div className="pf-delai__barre" style={{ animationDuration: `${DELAI}ms` }} />
          </div>
          <p>Redirection automatique après 5 s</p>
        </div>
        <Button variant="secondary" className="pf-pleine-largeur" onClick={() => navigate("/pieces")}>
          Continuer maintenant
        </Button>
      </section>
    </main>
  );
}

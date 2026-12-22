import Button from "./Button.jsx";
import { useSession } from "../session.js";

/**
 * Barre « Langue et aide · Français / Wolof » (maquettes mobiles retouchées) :
 * rappelle la langue préférée choisie dans Mon compte et ouvre l'aide en wolof.
 * mobileSeulement : affichée uniquement sur petit écran (pages hors accueil).
 * bureauSeulement : masquée sur mobile (accueil : la maquette App y place « Par photo »).
 */
export default function BarreLangue({ mobileSeulement = false, bureauSeulement = false }) {
  const { langue } = useSession();
  const wolof = langue === "Wolof";

  return (
    <div
      className={`pf-barre-langue${mobileSeulement ? " pf-barre-langue--mobile" : ""}${bureauSeulement ? " pf-barre-langue--bureau" : ""}${wolof ? " pf-barre-langue--wolof" : ""}`}
      role="region"
      aria-label="Langue et aide"
    >
      <span>
        {wolof ? "Wolof · Ndimbal ci wolof" : "Langue : Français · Aide disponible en wolof"}
      </span>
      <Button as="a" href="#/aide-wolof" variant={wolof ? "primary" : "secondary"}>
        {wolof ? "Ubbi ndimbal bi · Ouvrir l’aide" : "Wolof · Texte et voix"}
      </Button>
    </div>
  );
}

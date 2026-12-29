import Button from "./Button.jsx";
import { navigate } from "../router.js";
import { majSession, useSession } from "../session.js";

/**
 * Barre « Langue et aide · Français / Wolof ».
 * Choisir le wolof l’enregistre comme langue du site (toutes les pages s’affichent en wolof)
 * et ouvre l’aide en wolof. En wolof, « Farañse » permet de revenir au français partout.
 * mobileSeulement : affichée uniquement sur petit écran (pages hors accueil, en français).
 * bureauSeulement : masquée sur mobile (accueil en français : la maquette App y place « Par photo »).
 */
export default function BarreLangue({ mobileSeulement = false, bureauSeulement = false }) {
  const { langue } = useSession();
  const wolof = langue === "Wolof";

  return (
    <div
      className={`pf-barre-langue${mobileSeulement ? " pf-barre-langue--mobile" : ""}${bureauSeulement ? " pf-barre-langue--bureau" : ""}${wolof ? " pf-barre-langue--wolof" : ""}`}
      role="region"
      aria-label={wolof ? "Làkk ak ndimbal" : "Langue et aide"}
      lang={wolof ? "wo" : "fr"}
    >
      <span>{wolof ? "Wolof · Ndimbal ci wolof" : "Langue : Français · Aide disponible en wolof"}</span>
      {wolof ? (
        <div className="pf-barre-langue__actions">
          <Button as="a" href="#/aide-wolof">Ubbi ndimbal bi</Button>
          <Button variant="secondary" lang="fr" onClick={() => majSession({ langue: "Français" })}>
            Farañse
          </Button>
        </div>
      ) : (
        <Button
          variant="secondary"
          onClick={() => {
            majSession({ langue: "Wolof" });
            navigate("/aide-wolof");
          }}
        >
          Wolof · Texte et voix
        </Button>
      )}
    </div>
  );
}

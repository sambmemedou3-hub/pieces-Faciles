import { majSession, useSession } from "../session.js";
import soleil from "../assets/soleil.svg";

/** Interrupteur Clair / Sombre (rail 116 × 48, curseur 64 × 40). */
export default function ThemeToggle() {
  const { theme } = useSession();
  const sombre = theme === "sombre";
  return (
    <button
      type="button"
      role="switch"
      aria-checked={sombre}
      aria-label="Basculer entre le thème clair et sombre"
      className={`pf-theme-toggle${sombre ? " pf-theme-toggle--sombre" : ""}`}
      onClick={() => majSession({ theme: sombre ? "clair" : "sombre" })}
    >
      <span className="pf-theme-toggle__curseur">
        {sombre ? (
          <span className="pf-theme-toggle__lune" aria-hidden="true">☾</span>
        ) : (
          <img src={soleil} alt="" width="24" height="24" />
        )}
      </span>
    </button>
  );
}

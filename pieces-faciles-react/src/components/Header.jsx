import { useState } from "react";
import Button from "./Button.jsx";
import { navigate } from "../router.js";
import { majSession, useSession } from "../session.js";
import logo from "../assets/logo.png";
import userIcon from "../assets/user.svg";

/**
 * En-tête du site : logo officiel en couleurs sur toutes les pages (maquettes v2).
 * wolof : libellés de la page « Aide en wolof » (maquette v2 en wolof).
 * boutonTheme : bouton « Mode sombre / Mode clair » à droite de l'en-tête (accueil des maquettes).
 */
export default function Header({ onNavigate, actif, wolof = false, boutonTheme = false }) {
  const [menuOuvert, setMenuOuvert] = useState(false);
  const { connecte, theme } = useSession();

  const aller = (key) => {
    setMenuOuvert(false);
    onNavigate(key);
  };

  return (
    <header className={`pf-header${boutonTheme ? " pf-header--theme" : ""}`}>
      <div className="pf-header__inner">
        <button
          type="button"
          className="pf-header__brand"
          onClick={() => aller("haut")}
          aria-label="Pièces Faciles — retour à l’accueil"
        >
          <img src={logo} alt="Pièces Faciles" width="128" height="48" />
        </button>

        <nav
          id="pf-menu"
          className={`pf-header__links${menuOuvert ? " pf-header__links--ouvert" : ""}`}
          aria-label="Navigation principale"
        >
          <button type="button" onClick={() => aller("recherche")}>
            {wolof ? "Wut pjes" : "Trouver une pièce"}
          </button>
          <button type="button" onClick={() => aller("fonctionnement")}>
            {wolof ? "Naka la di doxe?" : "Comment ça marche"}
          </button>
          <button type="button" onClick={() => aller("vendeurs")}>
            {wolof ? "Jaaykat yi" : "Vendeurs"}
          </button>
          {!wolof && <button
            type="button"
            className={actif === "historique" ? "pf-header__link--actif" : "pf-header__link--regular"}
            aria-current={actif === "historique" ? "page" : undefined}
            onClick={() => {
              setMenuOuvert(false);
              navigate("/historique");
            }}
          >
            Historique
          </button>}
        </nav>

        <div className="pf-header__account">
          <Button
            variant="secondary"
            className="pf-header__account-btn"
            aria-label={wolof ? "Sama konto" : "Mon espace"}
            onClick={() => navigate(connecte ? "/compte" : "/connexion")}
          >
            <img src={userIcon} alt="" width="24" height="24" />
            <span className="pf-header__account-label">{wolof ? "Sama konto" : "Mon espace"}</span>
          </Button>
          <button
            type="button"
            className="pf-header__burger"
            aria-expanded={menuOuvert}
            aria-controls="pf-menu"
            aria-label={menuOuvert ? "Fermer le menu" : "Ouvrir le menu"}
            onClick={() => setMenuOuvert(!menuOuvert)}
          >
            <span />
            <span />
            <span />
          </button>
        </div>

        {(boutonTheme || wolof) && (
          <Button
            variant="secondary"
            className={`pf-header__theme${wolof ? " pf-header__theme--wolof" : ""}`}
            aria-pressed={theme === "sombre"}
            onClick={() => majSession({ theme: theme === "sombre" ? "clair" : "sombre" })}
          >
            {wolof ? "Leer ak lëndëm" : theme === "sombre" ? "Mode clair" : "Mode sombre"}
          </Button>
        )}
      </div>
    </header>
  );
}

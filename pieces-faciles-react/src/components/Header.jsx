import { useState } from "react";
import Button from "./Button.jsx";
import { navigate } from "../router.js";
import { useSession } from "../session.js";
import logo from "../assets/logo.png";
import userIcon from "../assets/user.svg";

/** En-tête du site : logo officiel en couleurs sur toutes les pages (maquettes v2). */
export default function Header({ onNavigate, actif }) {
  const [menuOuvert, setMenuOuvert] = useState(false);
  const { connecte } = useSession();

  const aller = (key) => {
    setMenuOuvert(false);
    onNavigate(key);
  };

  return (
    <header className="pf-header">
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
            Trouver une pièce
          </button>
          <button type="button" onClick={() => aller("fonctionnement")}>
            Comment ça marche
          </button>
          <button type="button" onClick={() => aller("vendeurs")}>
            Vendeurs
          </button>
          <button
            type="button"
            className={actif === "historique" ? "pf-header__link--actif" : "pf-header__link--regular"}
            aria-current={actif === "historique" ? "page" : undefined}
            onClick={() => {
              setMenuOuvert(false);
              navigate("/historique");
            }}
          >
            Historique
          </button>
        </nav>

        <div className="pf-header__account">
          <Button
            variant="secondary"
            className="pf-header__account-btn"
            aria-label="Mon espace"
            onClick={() => navigate(connecte ? "/compte" : "/connexion")}
          >
            <img src={userIcon} alt="" width="24" height="24" />
            <span className="pf-header__account-label">Mon espace</span>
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
      </div>
    </header>
  );
}

import { useState } from "react";
import Fenetre, { FenetreContact } from "./Fenetre.jsx";
import monogramme from "../assets/monogramme-pf.svg";

// Textes de la fenêtre « Information » selon le lien du pied de page
const INFOS = {
  aide: {
    titre: "Comment utiliser Pièces Faciles ?",
    texte:
      "Indiquez votre véhicule, vérifiez la référence puis envoyez une demande au vendeur. Les formulaires proposent des exemples pour cette démonstration.",
  },
  confidentialite: {
    titre: "Confidentialité",
    texte: "Cette maquette ne collecte aucune coordonnée réelle et n’effectue aucune transaction.",
  },
};

export default function Footer({ onNavigate, wolof = false }) {
  const [fenetre, setFenetre] = useState(null); // null | "aide" | "confidentialite" | "contact"
  const fermer = () => setFenetre(null);
  const info = INFOS[fenetre];

  return (
    <footer className="pf-footer">
      <div className="pf-footer__content">
        <div className="pf-footer__cols">
          <div className="pf-footer__brand">
            <div className="pf-signature">
              <img
                className="pf-signature__mono"
                src={monogramme}
                alt=""
                width="26.736"
                height="16.303"
              />
              <span className="pf-signature__word pf-signature__word--1">PIÈCES</span>
              <span className="pf-signature__word pf-signature__word--2">FACILES</span>
              <span className="pf-signature__accent" />
            </div>
            <p className="pf-footer__note">
              {wolof
                ? "Pièces Faciles dafay jokkale jëndkat yi ak jaaykat yi. Dëggool ak jaaykat bi ci fey ak ni ngay jële sa pjes."
                : "Pièces Faciles met acheteurs et vendeurs en relation. Paiement et modalités de remise à convenir directement avec le vendeur."}
            </p>
          </div>

          <div className="pf-footer__col">
            <p className="pf-footer__title">{wolof ? "Gëstu" : "Explorer"}</p>
            <button type="button" className="pf-footer__link pf-footer__link--sm" onClick={() => onNavigate("recherche")}>
              {wolof ? "Wut pjes" : "Trouver une pièce"}
            </button>
            <button type="button" className="pf-footer__link" onClick={() => onNavigate("vendeurs")}>
              {wolof ? "Jaaykat yi" : "Vendeurs"}
            </button>
          </div>

          <div className="pf-footer__col">
            <p className="pf-footer__title">{wolof ? "Ndimbal" : "Assistance"}</p>
            <button type="button" className="pf-footer__link" onClick={() => setFenetre("aide")}>{wolof ? "Ndimbal" : "Aide"}</button>
            {!wolof && <a href="#/aide-wolof" className="pf-footer__link pf-footer__link--sm">Aide en wolof</a>}
            <button type="button" className="pf-footer__link" onClick={() => setFenetre("contact")}>
              {wolof ? "Jokkoo ak nun" : "Nous contacter"}
            </button>
          </div>
        </div>

        <div className="pf-footer__sep" />

        <div className="pf-footer__legal">
          <p>{wolof ? "Pièces Faciles · Misaal bu ñuy wone" : "Pièces Faciles · Prototype de démonstration"}</p>
          <div className="pf-footer__legal-liens">
            {!wolof && <a href="#/admin/acces" className="pf-footer__link">Console de gestion</a>}
            <button type="button" className="pf-footer__link" onClick={() => setFenetre("confidentialite")}>
              {wolof ? "Sutura" : "Confidentialité"}
            </button>
          </div>
        </div>
      </div>

      <Fenetre ouvert={!!info} compacte ton="marque" titre={info?.titre || "Information"} onFermer={fermer}>
        <p className="pf-body pf-muted">{info?.texte || "Vous pouvez poursuivre votre visite."}</p>
      </Fenetre>
      <FenetreContact ouvert={fenetre === "contact"} onFermer={fermer} />
    </footer>
  );
}

import logo from "../assets/logo.png";

/**
 * En-tête réduit des parcours compte et véhicule : logo + « Retour à l’accueil ».
 * variante « compte » (contour fin, texte foncé) ou « vehicule » (bouton secondaire standard).
 * retour : destination du bouton de droite (par défaut l'accueil).
 */
export default function SimpleHeader({ variante = "compte", retour = { href: "#/", libelle: "Retour à l’accueil" } }) {
  return (
    <header className={`pf-simple-header pf-simple-header--${variante}`}>
      <a href="#/" className="pf-simple-header__logo" aria-label="Pièces Faciles — accueil">
        <img src={logo} alt="Pièces Faciles" width="128" height="48" />
      </a>
      <a href={retour.href} className={`pf-btn pf-btn--secondary pf-simple-header__retour`}>
        {retour.libelle}
      </a>
    </header>
  );
}

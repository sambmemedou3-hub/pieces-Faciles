import { useState } from "react";

/** Icône de partage de la maquette (trait en couleur du texte, pour le thème sombre). */
export function IconePartage() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
      <path
        d="M9 11.25V2.25M12 5.25L9 2.25L6 5.25M3.75 9V14.25C3.75 14.6478 3.90804 15.0294 4.18934 15.3107C4.47064 15.592 4.85218 15.75 5.25 15.75H12.75C13.1478 15.75 13.5294 15.592 13.8107 15.3107C14.092 15.0294 14.25 14.6478 14.25 14.25V9"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Bouton « Partager » : contour fin #dedde8, coins 9 px, comme la maquette. */
export function BoutonPartager({ onClick, libelle = "Partager", ...props }) {
  return (
    <button type="button" className="pf-partager" aria-haspopup="dialog" onClick={onClick} {...props}>
      <IconePartage />
      {libelle}
    </button>
  );
}

/** Lien public d'une page du site (fiche pièce, boutique…). */
export const lienPublic = (chemin) =>
  `${window.location.origin}${window.location.pathname}#${chemin}`;

/**
 * Encart « Partager » : pour chaque élément, WhatsApp, Facebook et E-mail,
 * puis « Copier le lien » (lien du premier élément).
 *   elements : [{ titre, chemin }]
 */
export function OptionsPartage({ elements }) {
  const [copie, setCopie] = useState(false);
  if (!elements?.length) return null;

  const copier = async () => {
    const lien = lienPublic(elements[0].chemin);
    try {
      await navigator.clipboard.writeText(lien);
    } catch {
      // Presse-papiers indisponible (navigateur ancien ou page non sécurisée) : retour simulé
    }
    setCopie(true);
  };

  return (
    <div className="pf-options-partage">
      <p className="pf-options-partage__titre">Partager</p>
      {elements.map((el) => {
        const lien = encodeURIComponent(lienPublic(el.chemin));
        const texte = encodeURIComponent(`${el.titre} · Pièces Faciles`);
        return (
          <div key={el.chemin} className="pf-options-partage__element">
            <p className="pf-options-partage__nom">{el.titre}</p>
            <div className="pf-options-partage__canaux">
              <a className="pf-canal" href={`https://wa.me/?text=${texte}%20${lien}`} target="_blank" rel="noreferrer">
                WhatsApp
              </a>
              <a
                className="pf-canal"
                href={`https://www.facebook.com/sharer/sharer.php?u=${lien}`}
                target="_blank"
                rel="noreferrer"
              >
                Facebook
              </a>
              <a className="pf-canal" href={`mailto:?subject=${texte}&body=${lien}`}>
                E-mail
              </a>
            </div>
          </div>
        );
      })}
      <button type="button" className="pf-canal" onClick={copier}>
        Copier le lien
      </button>
      {copie && (
        <p className="pf-options-partage__copie" role="status">
          ✓ Lien copié
        </p>
      )}
    </div>
  );
}

import { useEffect, useId, useRef } from "react";
import Button from "./Button.jsx";
import { navigate } from "../router.js";
import { VENDEUR } from "../data/catalogue.js";

/**
 * Fenêtre superposée simple (recherche, véhicule, stock, démonstration…).
 * Même socle visuel que la fenêtre de paiement.
 *   ton       : "" (texte) | "marque" | "danger" — couleur du titre
 *   compacte  : marges 24 / espacement 16, titre 18 px, bordure (fenêtres d'information)
 *   petitTitre: titre 18 px sans passer en format compact
 *   avecFermer: ajoute le bouton « Fermer » en dernier (par défaut)
 *   fermerPrincipal : « Fermer » en bouton principal (fenêtre de simple information)
 *   large     : fenêtre de 1000 px (tableaux)
 *   surtitre  : petite mention au-dessus du titre (ex. « SUPER ADMIN »)
 */
export default function Fenetre({
  ouvert,
  titre,
  onFermer,
  ton = "",
  compacte = false,
  petitTitre = false,
  avecFermer = true,
  fermerPrincipal = false,
  large = false,
  surtitre,
  children,
}) {
  const dialogue = useRef(null);
  const idTitre = useId();

  // L'état de la page fait seul autorité : la fenêtre s'ouvre et se ferme selon « ouvert ».
  // On n'écoute pas l'événement « close », envoyé en différé, qui pouvait refermer
  // la fenêtre suivante quand on passe directement de l'une à l'autre.
  useEffect(() => {
    const d = dialogue.current;
    if (!d) return;
    if (ouvert && !d.open) d.showModal();
    if (!ouvert && d.open) d.close();
  }, [ouvert]);

  // Échap : on laisse la page fermer la fenêtre via son état
  const surEchap = (e) => {
    e.preventDefault();
    onFermer();
  };

  // Focus sur le titre à l'ouverture et à chaque changement de contenu
  useEffect(() => {
    if (ouvert) dialogue.current?.querySelector("h2")?.focus();
  }, [ouvert, titre]);

  const classesTitre = [
    "pf-paiement__titre",
    "pf-fenetre__titre",
    ton && `pf-fenetre__titre--${ton}`,
    (compacte || petitTitre) && "pf-fenetre__titre--petit",
  ].filter(Boolean).join(" ");

  return (
    <dialog
      ref={dialogue}
      className={`pf-paiement pf-fenetre${compacte ? " pf-fenetre--compacte" : ""}${large ? " pf-fenetre--large" : ""}`}
      aria-labelledby={idTitre}
      onCancel={surEchap}
      onClick={(e) => e.target === dialogue.current && onFermer()}
    >
      {ouvert && (
        <div className="pf-paiement__contenu">
          {surtitre && <p className="pf-caption pf-fenetre__surtitre">{surtitre}</p>}
          <h2 id={idTitre} tabIndex={-1} className={classesTitre}>
            {titre}
          </h2>
          {children}
          {avecFermer && (
            <Button variant={fermerPrincipal ? "primary" : "secondary"} className="pf-pleine-largeur" onClick={onFermer}>
              Fermer
            </Button>
          )}
        </div>
      )}
    </dialog>
  );
}

/**
 * « Coordonnées du vendeur ». action : bouton principal propre au contexte
 * (ex. « Préparer une demande » sur la fiche pièce) ; par défaut, les pièces de la boutique.
 */
export function FenetreContact({ ouvert, onFermer, compacte = true, action }) {
  return (
    <Fenetre ouvert={ouvert} onFermer={onFermer} compacte={compacte} titre="Coordonnées du vendeur">
      <p className="pf-body">
        {VENDEUR.nom} · {VENDEUR.ville}
      </p>
      <p className="pf-body pf-muted">Téléphone : {VENDEUR.telephone}</p>
      <Button as="a" href={VENDEUR.telephoneLien} variant="secondary" className="pf-pleine-largeur">
        Appeler le vendeur
      </Button>
      {action || (
        <Button
          className="pf-pleine-largeur"
          onClick={() => {
            onFermer();
            navigate("/pieces");
          }}
        >
          Voir les pièces de la boutique
        </Button>
      )}
    </Fenetre>
  );
}

import { useEffect, useId, useRef, useState } from "react";
import Button from "./Button.jsx";
import { OptionsPartage } from "./Partage.jsx";
import { navigate } from "../router.js";
import { useSession } from "../session.js";
import { PIECES, VENDEUR } from "../data/catalogue.js";
import photoBoutique from "../assets/rencontre-boutique.jpg";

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
 *   avantTitre: contenu placé avant le titre (ex. photos de couverture d'une boutique)
 *   libelleFermer : texte du bouton de fermeture (ex. « Tëj » en wolof)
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
  avantTitre,
  libelleFermer = "Fermer",
  classeFermer = "",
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
          {avantTitre}
          {surtitre && <p className="pf-caption pf-fenetre__surtitre">{surtitre}</p>}
          <h2 id={idTitre} tabIndex={-1} className={classesTitre}>
            {titre}
          </h2>
          {children}
          {avecFermer && (
            <Button
              variant={fermerPrincipal ? "primary" : "secondary"}
              className={`pf-pleine-largeur ${classeFermer}`.trim()}
              onClick={onFermer}
            >
              {libelleFermer}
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
export function FenetreContact({ ouvert, onFermer, compacte = true, action, partage }) {
  return (
    <Fenetre ouvert={ouvert} onFermer={onFermer} compacte={compacte} titre="Coordonnées du vendeur">
      <p className="pf-body">
        {VENDEUR.nom} · {VENDEUR.ville}
      </p>
      <p className="pf-body pf-muted">{VENDEUR.telephoneAffiche}</p>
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
      {partage && <OptionsPartage elements={partage} />}
    </Fenetre>
  );
}

/** Éléments partageables de la boutique de démonstration. */
const PARTAGE_BOUTIQUE = [{ titre: `Boutique ${VENDEUR.nom}`, chemin: "/pieces" }];

/**
 * « Boutique Auto Pièces Dakar » : couverture, profil, coordonnées et catalogue public.
 *   onContacter : bouton « Contacter le vendeur » du catalogue (version mobile de la maquette)
 */
export function FenetreBoutique({ ouvert, onFermer, onContacter }) {
  const { boutique } = useSession();
  const telephone = boutique?.telephone || VENDEUR.telephoneAffiche;
  const lienTel = `tel:${telephone.replace(/[^\d+]/g, "")}`;
  const [partager, setPartager] = useState(false);
  useEffect(() => {
    if (!ouvert) setPartager(false);
  }, [ouvert]);

  const aller = (chemin) => {
    onFermer();
    navigate(chemin);
  };

  return (
    <Fenetre
      ouvert={ouvert}
      onFermer={onFermer}
      compacte
      titre={`Boutique ${VENDEUR.nom}`}
      avantTitre={
        <div className="pf-boutique-publique__photos">
          <img className="pf-boutique-publique__profil" src={photoBoutique} alt="Photo de profil de la boutique" />
          <img className="pf-boutique-publique__couverture" src={photoBoutique} alt="" />
        </div>
      }
    >
      <p className="pf-body">Pièces auto et moto · {VENDEUR.ville}</p>
      <p className="pf-body pf-muted">{telephone}</p>
      <Button as="a" href={lienTel} variant="secondary" className="pf-pleine-largeur">
        Appeler le vendeur
      </Button>
      <div className="pf-boutique-publique__catalogue">
        <p className="pf-boutique-publique__titre">Catalogue · {Object.keys(PIECES).length} pièces</p>
        <p className="pf-boutique-publique__statut">Vendeur vérifié · Pièces auto et moto · {VENDEUR.ville}</p>
        {Object.values(PIECES).map((p) => (
          <button key={p.id} type="button" className="pf-boutique-publique__piece" onClick={() => aller(`/piece/${p.id}`)}>
            <img src={p.photo} alt="" />
            <span>
              {p.nomCourt || p.nom} · {p.prix}
            </span>
          </button>
        ))}
        <div className="pf-boutique-publique__actions">
          <button
            type="button"
            className="pf-btn-mini"
            aria-expanded={partager}
            onClick={() => setPartager((v) => !v)}
          >
            ↗ Partager la boutique
          </button>
          {onContacter && (
            <button type="button" className="pf-btn-mini pf-mobile-seulement" onClick={onContacter}>
              Contacter le vendeur
            </button>
          )}
        </div>
        {partager && <OptionsPartage elements={PARTAGE_BOUTIQUE} />}
      </div>
      <Button className="pf-pleine-largeur" onClick={() => aller("/pieces")}>
        Voir les pièces de la boutique
      </Button>
    </Fenetre>
  );
}

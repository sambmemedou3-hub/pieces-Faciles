import { useEffect, useId, useRef, useState } from "react";
import Button from "./Button.jsx";
import { useSession } from "../session.js";

/**
 * Visionneuse 3D d'une pièce : on la fait tourner au doigt ou à la souris, comme le
 * vendeur la retourne dans sa main. Three.js n'est chargé qu'à l'ouverture.
 * Sans WebGL (ou contexte perdu), la fenêtre propose les photos (onPhotos).
 */
export default function Visionneuse3D({ ouvert, piece, onFermer, onPhotos }) {
  const dialogue = useRef(null);
  const canvas = useRef(null);
  const scene = useRef(null);
  const idTitre = useId();
  const idAide = useId();
  const { theme } = useSession();
  const [etat, setEtat] = useState("chargement"); // chargement | pret | indisponible

  useEffect(() => {
    const d = dialogue.current;
    if (!d) return;
    if (ouvert && !d.open) d.showModal();
    if (!ouvert && d.open) d.close();
  }, [ouvert]);

  // Monte la scène à l'ouverture, la libère à la fermeture
  useEffect(() => {
    if (!ouvert) return undefined;
    let annule = false;
    setEtat("chargement");
    dialogue.current?.querySelector("h2")?.focus();
    import("../three/scenePiece.js")
      .then(({ monterScene }) => {
        if (annule || !canvas.current) return;
        scene.current = monterScene(canvas.current, piece.id, {
          sombre: theme === "sombre",
          mouvementReduit: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
          onPerte: () => setEtat("indisponible"),
        });
        setEtat("pret");
      })
      .catch(() => !annule && setEtat("indisponible"));
    return () => {
      annule = true;
      scene.current?.liberer();
      scene.current = null;
    };
  }, [ouvert, piece.id, theme]);

  // Clavier : flèches pour tourner, + et − pour zoomer
  const surTouche = (e) => {
    const s = scene.current;
    if (!s || e.target.closest("button")) return;
    const pas = Math.PI / 12;
    const actions = {
      ArrowLeft: () => s.tourner(-pas, 0),
      ArrowRight: () => s.tourner(pas, 0),
      ArrowUp: () => s.tourner(0, -pas / 2),
      ArrowDown: () => s.tourner(0, pas / 2),
      "+": () => s.zoomer(0.85),
      "-": () => s.zoomer(1.18),
    };
    if (actions[e.key]) {
      e.preventDefault();
      actions[e.key]();
    }
  };

  return (
    <dialog
      ref={dialogue}
      className="pf-paiement pf-visionneuse pf-visionneuse--3d"
      aria-labelledby={idTitre}
      onCancel={(e) => {
        e.preventDefault();
        onFermer();
      }}
      onClick={(e) => e.target === dialogue.current && onFermer()}
    >
      {ouvert && (
        <div className="pf-visionneuse__contenu">
          <div className="pf-visionneuse__entete">
            <h2 id={idTitre} tabIndex={-1} className="pf-fenetre__sous-titre">
              {piece.nom}
            </h2>
            <Button variant="secondary" className="pf-visionneuse__fermer" onClick={onFermer}>
              Fermer
            </Button>
          </div>
          <p className="pf-visionneuse__surtitre">VUE 3D · MODÈLE ILLUSTRATIF</p>

          <div
            className="pf-visionneuse__scene"
            tabIndex={0}
            role="application"
            aria-roledescription="vue 3D"
            aria-label={`${piece.nom} en 3D`}
            aria-describedby={idAide}
            onKeyDown={surTouche}
          >
            <canvas ref={canvas} className="pf-visionneuse__canvas" aria-hidden="true" />
            {etat === "chargement" && <p className="pf-visionneuse__etat">Préparation de la vue 3D…</p>}
            {etat === "indisponible" && (
              <div className="pf-visionneuse__etat">
                <p>La vue 3D n’est pas disponible sur cet appareil.</p>
                <Button variant="secondary" onClick={onPhotos}>Voir les photos</Button>
              </div>
            )}
          </div>

          <p id={idAide} className="pf-caption pf-muted pf-visionneuse__aide">
            Glissez pour tourner autour de la pièce, pincez ou utilisez la molette pour zoomer.
            Au clavier : flèches pour tourner, + et − pour zoomer.
          </p>

          <div className="pf-visionneuse__navigation">
            <Button variant="secondary" disabled={etat !== "pret"} onClick={() => scene.current?.recentrer()}>
              Recentrer
            </Button>
            <Button variant="secondary" onClick={onPhotos}>
              Voir les photos
            </Button>
          </div>
          <p className="pf-caption pf-muted">
            Modèle 3D illustratif construit d’après les photos de démonstration. Il ne remplace pas
            la pièce réelle : confirmez la référence avec le vendeur.
          </p>
        </div>
      )}
    </dialog>
  );
}

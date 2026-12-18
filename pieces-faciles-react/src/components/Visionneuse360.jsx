import { useEffect, useId, useRef, useState } from "react";
import Button from "./Button.jsx";

/**
 * Exploration 360° simulée : trois vues d'une pièce, en boucle (Suivant après la
 * dernière revient à la première). Même logique d'ouverture que les autres fenêtres :
 * l'état de la page fait autorité, Échap passe par onFermer.
 */
export default function Visionneuse360({ ouvert, piece, onFermer }) {
  const dialogue = useRef(null);
  const idTitre = useId();
  const [vue, setVue] = useState(0);
  const vues = piece.vues || [piece.visuel];
  const total = vues.length;

  useEffect(() => {
    const d = dialogue.current;
    if (!d) return;
    if (ouvert && !d.open) {
      setVue(0);
      d.showModal();
    }
    if (!ouvert && d.open) d.close();
  }, [ouvert]);

  useEffect(() => {
    if (ouvert) dialogue.current?.querySelector("h2")?.focus();
  }, [ouvert]);

  // Flèches du clavier pour tourner autour de la pièce
  const surTouche = (e) => {
    if (e.key === "ArrowRight") setVue((v) => (v + 1) % total);
    if (e.key === "ArrowLeft") setVue((v) => (v + total - 1) % total);
  };

  return (
    <dialog
      ref={dialogue}
      className="pf-paiement pf-visionneuse"
      aria-labelledby={idTitre}
      onCancel={(e) => {
        e.preventDefault();
        onFermer();
      }}
      onClick={(e) => e.target === dialogue.current && onFermer()}
      onKeyDown={surTouche}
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
          <p className="pf-visionneuse__surtitre">EXPLORATION 360° · DÉMONSTRATION</p>
          <img
            className="pf-visionneuse__image"
            src={vues[vue]}
            alt={`${piece.nom}, vue ${vue + 1} sur ${total}`}
          />
          <div className="pf-visionneuse__navigation">
            <Button variant="secondary" onClick={() => setVue((vue + total - 1) % total)}>
              Précédent
            </Button>
            <p className="pf-visionneuse__compteur" aria-live="polite">
              Vue {vue + 1} / {total}
            </p>
            <Button onClick={() => setVue((vue + 1) % total)}>Suivant</Button>
          </div>
          <p className="pf-caption pf-muted">
            Vues illustratives simulées à partir du visuel existant. Elles ne remplacent pas des
            photos réelles à 360°.
          </p>
        </div>
      )}
    </dialog>
  );
}

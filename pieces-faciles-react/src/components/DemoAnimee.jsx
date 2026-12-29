import { useEffect, useRef, useState } from "react";

/**
 * Lecteur de démo animée (format vidéo) : écran SVG piloté par l'étape,
 * lecture/pause, barre de progression cliquable, texte de l'étape, rappel de sécurité.
 * Le SVG enfant réagit aux attributs data-etape et data-lecture posés sur la scène.
 */
const DUREE = 4500;

export default function DemoAnimee({ etapes: ETAPES, securite, note, children }) {
  const [etape, setEtape] = useState(0);
  const [lecture, setLecture] = useState(false);
  const [debut, setDebut] = useState(true);
  const minuteur = useRef(null);

  useEffect(() => {
    if (!lecture) return undefined;
    minuteur.current = setTimeout(() => {
      if (etape < ETAPES.length - 1) setEtape(etape + 1);
      else setLecture(false);
    }, DUREE);
    return () => clearTimeout(minuteur.current);
  }, [lecture, etape]);

  const lire = () => {
    if (etape === ETAPES.length - 1) setEtape(0);
    setDebut(false);
    setLecture(true);
  };
  const aller = (i) => {
    setDebut(false);
    setLecture(false);
    setEtape(i);
  };

  const e = ETAPES[etape];
  return (
    <section className="pf-demo-outil" aria-labelledby="pf-demo-outil-titre">
      <div className="pf-demo-outil__entete">
        <h2 className="pf-demo-outil__titre" id="pf-demo-outil-titre">Démo · Comment l’utiliser</h2>
        <span className="pf-demo-outil__badge">Animation d’illustration</span>
      </div>

      <div className="pf-demo-outil__ecran">
        <svg
          className="pf-demo-outil__scene"
          data-etape={etape}
          data-lecture={lecture ? "oui" : "non"}
          viewBox="0 0 640 360"
          role="img"
          aria-label={`Étape ${etape + 1} sur ${ETAPES.length} : ${e.titre}`}
        >
          {children}
        </svg>

        {debut && (
          <button type="button" className="pf-demo-outil__lancer" onClick={lire} aria-label="Lancer la démo">
            <span aria-hidden="true">▶</span>
          </button>
        )}
      </div>

      <div className="pf-demo-outil__barre">
        <button
          type="button"
          className="pf-demo-outil__lecture"
          onClick={() => (lecture ? setLecture(false) : lire())}
          aria-label={lecture ? "Mettre en pause" : "Lire la démo"}
        >
          <span aria-hidden="true">{lecture ? "❚❚" : "▶"}</span>
        </button>
        <ol className="pf-demo-outil__etapes" aria-label="Étapes de la démo">
          {ETAPES.map((x, i) => (
            <li key={x.titre}>
              <button
                type="button"
                className="pf-demo-outil__pas"
                aria-current={i === etape ? "step" : undefined}
                aria-label={`Étape ${i + 1} : ${x.titre}`}
                onClick={() => aller(i)}
              >
                <span
                  className="pf-demo-outil__progression"
                  style={{ animationDuration: `${DUREE}ms` }}
                  data-etat={i < etape ? "fait" : i === etape ? (lecture ? "en-cours" : "actif") : "a-venir"}
                />
              </button>
            </li>
          ))}
        </ol>
      </div>

      <div className="pf-demo-outil__texte" aria-live="polite">
        <p className="pf-demo-outil__numero">{`Étape ${etape + 1} / ${ETAPES.length}`}</p>
        <p className="pf-demo-outil__etape-titre">{e.titre}</p>
        <p className="pf-demo-outil__etape-texte">{e.texte}</p>
      </div>

      <p className="pf-demo-outil__securite">{securite}</p>
      <p className="pf-demo-outil__note">{note}</p>
    </section>
  );
}

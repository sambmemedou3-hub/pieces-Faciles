import { useEffect, useId, useRef, useState } from "react";

/**
 * Accueil · « Où se trouve votre pièce ? » : un frein à disque s'ouvre au défilement
 * (vue éclatée 3D), puis chaque pièce porte une étiquette qui mène à son catalogue.
 * C'est le geste du mécanicien qui montre au client « c'est cette pièce-là ».
 *
 * - Three.js n'est chargé que lorsque la section approche de l'écran.
 * - Mouvement réduit demandé : pas de défilement piloté, la vue est montrée ouverte.
 * - Sans WebGL : la liste des pièces reste, sans la scène.
 * La liste est la version accessible ; les étiquettes posées sur la 3D la doublent à la souris.
 */
const PIECES = [
  { id: "etrier", num: 1, nom: "Étrier de frein", texte: "Il serre les plaquettes contre le disque.", lien: "/piece-indisponible/etrier" },
  { id: "plaquettes", num: 2, nom: "Plaquettes de frein", texte: "Elles s’usent à chaque freinage : à vérifier régulièrement.", lien: "/piece/plaquettes" },
  { id: "disque", num: 3, nom: "Disque de frein", texte: "Il tourne avec la roue ; les plaquettes s’appuient dessus.", lien: "/piece-indisponible/disque" },
];

export default function FreinEclate() {
  const section = useRef(null);
  const canvas = useRef(null);
  const etiquettes = useRef({});
  const indice = useRef(null);
  const idTitre = useId();
  const [reduit] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [etat, setEtat] = useState("attente"); // attente | pret | indisponible

  useEffect(() => {
    const el = section.current;
    if (!el) return undefined;
    let scene = null;
    let annule = false;
    let image = 0;

    const avancement = () => {
      if (reduit) return 1;
      const r = el.getBoundingClientRect();
      // Course du bloc collant (la section moins sa hauteur visible) ; la vue est
      // entièrement ouverte à 80 % de la course, pour qu'on la voie un moment.
      const colle = el.firstElementChild?.offsetHeight || window.innerHeight;
      const course = (r.height - colle) * 0.8;
      return course > 0 ? Math.min(1, Math.max(0, -r.top / course)) : 1;
    };
    const placer = (liste) => {
      const p = avancement();
      for (const { id, x, y } of liste) {
        const e = etiquettes.current[id];
        if (!e) continue;
        e.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`;
        e.classList.toggle("pf-eclate__etiquette--visible", p > 0.62);
      }
      indice.current?.classList.toggle("pf-eclate__indice--cache", p > 0.08);
    };
    const surDefilement = () => {
      if (image) return;
      image = requestAnimationFrame(() => {
        image = 0;
        scene?.regler(avancement());
      });
    };

    const monter = () => {
      import("../three/sceneFrein.js")
        .then(({ monterEclate }) => {
          if (annule || !canvas.current) return;
          try {
            scene = monterEclate(canvas.current, { onEtiquettes: placer, onPerte: () => setEtat("indisponible") });
          } catch {
            setEtat("indisponible");
            return;
          }
          scene.regler(avancement());
          setEtat("pret");
          window.addEventListener("scroll", surDefilement, { passive: true });
          window.addEventListener("resize", surDefilement);
        })
        .catch(() => setEtat("indisponible"));
    };

    // Chargement paresseux : seulement quand la section approche
    const obs = new IntersectionObserver(
      (entrees) => {
        if (entrees.some((e) => e.isIntersecting)) {
          obs.disconnect();
          monter();
        }
      },
      { rootMargin: "300px 0px" }
    );
    obs.observe(el);

    return () => {
      annule = true;
      obs.disconnect();
      cancelAnimationFrame(image);
      window.removeEventListener("scroll", surDefilement);
      window.removeEventListener("resize", surDefilement);
      scene?.liberer();
    };
  }, [reduit]);

  const statique = reduit || etat === "indisponible";

  return (
    <section
      ref={section}
      className={`pf-eclate${statique ? " pf-eclate--statique" : ""}`}
      aria-labelledby={idTitre}
    >
      <div className="pf-eclate__colle">
        <div className="pf-eclate__texte">
          <p className="pf-eyebrow">VUE ÉCLATÉE</p>
          <h2 id={idTitre} className="pf-h2">
            Où se trouve votre pièce ?
          </h2>
          <p className="pf-body pf-muted pf-eclate__intro">
            {statique
              ? "Les pièces d’un frein à disque. Touchez une pièce pour la trouver."
              : "Faites défiler : le frein s’ouvre et chaque pièce se montre. Touchez une pièce pour la trouver."}
          </p>
          <ol className="pf-eclate__liste">
            {PIECES.map((p) => (
              <li key={p.id}>
                <a className="pf-eclate__item" href={`#${p.lien}`}>
                  <span className="pf-eclate__num" aria-hidden="true">
                    {p.num}
                  </span>
                  <span className="pf-eclate__nom">{p.nom}</span>
                  <span className="pf-eclate__desc">{p.texte}</span>
                </a>
              </li>
            ))}
          </ol>
          <p className="pf-caption pf-muted">Animation d’illustration : modèle 3D simplifié, ce n’est pas la photo d’une pièce vendue.</p>
        </div>

        {etat !== "indisponible" && (
          <div className="pf-eclate__scene">
            <canvas
              ref={canvas}
              className="pf-eclate__canvas"
              role="img"
              aria-label="Vue éclatée d’un frein à disque : étrier, plaquettes et disque"
            />
            {etat === "attente" && <p className="pf-caption pf-muted pf-eclate__chargement">Chargement de la vue 3D…</p>}
            {PIECES.map((p) => (
              <a
                key={p.id}
                ref={(e) => {
                  etiquettes.current[p.id] = e;
                }}
                className="pf-eclate__etiquette"
                href={`#${p.lien}`}
                tabIndex={-1}
                aria-hidden="true"
              >
                <span className="pf-eclate__num">{p.num}</span>
                {p.nom}
              </a>
            ))}
            {!statique && (
              <p ref={indice} className="pf-eclate__indice" aria-hidden="true">
                Faites défiler
                <span className="pf-eclate__fleche">↓</span>
              </p>
            )}
          </div>
        )}
      </div>
    </section>
  );
}

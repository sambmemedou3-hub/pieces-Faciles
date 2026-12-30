import { useEffect, useId, useRef, useState } from "react";
import { PIECES as CATALOGUE } from "../data/catalogue.js";
import { useSession } from "../session.js";

/** Annonces réelles du catalogue rattachées à chaque pièce de la vue éclatée. */
const ANNONCES = { etrier: [], plaquettes: ["plaquettes"], disque: [] };
const norm = (s) => String(s || "").toLowerCase();
/** L'annonce vise-t-elle ce véhicule ? Marque + modèle, puis année si l'annonce donne une plage. */
function convient(annonce, v) {
  if (!v) return true;
  const cible = norm(annonce.vehicule);
  const modele = norm(v.modele).split(" ")[0];
  if (!cible.includes(norm(v.marque)) || !cible.includes(modele)) return false;
  const plage = cible.match(/(\d{4})\s*[–-]\s*(\d{4})/);
  const annee = parseInt(v.annee, 10);
  return !plage || !annee || (annee >= +plage[1] && annee <= +plage[2]);
}
const compter = (id, v) => ANNONCES[id].map((k) => CATALOGUE[k]).filter((a) => a && convient(a, v)).length;
const libelle = (n) => (n === 0 ? "Aucune annonce" : n === 1 ? "1 annonce" : `${n} annonces`);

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
  const { vehicule } = useSession();
  const nomVehicule = vehicule ? [vehicule.marque, vehicule.modele, vehicule.annee].filter(Boolean).join(" · ") : "";
  // Sans annonce pour ce véhicule, les plaquettes mènent aux résultats Freinage plutôt qu’à une fiche d’un autre véhicule
  const pieces = PIECES.map((p) => {
    const annonces = compter(p.id, vehicule);
    return { ...p, annonces, lien: !annonces && p.id === "plaquettes" ? "/pieces/freinage" : p.lien };
  });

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
        // L'étiquette reste entière dans le cadre (marge gauche négative de 18 px)
        const largeur = e.parentElement?.clientWidth || 0;
        const xBorne = Math.max(22, Math.min(x, largeur - e.offsetWidth + 14));
        e.style.transform = `translate(${Math.round(xBorne)}px, ${Math.round(y)}px)`;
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
          <div className="pf-eclate__vehicule">
            <span className="pf-eclate__vehicule-nom">
              {nomVehicule ? `Pour votre ${nomVehicule}` : "Aucun véhicule choisi : annonces pour tous les véhicules"}
            </span>
            <a className="pf-text-link" href="#/enregistrer-vehicule">
              {nomVehicule ? "Changer" : "Choisir mon véhicule"}
            </a>
          </div>
          <ol className="pf-eclate__liste">
            {pieces.map((p) => (
              <li key={p.id}>
                <a className="pf-eclate__item" href={`#${p.lien}`}>
                  <span className="pf-eclate__num" aria-hidden="true">
                    {p.num}
                  </span>
                  <span className="pf-eclate__nom">
                    {p.nom}
                    <span className={`pf-eclate__compte${p.annonces ? " pf-eclate__compte--ok" : ""}`}>{libelle(p.annonces)}</span>
                  </span>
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
            {pieces.map((p) => (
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
                <span className={`pf-eclate__compte${p.annonces ? " pf-eclate__compte--ok" : ""}`}>{libelle(p.annonces)}</span>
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

import { navigate } from "../router.js";
import photoRadiateur from "../assets/article-radiateur.jpg";
import photoExtracteurs from "../assets/article-extracteurs.jpg";
import DemoExtracteur from "../components/DemoExtracteur.jsx";
import DemoRadiateur from "../components/DemoRadiateur.jsx";

/**
 * Articles du catalogue en dehors des résultats compatibles
 * (maquettes « App · Fiche article · Radiateur / Coffret d’extracteurs de volant »).
 * Photos fournies, état non vérifié : aucune donnée de prix ou d'état n'est inventée.
 */
export const ARTICLES = [
  {
    id: "radiateur",
    nom: "Radiateur",
    exemple: "Radiateur",
    categorie: "PIÈCE · REFROIDISSEMENT",
    statut: "Refroidissement · compatibilité à confirmer",
    photo: photoRadiateur,
    demo: "radiateur",
    description: "Le type exact de radiateur reste à préciser.",
    point: {
      titre: "Compatibilité à confirmer",
      texte: "Comparez la référence, les raccords et les points de fixation avec la pièce à remplacer.",
    },
  },
  {
    id: "extracteurs-volant",
    nom: "Coffret d’extracteurs de volant",
    exemple: "Extracteur de volant",
    categorie: "OUTILLAGE · EXTRACTION",
    statut: "Outillage · dimensions à vérifier",
    photo: photoExtracteurs,
    demo: "extracteur",
    description: "Coffret avec plusieurs embouts filetés.",
    point: {
      titre: "Dimensions à vérifier",
      texte: "Pour choisir un embout, vérifiez le diamètre et le pas de filetage du volant à extraire.",
    },
  },
];

/** Exemples de recherche par nom + liste « Autres articles du catalogue ». */
export function AutresArticles() {
  return (
    <>
      <div className="pf-exemples-nom">
        <p className="pf-exemples-nom__titre">Chercher par nom · exemples</p>
        <div className="pf-exemples-nom__liste">
          {ARTICLES.map((a) => (
            <a key={a.id} href={`#/article/${a.id}`} className="pf-exemple-nom">
              {a.exemple}
            </a>
          ))}
        </div>
      </div>
      <div className="pf-autres-articles">
        <p className="pf-autres-articles__titre">Autres articles</p>
        <p className="pf-autres-articles__texte">Ces articles ne sont pas filtrés par véhicule.</p>
        {ARTICLES.map((a) => (
          <a key={a.id} href={`#/article/${a.id}`} className="pf-article-ligne">
            <img src={a.photo} alt="" className="pf-article-ligne__photo" width="44" height="36" />
            <span className="pf-article-ligne__infos">
              <span className="pf-article-ligne__nom">{a.nom}</span>
              <span className="pf-article-ligne__statut">{a.statut}</span>
            </span>
            <span className="pf-article-ligne__chevron" aria-hidden="true">›</span>
          </a>
        ))}
      </div>
    </>
  );
}

export default function ArticleCatalogue({ id }) {
  const a = ARTICLES.find((x) => x.id === id) || ARTICLES[0];
  return (
    <main className="pf-article">
      <div className="pf-article__entete">
        <button
          type="button"
          className="pf-article__retour"
          onClick={() => (window.history.length > 1 ? window.history.back() : navigate("/"))}
        >
          ‹&nbsp;&nbsp;Retour
        </button>
        <p className="pf-article__titre-page">Détail de l’article</p>
      </div>
      <div className={`pf-article__corps${a.demo ? " pf-article__corps--avec-demo" : ""}`}>
        <div className="pf-article__colonne">
        <div className="pf-article__nom-bloc">
          <p className="pf-article__categorie">{a.categorie}</p>
          <h1 className="pf-article__nom">{a.nom}</h1>
        </div>
        <figure className="pf-article__photo">
          <img src={a.photo} alt={a.nom} />
          <figcaption>Photo fournie · état non vérifié</figcaption>
        </figure>
        <p className="pf-article__description">{a.description}</p>
        <dl className="pf-article__infos">
          <div>
            <dt>Référence</dt>
            <dd>Non fournie</dd>
          </div>
          <div>
            <dt>État</dt>
            <dd>Non renseigné</dd>
          </div>
          <div>
            <dt>Prix</dt>
            <dd>Non renseigné</dd>
          </div>
        </dl>
        <div className="pf-article__point">
          <p className="pf-article__point-titre">{a.point.titre}</p>
          <p>{a.point.texte}</p>
        </div>
        </div>
        {a.demo === "extracteur" && <DemoExtracteur key="extracteur" />}
        {a.demo === "radiateur" && <DemoRadiateur key="radiateur" />}
      </div>
    </main>
  );
}

import Button from "../components/Button.jsx";
import { navigate } from "../router.js";
import { MODELES } from "../data/catalogue.js";
import BandeauVehicule from "../components/BandeauVehicule.jsx";

/** Pages « Recherche Jeep Wrangler » et « Recherche Mercedes Classe C ». */
export default function RechercheVehicule({ id }) {
  const modele = MODELES.find((m) => m.id === id && m.id !== "corolla") || MODELES[1];
  const autres = MODELES.filter((m) => m.id !== modele.id);

  return (
    <main className="pf-contenu">
      <p className="pf-fil">
        <a href="#/">Accueil</a> / Résultats de recherche
      </p>

      <div className="pf-catalogue-entete">
        <p className="pf-surtitre">CATALOGUE DE DÉMONSTRATION</p>
        <h1 className="pf-h1">{modele.nom}</h1>
        <p className="pf-body pf-muted">
          Compatibilité à confirmer auprès du vendeur avant toute commande.
        </p>
      </div>

      <BandeauVehicule vehicule={modele.nom} />

      <div className="pf-changer-vehicule">
        <span className="pf-label pf-muted">Changer de véhicule</span>
        {autres.map((m) => (
          <Button key={m.id} variant="secondary" onClick={() => navigate(m.lien)}>
            {m.nom}
          </Button>
        ))}
      </div>

      <section className="pf-exemples">
        <h2 className="pf-h3">{modele.pieces.length} exemples de pièces</h2>
        <div className="pf-exemples__grille">
          {modele.pieces.map((p) => (
            <article key={p.nom} className="pf-exemple">
              <img src={p.photo} alt={p.nom} />
              <div className="pf-exemple__texte">
                <p className="pf-exemple__famille">{p.categorie}</p>
                <h3 className="pf-exemple__nom">{p.nom}</h3>
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}

import { useRef, useState } from "react";
import Button from "../components/Button.jsx";
import Fenetre from "../components/Fenetre.jsx";
import { navigate } from "../router.js";
import { PIECES } from "../data/catalogue.js";
import { majSession, useSession } from "../session.js";
import searchIcon from "../assets/search.svg";
import photoDemo from "../assets/photo-plaquettes-demo.jpg";
import chevron from "../assets/chevron.svg";
import selectionIcon from "../assets/selection.svg";
import { FenetreContact } from "../components/Fenetre.jsx";
import { BoutonPartager } from "../components/Partage.jsx";
import BandeauVehicule from "../components/BandeauVehicule.jsx";

const FAMILLES = [
  { id: "toutes", nom: "Toutes les pièces" },
  { id: "freinage", nom: "Freinage" },
  { id: "filtres", nom: "Filtres moteur" },
];

function Filtre({ actif, onClick, children }) {
  return (
    <button
      type="button"
      className={`pf-filtre${actif ? " pf-filtre--actif" : ""}`}
      aria-pressed={actif}
      onClick={onClick}
    >
      {actif && <img src={selectionIcon} alt="" width="20" height="20" />}
      {children}
    </button>
  );
}

export default function PiecesCompatibles({ famille: familleInitiale }) {
  const [famille, setFamille] = useState(
    FAMILLES.some((f) => f.id === familleInitiale) ? familleInitiale : "toutes"
  );
  const [enStock, setEnStock] = useState(false);
  const [zone, setZone] = useState(false);
  const [requete, setRequete] = useState("");
  const [fenetre, setFenetre] = useState(null); // null | "recherche" | "photo" | "vehicule"
  const [partage, setPartage] = useState(null); // pièce à partager
  const comparatif = useRef(null);
  const { boutique, apercuAcheteur } = useSession();

  // Seules les adresses que les vendeurs ont choisi de partager servent au filtre de zone.
  const adresseBoutique = (boutique?.adresse || "").trim();
  const adressePartagee = boutique?.partage && adresseBoutique ? adresseBoutique : null;
  const libelleZone = (adressePartagee || "Pikine, Dakar").replace(/\s*,\s*/g, " · ");

  const retourVendeur = () => {
    majSession({ apercuAcheteur: false });
    navigate("/espace-vendeur");
  };

  const fermer = () => setFenetre(null);
  // Recherche de démonstration : on applique la famille et on revient aux résultats
  const choisir = (id) => {
    setFamille(id);
    setRequete("");
    setFenetre(null);
  };

  const reinitialiser = () => {
    setFamille("toutes");
    setEnStock(false);
    setZone(false);
    setRequete("");
  };

  // Toutes les pièces de démonstration sont en stock : le filtre de stock ne retire rien.
  // Le filtre de zone ne garde que les pièces dont le vendeur a partagé son adresse.
  const q = requete.trim().toLowerCase();
  const pieces = Object.values(PIECES).filter(
    (p) =>
      (famille === "toutes" || p.famille === famille) &&
      (!zone || adressePartagee !== null) &&
      (!q || p.nom.toLowerCase().includes(q) || p.ref.toLowerCase().includes(q))
  );

  return (
    <main className="pf-contenu">
      {apercuAcheteur && (
        <div className="pf-apercu-acheteur" role="status">
          <p>Aperçu acheteur</p>
          <button type="button" className="pf-localisation__lien" onClick={retourVendeur}>
            Retour à l’espace vendeur
          </button>
        </div>
      )}
      <p className="pf-fil">
        <a href="#/">Accueil</a> / Résultats par véhicule
      </p>

      {/* Tablette : titre simple, comme la maquette « Tablette · Catalogue » */}
      <h1 className="pf-catalogue-titre-tablette">Résultats pour votre Corolla</h1>

      <div className="pf-catalogue-entete pf-catalogue-entete--ligne">
        <div className="pf-catalogue-entete__texte">
          <p className="pf-surtitre">CATALOGUE · PAR VÉHICULE</p>
          <h1 className="pf-h1">Résultats par véhicule</h1>
          <p className="pf-body pf-muted">
            Aucun lien référence ↔ véhicule validé pour le moment. Les pistes ci-dessous restent à confirmer
            auprès du vendeur.
          </p>
        </div>
        <div className="pf-catalogue-entete__actions">
          <Button variant="secondary" onClick={() => navigate("/vehicule/wrangler")}>
            Jeep Wrangler
          </Button>
          <Button variant="secondary" onClick={() => navigate("/vehicule/classe-c")}>
            Mercedes Classe C
          </Button>
        </div>
      </div>

      <BandeauVehicule vehicule="Toyota Corolla · 2016 · Essence" />

      <div className="pf-recherche-ligne">
        <div className="pf-field pf-field--fluide">
          <label className="pf-field__label" htmlFor="pf-requete">Pièce ou référence</label>
          <span className="pf-field__control">
            <button
              type="button"
              className="pf-field__icone"
              aria-label="Recherches de démonstration"
              onClick={() => setFenetre("recherche")}
            >
              <img src={searchIcon} alt="" width="24" height="24" />
            </button>
            <input
              id="pf-requete"
              type="search"
              value={requete}
              onChange={(e) => setRequete(e.target.value)}
              placeholder="Pièces compatibles"
            />
          </span>
        </div>
        <div className="pf-field pf-field--fluide">
          <span className="pf-field__label" id="pf-libelle-vehicule">Mon véhicule</span>
          <button
            type="button"
            className="pf-field__control pf-field__control--bouton"
            aria-labelledby="pf-libelle-vehicule pf-valeur-vehicule"
            aria-haspopup="dialog"
            onClick={() => setFenetre("vehicule")}
          >
            <span id="pf-valeur-vehicule">Toyota Corolla • 2016</span>
            <img src={chevron} alt="" width="24" height="24" />
          </button>
        </div>
      </div>

      <Fenetre ouvert={fenetre === "recherche"} titre="Rechercher une pièce" onFermer={fermer}>
        <p className="pf-body">
          Choisissez une recherche de démonstration. Les résultats restent compatibles avec votre
          Toyota Corolla.
        </p>
        <Button className="pf-pleine-largeur" onClick={() => choisir("toutes")}>
          Toutes les pièces
        </Button>
        <Button variant="secondary" className="pf-pleine-largeur" onClick={() => choisir("freinage")}>
          Plaquettes de frein
        </Button>
        <Button variant="secondary" className="pf-pleine-largeur" onClick={() => choisir("filtres")}>
          Filtre à huile
        </Button>
        <Button variant="secondary" className="pf-pleine-largeur" onClick={() => setFenetre("photo")}>
          Recherche photo · démo
        </Button>
      </Fenetre>

      <Fenetre ouvert={fenetre === "photo"} titre="Rechercher avec une photo" onFermer={fermer}>
        <p className="pf-body">
          Voici la photo utilisée pour cette démonstration. Aucune caméra ni image personnelle
          n’est utilisée.
        </p>
        <img className="pf-fenetre__photo" src={photoDemo} alt="Plaquettes de frein de démonstration" />
        <Button className="pf-pleine-largeur" onClick={() => choisir("freinage")}>
          Voir la pièce suggérée
        </Button>
      </Fenetre>

      <Fenetre ouvert={fenetre === "vehicule"} titre="Votre véhicule" onFermer={fermer}>
        <p className="pf-body">
          Toyota Corolla · 2014–2018 · Essence
          <br />
          Véhicule de démonstration sélectionné. Confirmez toujours la référence exacte avec le vendeur.
        </p>
        <div className="pf-fenetre__conseil">
          <p className="pf-label">Où trouver l’année ?</p>
          <p className="pf-body pf-muted">
            Retrouvez-la sur votre carte grise. Le vendeur confirmera la référence exacte.
          </p>
        </div>
        <div className="pf-fenetre__pub" aria-label="Publicité">
          <p className="pf-label">Publicité</p>
          <p className="pf-caption">Espace publicitaire</p>
        </div>
      </Fenetre>

      <div className="pf-filtres-resultats">
        <aside className="pf-affiner" aria-label="Affiner les résultats">
          <h2 className="pf-carte-piece__nom">Affiner</h2>
          <p className="pf-label">Famille de pièces</p>
          {FAMILLES.map((f) => (
            <Filtre key={f.id} actif={famille === f.id} onClick={() => setFamille(f.id)}>
              {f.nom}
            </Filtre>
          ))}
          <p className="pf-label">Disponibilité</p>
          <Filtre actif={enStock} onClick={() => setEnStock(!enStock)}>
            En stock uniquement
          </Filtre>
          <p className="pf-label">Zone de recherche</p>
          <Filtre actif={zone} onClick={() => setZone(!zone)}>
            {libelleZone}
          </Filtre>
          <p className="pf-caption pf-muted pf-affiner__note">
            Seuls les quartiers ou adresses partagés par les vendeurs sont utilisés pour ce filtre.
          </p>
          <Button variant="secondary" className="pf-affiner__reset" onClick={reinitialiser}>
            Réinitialiser
          </Button>
        </aside>

        <section className="pf-catalogue">
          <h2 className="pf-carte-piece__nom">
            {`${pieces.length} piste${pieces.length > 1 ? "s" : ""} à confirmer`}
          </h2>
          <div className="pf-raccourcis">
            <button
              type="button"
              className="pf-raccourci"
              onClick={() => comparatif.current?.scrollIntoView({ behavior: "smooth", block: "start" })}
            >
              Comparer les offres
            </button>
            <button type="button" className="pf-raccourci" onClick={() => navigate("/enregistrer-vehicule")}>
              Vérifier mon véhicule
            </button>
          </div>
          <p className="pf-catalogue__note">
            Aucun lien référence ↔ véhicule validé pour le moment. Les pistes ci-dessous restent à confirmer
            auprès du vendeur.
          </p>
          <div className="pf-catalogue__grille">
            {pieces.map((p) => (
              <div key={p.id} className="pf-produit-carte">
                <img className="pf-produit-carte__photo" src={p.photo} alt={p.nom} />
                <a href={`#/piece/${p.id}`} className="pf-carte-piece">
                  <span className="pf-badge pf-badge--success">En stock</span>
                  <h3 className="pf-carte-piece__nom">{p.nom}</h3>
                  <p className="pf-body pf-muted">Compatibilité à confirmer</p>
                  <p className="pf-caption pf-muted">
                    Réf. {p.ref} • {p.etat}
                  </p>
                  <p className="pf-carte-piece__prix">{p.prix}</p>
                  <p className="pf-label">{p.vendeur}</p>
                  <span className="pf-btn pf-btn--secondary pf-carte-piece__cta">Voir la pièce</span>
                </a>
                <div className="pf-produit-carte__actions">
                  <BoutonPartager aria-label={`Partager ${p.nom}`} onClick={() => setPartage(p)} />
                </div>
              </div>
            ))}
            {pieces.length === 0 && (
              <p className="pf-body pf-muted">
                {zone && !adressePartagee
                  ? "Aucun vendeur n’a encore partagé son adresse dans cette zone."
                  : "Aucune pièce ne correspond à ces critères."}
              </p>
            )}
          </div>
          {pieces.length > 0 && (
            <div className="pf-encart" ref={comparatif} id="comparer-les-pieces">
              <h3 className="pf-encart__titre">Comparer les pièces disponibles</h3>
              {pieces.map((p) => (
                <p key={p.id} className="pf-encart__ligne">
                  {p.nomCourt || p.nom} · {p.prix} · Compatibilité à confirmer
                </p>
              ))}
              <p className="pf-encart__note">
                Ces pièces répondent à des besoins différents. Vérifiez la référence exacte avant de contacter le
                vendeur.
              </p>
            </div>
          )}
        </section>
      </div>

      <FenetreContact
        ouvert={partage !== null}
        onFermer={() => setPartage(null)}
        partage={partage ? [{ titre: partage.nom, chemin: `/piece/${partage.id}` }] : null}
        action={
          partage && (
            <Button className="pf-pleine-largeur" onClick={() => navigate(`/commander/${partage.id}`)}>
              Préparer une demande
            </Button>
          )
        }
      />
    </main>
  );
}

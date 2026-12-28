import { useEffect, useRef, useState } from "react";
import Button from "../components/Button.jsx";
import { navigate } from "../router.js";
import { MODELES, CATEGORIES, EN_STOCK, ETAPES } from "../data/catalogue.js";
import heroImage from "../assets/hero-plaquettes.png";
import boutique from "../assets/rencontre-boutique.jpg";
import chevron from "../assets/chevron.svg";
import searchIcon from "../assets/search.svg";
import photoDemo from "../assets/photo-plaquettes-demo.jpg";
import appareilPhoto from "../assets/appareil-photo.svg";
import Fenetre from "../components/Fenetre.jsx";
import BarreLangue from "../components/BarreLangue.jsx";

export default function Accueil({ section }) {
  const sections = {
    haut: useRef(null),
    recherche: useRef(null),
    vendeurs: useRef(null),
    fonctionnement: useRef(null),
  };
  const scrollTo = (key) =>
    sections[key]?.current?.scrollIntoView({ behavior: "smooth", block: "start" });

  // Navigation demandée depuis l'en-tête ou le pied de page
  useEffect(() => {
    if (section) scrollTo(section.key);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [section]);

  const [modeleId, setModeleId] = useState("corolla");
  const [refInconnue, setRefInconnue] = useState(false);
  const [vehicule, setVehicule] = useState("");
  const [requete, setRequete] = useState("");
  const [recherchePhoto, setRecherchePhoto] = useState(false);
  // Recherche assistée : null | "suggestions" | "assistant"
  const [aide, setAide] = useState(null);
  const basculerAide = (v) => setAide((a) => (a === v ? null : v));

  const modele = MODELES.find((m) => m.id === modeleId);

  const choisirModele = (id) => {
    setModeleId(id);
    setRefInconnue(false);
  };

  return (
      <main>
        {/* Mobile : accès rapide à la recherche par photo */}
        <div className="pf-acces-rapide">
          <button type="button" aria-haspopup="dialog" onClick={() => setRecherchePhoto(true)}>
            <img src={appareilPhoto} alt="" width="28" height="28" />
            Par photo
          </button>
        </div>

        {/* Langue : accès à l'aide en wolof */}
        <BarreLangue bureauSeulement />

        {/* La bonne pièce */}
        <section ref={sections.haut} className="pf-hero">
          <div className="pf-hero__inner">
            <div className="pf-hero__promesse">
              <p className="pf-eyebrow">CATALOGUE PIÈCES FACILES</p>
              <h1 className="pf-h2">
                Pièces auto à Dakar,
                <br />
                par véhicule.
              </h1>
              <p className="pf-body pf-muted">
                Cherchez par véhicule ou par référence. Contactez le vendeur pour
                confirmer que la pièce convient.
              </p>
              <div className="pf-hero__actions">
                <Button style={{ width: 220 }} onClick={() => scrollTo("recherche")}>
                  Trouver ma pièce
                </Button>
                <Button
                  variant="secondary"
                  style={{ width: 228 }}
                  aria-haspopup="dialog"
                  onClick={() => setRecherchePhoto(true)}
                >
                  Rechercher par photo
                </Button>
              </div>
              <p className="pf-caption pf-muted">Recherche par photo : version de démonstration.</p>
            </div>

            {/* Motion 3D lente : rotation, rapprochement puis léger travelling (26 s, en boucle) */}
            <div className="pf-hero__visuel pf-hero__visuel--motion">
              <img src={heroImage} alt="Plaquettes de frein avant en volume" />
            </div>
          </div>
        </section>

        {/* Rechercher une pièce */}
        <section ref={sections.recherche} className="pf-section pf-section--subtle pf-recherche">
          <h2 className="pf-h2">Chercher par véhicule ou par référence</h2>

          <form className="pf-recherche__form" onSubmit={(e) => e.preventDefault()}>
            <label className="pf-field">
              <span className="pf-field__label">Votre véhicule</span>
              <span className="pf-field__control">
                <select required value={vehicule} onChange={(e) => setVehicule(e.target.value)}>
                  <option value="" disabled>
                    Toyota Corolla • 2016
                  </option>
                  <option value="corolla">Toyota Corolla • 2016</option>
                  <option value="wrangler">Jeep Wrangler</option>
                  <option value="classe-c">Mercedes Classe C</option>
                </select>
                <img src={chevron} alt="" width="24" height="24" />
              </span>
              <span className="pf-field__hint">Pour trouver des pièces compatibles</span>
            </label>

            <label className="pf-field">
              <span className="pf-field__label">Pièce ou référence</span>
              <span className="pf-field__control">
                <img src={searchIcon} alt="" width="24" height="24" />
                <input
                  type="search"
                  value={requete}
                  onChange={(e) => setRequete(e.target.value)}
                  placeholder="Plaquettes de frein avant"
                />
              </span>
              <span className="pf-field__hint">Ex. : filtre à huile, 04465-0D150</span>
            </label>

            <Button className="pf-recherche__submit" onClick={() => navigate((MODELES.find((m) => m.id === vehicule) || MODELES[0]).lien)}>
              Voir les pièces disponibles
            </Button>
          </form>

          <div className="pf-recherche-assistee">
            <div className="pf-raccourcis">
              <button
                type="button"
                className="pf-raccourci"
                aria-expanded={aide === "suggestions"}
                aria-controls="pf-aide-recherche"
                onClick={() => basculerAide("suggestions")}
              >
                <span className="pf-bureau-texte">Suggestions de recherche</span>
                <span className="pf-mobile-texte">Suggestions</span>
              </button>
              <button
                type="button"
                className="pf-raccourci"
                aria-expanded={aide === "assistant"}
                aria-controls="pf-aide-recherche"
                onClick={() => basculerAide("assistant")}
              >
                <span className="pf-bureau-texte">Assistant pièces</span>
                <span className="pf-mobile-texte">Assistant</span>
              </button>
              <button type="button" className="pf-raccourci" onClick={() => navigate("/historique")}>
                Notifications
              </button>
            </div>
            <p className="pf-recherche-assistee__aide">
              <span className="pf-bureau-texte">
                Recherchez par nom, référence, marque ou catégorie ou utilisez l’assistant pour préciser votre besoin.
              </span>
              <span className="pf-mobile-texte">Nom, référence, marque ou catégorie</span>
            </p>

            {aide === "suggestions" && (
              <div className="pf-recherche-assistee__panneau" id="pf-aide-recherche">
                <p className="pf-recherche-assistee__titre">Suggestions · Nom, référence, marque ou catégorie</p>
                <div className="pf-raccourcis">
                  <button type="button" className="pf-raccourci" onClick={() => navigate("/piece/plaquettes")}>
                    Plaquettes de frein · 04465-0D150
                  </button>
                  <button type="button" className="pf-raccourci" onClick={() => navigate("/pieces/freinage")}>
                    Toyota Corolla · Freinage
                  </button>
                  <button type="button" className="pf-raccourci" onClick={() => navigate("/piece/filtre-huile")}>
                    Filtre à huile · HU7019z
                  </button>
                </div>
                <button type="button" className="pf-raccourci pf-raccourci--lien" onClick={() => setAide(null)}>
                  Masquer les suggestions
                </button>
              </div>
            )}

            {aide === "assistant" && (
              <div className="pf-recherche-assistee__panneau" id="pf-aide-recherche" role="group" aria-label="Assistant pièces">
                <p className="pf-recherche-assistee__question">Quelle pièce cherchez-vous ?</p>
                <p className="pf-recherche-assistee__texte">
                  Exemple : « Je cherche des plaquettes de frein pour une Toyota Corolla. »
                </p>
                <p className="pf-recherche-assistee__note">
                  Pour vérifier la compatibilité, précisez le modèle, l’année et la motorisation.
                </p>
                <div className="pf-raccourcis">
                  <button type="button" className="pf-raccourci" onClick={() => navigate("/enregistrer-vehicule")}>
                    Préciser mon véhicule
                  </button>
                  <button type="button" className="pf-raccourci" onClick={() => navigate("/pieces")}>
                    Voir les pièces proposées
                  </button>
                </div>
                <button type="button" className="pf-raccourci pf-raccourci--lien" onClick={() => setAide(null)}>
                  Fermer l’assistant
                </button>
              </div>
            )}
          </div>

          <div className="pf-correspondances">
            <h3 className="pf-h3">Pièces correspondantes</h3>

            <div className="pf-correspondances__choix">
              <div className="pf-chips" role="radiogroup" aria-label="Modèles de démonstration">
                {MODELES.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    role="radio"
                    aria-checked={!refInconnue && m.id === modeleId}
                    className="pf-chip"
                    onClick={() => choisirModele(m.id)}
                  >
                    {m.nom}
                    {!refInconnue && m.id === modeleId && <span className="pf-chip__check">✓</span>}
                  </button>
                ))}
              </div>
              <button type="button" className="pf-text-link" onClick={() => setRefInconnue(true)}>
                Tester une référence inconnue
              </button>
            </div>

            {refInconnue ? (
              <div className="pf-introuvable">
                <p className="pf-introuvable__titre">Aucune pièce pour la réf. DEMO-000</p>
                <p className="pf-introuvable__texte">
                  Vérifiez les lettres et les chiffres inscrits sur la pièce, ou repartez du modèle.
                </p>
                <div className="pf-introuvable__actions">
                  <button type="button" className="pf-chip" onClick={() => navigate("/piece/plaquettes")}>
                    Essayer la réf. 04465-0D150
                  </button>
                  <button type="button" className="pf-chip" onClick={() => setRefInconnue(false)}>
                    Revenir aux pièces par modèle
                  </button>
                </div>
              </div>
            ) : (
              <div className="pf-suggestions">
                <a href={`#${modele.lien}`} className="pf-suggestions__entete">
                  <span>{modele.libelle}</span>
                  <span className="pf-suggestions__voir">Voir les résultats ›</span>
                </a>
                <div className="pf-suggestions__liste">
                  {modele.pieces.map((p) => (
                    <a key={p.nom} href={`#${p.lien || modele.lien}`} className="pf-ligne-piece">
                      <span className="pf-ligne-piece__photo">
                        {p.photo && <img src={p.photo} alt="" />}
                      </span>
                      <span className="pf-ligne-piece__infos">
                        <span className="pf-ligne-piece__nom">{p.nom}</span>
                        {p.ref ? (
                          <span className="pf-ligne-piece__ref">Réf. {p.ref} ›</span>
                        ) : (
                          <span className="pf-ligne-piece__cat">{p.categorie}</span>
                        )}
                      </span>
                      {p.prix && <span className="pf-ligne-piece__prix">{p.prix}</span>}
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>

          <Button as="a" href="#/enregistrer-vehicule" variant="secondary" style={{ width: 256 }}>
            Enregistrer un véhicule
          </Button>
        </section>

        {/* Les familles */}
        <section className="pf-section pf-familles">
          <h2 className="pf-h2">Pièces par catégorie</h2>
          <div className="pf-familles__cartes">
            {CATEGORIES.map((c) => (
              <a key={c.nom} href={c.famille ? `#/pieces/${c.famille}` : "#/pieces"} className="pf-carte-famille">
                <img src={c.image} alt="" className="pf-carte-famille__photo" />
                <span className="pf-carte-famille__nom">{c.nom}</span>
              </a>
            ))}
          </div>
        </section>

        {/* À découvrir */}
        <section className="pf-section pf-decouvrir">
          <div className="pf-decouvrir__titre">
            <h2 className="pf-h2">Pièces en stock près de vous</h2>
            <p className="pf-body pf-muted">
              Consultez les annonces et posez vos questions aux vendeurs.
            </p>
          </div>

          <div className="pf-decouvrir__grille">
            {EN_STOCK.map((p) => (
              <div key={p.nom} className="pf-produit">
                <div className="pf-produit__visuel">
                  <img src={p.photo} alt={`${p.nom} — vue 3D`} />
                </div>
                <article
                  className="pf-carte-piece pf-carte-piece--lien"
                  onClick={() => navigate(`/piece/${p.id}`)}
                >
                  <span className="pf-badge pf-badge--success">En stock</span>
                  <h3 className="pf-carte-piece__nom">{p.nom}</h3>
                  <p className="pf-body pf-muted">{p.vehicule}</p>
                  <p className="pf-body pf-muted">{p.ref}</p>
                  <p className="pf-carte-piece__prix">{p.prix}</p>
                  <p className="pf-label">{p.vendeur}</p>
                  <Button variant="secondary" className="pf-carte-piece__cta">
                    Voir la pièce
                  </Button>
                </article>
              </div>
            ))}

            <aside className="pf-reflexe">
              <p className="pf-eyebrow pf-eyebrow--inverse">LE BON RÉFLEXE</p>
              <h3 className="pf-h2 pf-inverse">
                Une pièce.
                <br />
                Pas une devinette.
              </h3>
              <p className="pf-body pf-inverse">
                Avant de vous déplacer, partagez votre référence ou une photo avec
                le vendeur. Il pourra vérifier avec vous.
              </p>
              <ol className="pf-reflexe__etapes">
                <li><span>01</span>Précisez votre véhicule</li>
                <li><span>02</span>Comparez la référence</li>
                <li><span>03</span>Parlez au vendeur</li>
              </ol>
              <Button variant="secondary" className="pf-reflexe__cta" onClick={() => scrollTo("fonctionnement")}>
                Comment bien choisir ?
              </Button>
            </aside>
          </div>
        </section>

        {/* Des personnes avant tout */}
        <section ref={sections.vendeurs} className="pf-section pf-section--subtle">
          <div className="pf-personnes">
            <figure className="pf-personnes__visuel">
              <img src={boutique} alt="Rencontre en boutique, ambiance illustrative" />
              <figcaption className="pf-caption pf-muted">Visuel d’ambiance</figcaption>
            </figure>

            <div className="pf-personnes__texte">
              <h2 className="pf-h2">
                Derrière chaque pièce,
                <br />
                un interlocuteur.
              </h2>
              <p className="pf-body pf-muted">
                Une question sur la compatibilité ? Un doute sur la référence ? Le
                plus simple reste d’en parler.
              </p>
              <div className="pf-vendeur">
                <p className="pf-carte-piece__nom">Auto Pièces Dakar</p>
                <p className="pf-body pf-muted">Pikine, Dakar • Pièces auto et moto</p>
                <span className="pf-badge pf-badge--brand">Vendeur vérifié</span>
              </div>
            </div>
          </div>
        </section>

        {/* Comment ça marche */}
        <section ref={sections.fonctionnement} className="pf-section">
          <h2 className="pf-h2">Moins de détours. Plus de contact.</h2>
          <div className="pf-etapes">
            {ETAPES.map((e) => (
              <div key={e.num} className="pf-etape">
                <p className="pf-etape__num">{e.num}</p>
                <h3 className="pf-carte-piece__nom">{e.titre}</h3>
                <p className="pf-body pf-muted">{e.texte}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Invitation aux vendeurs */}
        <section className="pf-section pf-section--subtle pf-invitation-section">
          <div className="pf-invitation">
            <div className="pf-invitation__texte">
              <h2 className="pf-h2">Vos pièces méritent d’être trouvées.</h2>
              <p className="pf-body pf-muted">
                Présentez votre stock et rapprochez-vous de vos prochains clients.
              </p>
            </div>
            <Button as="a" href="#/creer-boutique" style={{ width: 248 }}>
              Créer ma boutique
            </Button>
          </div>
        </section>

        <Fenetre
          ouvert={recherchePhoto}
          compacte
          avecFermer={false}
          titre="Retrouver une pièce avec une photo"
          onFermer={() => setRecherchePhoto(false)}
        >
          <img className="pf-fenetre__photo pf-fenetre__photo--couverture" src={photoDemo} alt="Exemple : plaquettes de frein" />
          <p className="pf-body pf-muted">
            Utilisez cette photo d’exemple pour parcourir la recherche. La maquette ne lance pas la
            caméra et ne téléverse aucun fichier.
          </p>
          <Button className="pf-pleine-largeur" onClick={() => navigate("/pieces/freinage")}>
            Utiliser cette photo de démonstration
          </Button>
          <Button variant="secondary" className="pf-pleine-largeur" onClick={() => setRecherchePhoto(false)}>
            Annuler
          </Button>
        </Fenetre>
      </main>
  );
}

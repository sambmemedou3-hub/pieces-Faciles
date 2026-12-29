import { useEffect, useState } from "react";
import Button from "../components/Button.jsx";
import NavVendeur from "../components/NavVendeur.jsx";
import Fenetre from "../components/Fenetre.jsx";
import { navigate } from "../router.js";
import { useSession } from "../session.js";
import { PIECES } from "../data/catalogue.js";
import vuePlaquettes2 from "../assets/vue-plaquettes-2.jpg";
import referenceDos from "../assets/reference-dos-plaquette.jpg";

const EXEMPLE = { nom: "Plaquettes de frein avant", ref: "04465-0D150", prix: "18 500" };
// Montants de démonstration proposés selon l'état de la pièce
const MONTANTS = { Neuve: ["18 500", "20 000"], "D’occasion": ["12 000", "14 000"] };
// Véhicules proposés et codes moteur d'exemple (démo : à vérifier sur chaque véhicule)
const VEHICULES = [
  { nom: "Toyota Corolla · 2014–2018", codes: ["1ZR-FE", "1ZR-FAE"] },
  { nom: "Toyota Yaris · 2012–2016", codes: ["1KR-FE", "1NR-FE"] },
  { nom: "Renault Clio · 2013–2019", codes: ["H4Bt", "K9K"] },
];
const sansAccent = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
// Modes de vente : à l'unité par défaut
const MODES = {
  "À l’unité": "Vente à la pièce · Prix et stock affichés par unité.",
  "En gros": "Vente en quantité · Prix et stock affichés par lot, à préciser dans l’annonce.",
  "Par carton ou lot": "Vente par carton ou lot · Précisez le contenu du lot dans l’annonce.",
};

const formaterPrix = (v) => {
  const n = parseInt(String(v).replace(/\D/g, ""), 10);
  return Number.isNaN(n) ? "" : n.toLocaleString("fr-FR").replace(/\u202f|\u00a0/g, " ");
};

export default function AjouterAnnonce() {
  const { boutique } = useSession();
  const b = boutique || { nom: "Auto Pièces Dakar", adresse: "Pikine, Dakar" };

  const [valeurs, setValeurs] = useState({ nom: "", ref: "", prix: "" });
  const [etat, setEtat] = useState("Neuve");
  const [quantite, setQuantite] = useState(3);
  const [mode, setMode] = useState("À l’unité");
  const [numeroOE, setNumeroOE] = useState("");
  const [compatibles, setCompatibles] = useState([]);
  const [codes, setCodes] = useState({}); // code moteur choisi par véhicule
  const [listeCodes, setListeCodes] = useState(null); // véhicule dont la liste de codes est ouverte
  const [filtre, setFiltre] = useState("");
  const [photo, setPhoto] = useState(null);
  const [soumise, setSoumise] = useState(false);
  const [alerteCompatibilite, setAlerteCompatibilite] = useState(false);
  const [fenetre, setFenetre] = useState(null); // null | "verifier" | "envoyee"

  const soumettre = () => {
    setSoumise(true);
    setFenetre("envoyee");
  };
  // « Ajouter une autre annonce » : formulaire vierge
  const nouvelleAnnonce = () => {
    setValeurs({ nom: "", ref: "", prix: "" });
    setEtat("Neuve");
    setQuantite(3);
    setMode("À l’unité");
    setNumeroOE("");
    setCompatibles([]);
    setCodes({});
    setListeCodes(null);
    setFiltre("");
    setPhoto(null);
    setSoumise(false);
    setFenetre(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Libère l'aperçu local de la photo choisie
  useEffect(() => () => photo && URL.revokeObjectURL(photo), [photo]);

  const maj = (id) => (e) => {
    setValeurs({ ...valeurs, [id]: e.target.value });
    setSoumise(false);
  };
  const basculer = (v) => {
    setCompatibles(compatibles.includes(v) ? compatibles.filter((x) => x !== v) : [...compatibles, v]);
    setSoumise(false);
  };
  const revenirAuFormulaire = () => {
    setAlerteCompatibilite(false);
    // Après la fermeture (qui rend le focus au bouton d'envoi), on amène l'utilisateur aux cases
    setTimeout(() => document.getElementById("pf-vehicules-compatibles")?.focus(), 50);
  };

  const visuel = photo || PIECES.plaquettes.photo;
  const nomApercu = valeurs.nom.trim() || EXEMPLE.nom;
  const prixApercu = `${formaterPrix(valeurs.prix) || EXEMPLE.prix} FCFA`;

  return (
    <main className="pf-vendeur-page">
      <div className="pf-vendeur-page__titre">
        <p className="pf-surtitre-vendeur">VENDEUR / ANNONCES</p>
        <h1 className="pf-h2">Ajouter une annonce</h1>
        <p className="pf-body pf-muted">
          Renseignez la pièce, le prix et le stock, puis déclarez les véhicules à vérifier.
        </p>
      </div>

      <NavVendeur actif="ajouter" />

      <div className="pf-vendeur-page__colonnes">
        <form
          className="pf-carte-vendeur pf-carte-vendeur--large pf-annonce-form"
          onSubmit={(e) => {
            e.preventDefault();
            // Aucun véhicule coché : on bloque l'envoi et on le signale
            if (compatibles.length === 0) return setAlerteCompatibilite(true);
            setFenetre("verifier");
          }}
        >
          <h2 className="pf-carte-piece__nom">1. Photos et informations de la pièce</h2>
          <div className="pf-annonce-form__photos">
            <img src={visuel} alt="Photo de la pièce" />
            {!photo && <img src={vuePlaquettes2} alt="Photo complémentaire de la pièce" className="pf-annonce-form__photo-2" />}
            <label className="pf-btn pf-btn--secondary pf-annonce-form__ajout">
              Ajouter des photos
              <input
                type="file"
                accept="image/*"
                className="pf-visuellement-cache"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) setPhoto(URL.createObjectURL(f));
                }}
              />
            </label>
          </div>

          <fieldset className="pf-mode-vente">
            <legend className="pf-mode-vente__titre">Mode de vente</legend>
            <p className="pf-caption pf-muted">
              À l’unité par défaut. Choisissez un autre format pour adapter le prix et le stock.
            </p>
            <div className="pf-mode-vente__choix">
              {Object.keys(MODES).map((m) => (
                <Button
                  key={m}
                  variant="marque"
                  aria-pressed={mode === m}
                  className={mode === m ? "pf-btn--choisi-marque" : ""}
                  onClick={() => {
                    setMode(m);
                    setSoumise(false);
                  }}
                >
                  {m}
                </Button>
              ))}
            </div>
            <p className="pf-mode-vente__libelle" aria-live="polite">{mode}</p>
            <p className="pf-mode-vente__detail">{MODES[mode]}</p>
          </fieldset>

          <label className="pf-champ-boutique">
            <span>Nom de la pièce *</span>
            <input type="text" required placeholder={EXEMPLE.nom} value={valeurs.nom} onChange={maj("nom")} />
          </label>

          <fieldset className="pf-choix-etat">
            <legend>État de la pièce *</legend>
            {["Neuve", "D’occasion"].map((v) => (
              <label key={v} className="pf-radio">
                <input type="radio" name="etat" value={v} checked={etat === v} onChange={() => setEtat(v)} />
                <span>{v}</span>
              </label>
            ))}
          </fieldset>

          <div className="pf-annonce-form__duo">
            <label className="pf-champ-boutique">
              <span>Référence de la pièce</span>
              <input type="text" placeholder={EXEMPLE.ref} value={valeurs.ref} onChange={maj("ref")} />
            </label>
            <label className="pf-champ-boutique">
              <span>Prix unitaire (FCFA) *</span>
              <input
                type="text"
                inputMode="numeric"
                required
                placeholder={`${EXEMPLE.prix} FCFA`}
                value={valeurs.prix}
                onChange={maj("prix")}
              />
              <button
                type="button"
                className="pf-text-link pf-prix-suggere"
                aria-haspopup="dialog"
                onClick={() => setFenetre("prix")}
              >
                Choisir un montant de démonstration
              </button>
            </label>
          </div>

          <h2 className="pf-carte-piece__nom">2. Quantité disponible</h2>
          <div className="pf-annonce-form__stock" role="group" aria-label="Quantité disponible">
            <Button variant="secondary" aria-label="Retirer une unité" disabled={quantite <= 0} onClick={() => setQuantite(quantite - 1)}>
              −
            </Button>
            <output aria-live="polite">{quantite}</output>
            <Button variant="secondary" aria-label="Ajouter une unité" onClick={() => setQuantite(quantite + 1)}>
              +
            </Button>
            <span className="pf-body pf-muted">unités disponibles</span>
          </div>

          <h2 className="pf-carte-piece__nom" id="pf-vehicules-compatibles" tabIndex={-1}>
            3. Indiquer les véhicules
          </h2>
          <div className="pf-choix-moteur">
            <p className="pf-choix-moteur__titre">Indiquez le moteur avant de cocher un véhicule.</p>
            <p className="pf-body pf-muted">
              Les codes proposés sont des exemples pour la démo. Vérifiez toujours le code exact du véhicule.
            </p>
            <Button variant="secondary" className="pf-pleine-largeur" aria-haspopup="dialog" onClick={() => setFenetre("moteur")}>
              Où trouver le code moteur ?
            </Button>
          </div>
          <label className="pf-champ-boutique">
            <span>Rechercher un véhicule</span>
            <input type="search" placeholder="Marque ou modèle" value={filtre} onChange={(e) => setFiltre(e.target.value)} />
          </label>
          <div className="pf-vehicules-moteur">
            {VEHICULES.filter((v) => sansAccent(v.nom).includes(sansAccent(filtre.trim()))).map((v) => {
              const code = codes[v.nom];
              return (
                <div key={v.nom} className="pf-vehicule-moteur">
                  <label className={`pf-case${code ? "" : " pf-case--inactive"}`}>
                    <input
                      type="checkbox"
                      disabled={!code}
                      checked={compatibles.includes(v.nom)}
                      onChange={() => basculer(v.nom)}
                    />
                    <span>{v.nom}</span>
                  </label>
                  <div className="pf-vehicule-moteur__ligne">
                    <span className="pf-vehicule-moteur__code" aria-live="polite">
                      {code ? `Code moteur : ${code}` : "Aucun code choisi"}
                    </span>
                    <Button
                      variant="secondary"
                      aria-expanded={listeCodes === v.nom}
                      onClick={() => setListeCodes(listeCodes === v.nom ? null : v.nom)}
                    >
                      Code moteur *
                    </Button>
                  </div>
                  {listeCodes === v.nom && (
                    <div className="pf-vehicule-moteur__codes" role="group" aria-label={`Codes moteur · ${v.nom}`}>
                      {v.codes.map((c) => (
                        <Button
                          key={c}
                          variant="marque"
                          aria-pressed={code === c}
                          className={code === c ? "pf-btn--choisi-marque" : ""}
                          onClick={() => {
                            setCodes({ ...codes, [v.nom]: c });
                            if (!compatibles.includes(v.nom)) setCompatibles([...compatibles, v.nom]);
                            setListeCodes(null);
                            setSoumise(false);
                          }}
                        >
                          {c}
                        </Button>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
          <p className="pf-recap-vehicules" aria-live="polite">
            {compatibles.length
              ? `${compatibles.length} véhicule${compatibles.length > 1 ? "s" : ""} sélectionné${compatibles.length > 1 ? "s" : ""} : ${compatibles.map((n) => `${n} · ${codes[n]}`).join(" ; ")}`
              : "Aucun véhicule sélectionné"}
          </p>

          <div className="pf-table-ref">
            <p className="pf-table-ref__note pf-table-ref__note--marque">Exemple de déclaration</p>
            <p className="pf-table-ref__titre">Cette pièce va avec : Toyota Corolla 2014-2018</p>
            <span className="pf-etat-compat pf-etat-compat--confirmer pf-etat-compat--seul">À confirmer</span>
            <p className="pf-table-ref__note pf-table-ref__note--marque">Compatibilité déclarée par vous, pas encore vérifiée</p>
            <dl>
              <dt>Référence de la pièce</dt>
              <dd>{valeurs.ref.trim() || EXEMPLE.ref}</dd>
              <dt>Marque et modèle</dt>
              <dd>Toyota Corolla</dd>
            </dl>
            <label className="pf-champ-boutique">
              <span>Numéro d’origine (OE)</span>
              <input
                type="text"
                placeholder="Ex. : 04465-0D150"
                value={numeroOE}
                onChange={(e) => {
                  setNumeroOE(e.target.value);
                  setSoumise(false);
                }}
              />
            </label>
            <Button variant="secondary" className="pf-pleine-largeur" aria-haspopup="dialog" onClick={() => setFenetre("oe")}>
              Où trouver le numéro OE ?
            </Button>
            <p className="pf-table-ref__note">
              Si c’est une pièce de rechange, indiquez le numéro d’origine du constructeur.
            </p>
            <p className="pf-table-ref__note pf-table-ref__note--marque">Les trois états de compatibilité</p>
            <div className="pf-etats-compat" aria-label="États de compatibilité">
              <span className="pf-etat-compat pf-etat-compat--verifiee">Compatible vérifiée</span>
              <span className="pf-etat-compat pf-etat-compat--confirmer">À confirmer</span>
              <span className="pf-etat-compat pf-etat-compat--non-verifiee">Non vérifiée</span>
            </div>
          </div>
          <p className="pf-caption pf-muted">
            Une déclaration vendeur n’est pas une preuve de compatibilité. Un badge « Vérifiée » est attribué
            après contrôle par un mécanicien partenaire.
          </p>

          <p className="pf-caption pf-muted">Vous confirmerez l’envoi à l’étape suivante.</p>
          <div className="pf-rangee-boutons pf-annonce-form__actions">
            <Button as="a" href="#/espace-vendeur" variant="secondary" style={{ width: 300 }}>
              Retour aux annonces
            </Button>
            <Button type="submit" style={{ width: 436 }}>Enregistrer et demander la vérification</Button>
          </div>
        </form>

        <aside className="pf-carte-vendeur pf-annonce-apercu" aria-label="Aperçu de l’annonce">
          <h2 className="pf-carte-piece__nom">Aperçu de l’annonce</h2>
          <img src={visuel} alt="" />
          <p className="pf-carte-piece__nom">{nomApercu}</p>
          <p className="pf-commande__prix">{prixApercu}</p>
          <p className="pf-body pf-muted">
            {etat} · {b.nom}
            {b.adresse && (
              <>
                <br />
                {b.adresse}
              </>
            )}
          </p>
          {soumise ? (
            <p className="pf-succes" role="status">ANNONCE ENVOYÉE POUR VALIDATION</p>
          ) : (
            <p className="pf-caption pf-muted">
              Après publication, le badge reste « Compatibilité à confirmer » tant que le lien n’est pas validé.
            </p>
          )}
        </aside>
      </div>

      <Fenetre
        ouvert={alerteCompatibilite}
        avecFermer={false}
        petitTitre
        ton="danger"
        titre="Compatibilité à confirmer"
        onFermer={revenirAuFormulaire}
      >
        <p className="pf-body">
          Vous pouvez envoyer une annonce sans lien vérifié. Elle ne figurera pas parmi les pièces
          compatibles tant que la référence n’aura pas été validée pour ce véhicule.
        </p>
        <Button
          className="pf-pleine-largeur"
          onClick={() => {
            setAlerteCompatibilite(false);
            setFenetre("verifier");
          }}
        >
          Continuer sans véhicule
        </Button>
        <Button variant="secondary" className="pf-pleine-largeur" onClick={revenirAuFormulaire}>
          Revenir au formulaire
        </Button>
      </Fenetre>

      <Fenetre ouvert={fenetre === "moteur"} avecFermer={false} titre="Où trouver le code moteur ?" onFermer={() => setFenetre(null)}>
        <p className="pf-body">
          Le code moteur figure souvent sur la carte grise. Il est aussi gravé sur le bloc moteur ou indiqué
          sur une plaque sous le capot.
        </p>
        <p className="pf-body pf-muted">
          Exemples pour la démo : 1ZR-FE ou 1ZR-FAE (Toyota Corolla). Vérifiez toujours le code exact du véhicule.
        </p>
        <Button className="pf-pleine-largeur" onClick={() => setFenetre(null)}>J’ai compris</Button>
      </Fenetre>

      <Fenetre ouvert={fenetre === "oe"} avecFermer={false} titre="Où trouver le numéro OE ?" onFermer={() => setFenetre(null)}>
        <p className="pf-body">
          Le numéro OE est le numéro d’origine donné par le constructeur. Il est imprimé sur la pièce
          d’origine ou sur sa boîte, et figure dans le catalogue du constructeur.
        </p>
        <img className="pf-fenetre__photo" src={referenceDos} alt="Dos d’une plaquette de frein avec sa référence imprimée" />
        <p className="pf-caption pf-muted">Exemple illustré · 04465-0D150 (plaquettes avant, Toyota Corolla)</p>
        <p className="pf-body">Si c’est une pièce de rechange, indiquez le numéro d’origine du constructeur.</p>
        <Button className="pf-pleine-largeur" onClick={() => setFenetre(null)}>J’ai compris</Button>
      </Fenetre>

      <Fenetre
        ouvert={fenetre === "prix"}
        avecFermer={false}
        titre="Prix unitaire"
        onFermer={() => setFenetre(null)}
      >
        <p className="pf-caption pf-muted">Choisissez un montant de démonstration.</p>
        <p className="pf-label">{etat}</p>
        <div className="pf-fenetre__montants">
          {MONTANTS[etat].map((m) => (
            <Button
              key={m}
              variant="secondary"
              onClick={() => {
                setValeurs({ ...valeurs, prix: m });
                setSoumise(false);
                setFenetre(null);
              }}
            >
              {m} FCFA
            </Button>
          ))}
        </div>
        <Button variant="secondary" className="pf-pleine-largeur" onClick={() => setFenetre(null)}>
          Annuler
        </Button>
      </Fenetre>

      <Fenetre
        ouvert={fenetre === "verifier"}
        avecFermer={false}
        titre="Vérifier votre nouvelle annonce"
        onFermer={() => setFenetre(null)}
      >
        <p className="pf-fenetre__sous-titre">{nomApercu}</p>
        <p className="pf-fenetre__duo pf-body pf-muted">
          <span>{valeurs.ref.trim() || EXEMPLE.ref}</span>
          <span>{etat}</span>
        </p>
        <p className="pf-paiement__montant">{prixApercu}</p>
        <p className="pf-fenetre__duo pf-body">
          <span>Stock après publication</span>
          <strong className="pf-fenetre__sous-titre">{quantite}</strong>
        </p>
        <div className="pf-encart">
          <p className="pf-encart__note">Conditionnement</p>
          <p className="pf-mode-vente__libelle">{mode}</p>
          <p className="pf-encart__note">{MODES[mode]}</p>
        </div>
        <div className="pf-encart pf-verif-vehicules">
          <p className="pf-encart__note">Véhicules compatibles</p>
          <span className={`pf-etat-compat pf-etat-compat--seul pf-etat-compat--${compatibles.length ? "confirmer" : "non-verifiee"}`}>
            {compatibles.length ? "À confirmer" : "Non vérifiée"}
          </span>
          <p className="pf-body">
            {compatibles.length ? compatibles.map((n) => `${n} · ${codes[n]}`).join(" ; ") : "Aucun véhicule déclaré."}
          </p>
          <p className="pf-encart__note">
            Vérification prévue : le badge est attribué après contrôle par un mécanicien partenaire.
          </p>
        </div>
        <div className="pf-fenetre__decision">
          <Button variant="secondary" onClick={() => setFenetre(null)}>
            Revenir au formulaire
          </Button>
          <Button onClick={soumettre}>Soumettre l’annonce</Button>
        </div>
      </Fenetre>

      <Fenetre
        ouvert={fenetre === "envoyee"}
        avecFermer={false}
        ton="marque"
        titre="Nouvelle annonce envoyée"
        onFermer={() => setFenetre(null)}
      >
        <p className="pf-body">
          Étape prévue : le badge « Compatible vérifiée » sera attribué après contrôle par un mécanicien
          partenaire. Aucun contrôle réel dans cette démo.
        </p>
        <Button className="pf-pleine-largeur" onClick={() => navigate("/espace-vendeur")}>
          Retour à mes annonces
        </Button>
        <Button variant="secondary" className="pf-pleine-largeur" onClick={nouvelleAnnonce}>
          Ajouter une autre annonce
        </Button>
      </Fenetre>
    </main>
  );
}

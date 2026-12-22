import { useEffect, useState } from "react";
import Button from "../components/Button.jsx";
import NavVendeur from "../components/NavVendeur.jsx";
import Fenetre from "../components/Fenetre.jsx";
import { navigate } from "../router.js";
import { useSession } from "../session.js";
import { PIECES } from "../data/catalogue.js";

const EXEMPLE = { nom: "Plaquettes de frein avant", ref: "04465-0D150", prix: "18 500" };
// Montants de démonstration proposés selon l'état de la pièce
const MONTANTS = { Neuve: ["18 500", "20 000"], "D’occasion": ["12 000", "14 000"] };
const VEHICULES = ["Toyota Corolla · 2014–2018", "Toyota Corolla · 2019–2023"];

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
  const [compatibles, setCompatibles] = useState([VEHICULES[0]]);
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
    setCompatibles([VEHICULES[0]]);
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
          Photos, référence, prix et stock : préparez votre nouvelle annonce en quelques étapes.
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
              <span>Référence fabricant</span>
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
            3. Véhicules compatibles
          </h2>
          {VEHICULES.map((v) => (
            <label key={v} className="pf-case">
              <input type="checkbox" checked={compatibles.includes(v)} onChange={() => basculer(v)} />
              <span>{v}</span>
            </label>
          ))}
          <p className="pf-caption pf-muted">
            Vérifiez la référence et les véhicules compatibles avant de soumettre votre annonce.
          </p>

          <div className="pf-rangee-boutons pf-annonce-form__actions">
            <Button as="a" href="#/espace-vendeur" variant="secondary" style={{ width: 300 }}>
              Retour aux annonces
            </Button>
            <Button type="submit" style={{ width: 436 }}>Vérifier l’annonce</Button>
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
              Exemple de saisie pour une nouvelle annonce. La publication sera soumise à validation.
            </p>
          )}
        </aside>
      </div>

      <Fenetre
        ouvert={alerteCompatibilite}
        avecFermer={false}
        petitTitre
        ton="danger"
        titre="Confirmez la compatibilité"
        onFermer={revenirAuFormulaire}
      >
        <p className="pf-body">
          Confirmez les véhicules compatibles avant de soumettre votre nouvelle annonce. Vérifiez
          toujours la référence exacte.
        </p>
        <Button className="pf-pleine-largeur" onClick={revenirAuFormulaire}>
          Revenir au formulaire
        </Button>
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
        <p className="pf-body pf-muted">
          {compatibles.join(" ; ")}. Vérifiez les informations avant d’envoyer votre nouvelle
          annonce à la modération.
        </p>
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
          Votre annonce est en attente de validation. Elle apparaîtra dans vos annonces après
          approbation. Démonstration uniquement.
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

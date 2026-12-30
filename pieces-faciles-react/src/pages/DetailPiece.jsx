import { useState } from "react";
import Button from "../components/Button.jsx";
import { FenetreBoutique, FenetreContact } from "../components/Fenetre.jsx";
import { BoutonPartager } from "../components/Partage.jsx";
import Visionneuse360 from "../components/Visionneuse360.jsx";
import Visionneuse3D from "../components/Visionneuse3D.jsx";

// Pièces qui disposent d'un modèle 3D illustratif (voir three/scenePiece.js)
const AVEC_3D = ["plaquettes", "filtre-huile"];
import { PIECES, VENDEUR } from "../data/catalogue.js";
import { navigate } from "../router.js";
import { majSession } from "../session.js";

export default function DetailPiece({ id }) {
  const piece = PIECES[id] || PIECES.plaquettes;
  const [contact, setContact] = useState(false);
  const [boutique, setBoutique] = useState(false);
  const [vue360, setVue360] = useState(false);
  const [vue3d, setVue3d] = useState(false);
  const en3D = AVEC_3D.includes(piece.id);
  const ouvrirVue = () => (en3D ? setVue3d(true) : setVue360(true));

  return (
    <main className="pf-contenu pf-contenu--detail">
      <Button variant="secondary" style={{ width: 250 }} onClick={() => window.history.back()}>
        Retour
      </Button>

      <p className="pf-fil">
        <a href="#/">Accueil</a> / <a href="#/pieces">Pièces</a> / Détail
      </p>

      <div className="pf-detail">
        <div className="pf-detail__principal">
          <div className="pf-bloc pf-detail__visuels">
            <button
              type="button"
              className="pf-detail__ouvrir-360"
              aria-haspopup="dialog"
              aria-label={en3D ? `Voir ${piece.nom} en 3D` : `Explorer ${piece.nom} à 360°`}
              onClick={ouvrirVue}
            >
              <img src={piece.visuel} alt="" />
            </button>
            <Button className="pf-detail__vues" aria-haspopup="dialog" onClick={ouvrirVue}>
              {en3D ? "Voir en 3D" : "3 vues simulées"}
            </Button>
            <p className="pf-provenance-photo">Photo de démonstration · photo du vendeur non fournie</p>
          </div>

          <div className="pf-bloc">
            <h2 className="pf-carte-piece__nom">Contrôle de la compatibilité</h2>
            <span className="pf-badge-etat pf-badge-etat--attention">Compatibilité à confirmer</span>
            <p className="pf-body pf-detail__declare">
              Véhicule déclaré par le vendeur : {piece.vehicule.replace(/ • /g, " · ")}. Motorisation et numéro OE à
              confirmer.
            </p>
            <p className="pf-body pf-muted pf-detail__declare">Référence de la pièce : {piece.ref}</p>
            <p className="pf-body pf-muted">
              Avant de commander, faites confirmer la référence et la disponibilité par le vendeur. Si la pièce
              reçue ne convient pas, vous pouvez demander un retour depuis vos commandes.
            </p>
            <Button variant="marque" onClick={() => navigate("/enregistrer-vehicule")}>
              Vérifier mon véhicule
            </Button>
            <Button
              variant="marque"
              onClick={() => {
                majSession({ commandeOuverte: "PF-0238" });
                navigate("/historique");
              }}
            >
              Ouvrir mes commandes
            </Button>
          </div>
        </div>

        <aside className="pf-bloc pf-detail__achat">
          <p className="pf-eyebrow">Pièce neuve</p>
          <h1 className="pf-h2">{piece.nom}</h1>
          <p className="pf-h2 pf-prix">{piece.prix}</p>
          <p className="pf-body pf-muted">Frais de livraison à confirmer avec le vendeur.</p>
          {piece.stock && (
            <p className="pf-stock">Stock disponible : {piece.stock} unités</p>
          )}
          <p className="pf-body pf-muted">
            Aucun paiement en ligne dans cette démonstration.
            <br />
            Disponibilité et frais de livraison à confirmer avec le vendeur.
          </p>
          <Button className="pf-pleine-largeur" onClick={() => navigate(`/commander/${piece.id}`)}>
            Faire une demande
          </Button>
          <a className="pf-text-link pf-detail__lien-alerte" href={`#/piece-indisponible/${piece.id}`}>
            Pièce en rupture ? Être prévenu par SMS ou WhatsApp (exemple)
          </a>

          <div className="pf-vendeur">
            <p className="pf-carte-piece__nom">{VENDEUR.nom}</p>
            <p className="pf-body pf-muted">{VENDEUR.lieu}</p>
            <span className="pf-badge pf-badge--brand">Vérifié</span>
          </div>

          <div className="pf-detail__actions-boutique">
            <Button variant="marque" aria-haspopup="dialog" onClick={() => setBoutique(true)}>
              Voir la boutique
            </Button>
            <BoutonPartager onClick={() => setContact(true)} />
          </div>

          <div className="pf-detail__contact">
            <Button
              variant="secondary"
              className="pf-pleine-largeur"
              aria-haspopup="dialog"
              onClick={() => setBoutique(true)}
            >
              Voir le numéro
            </Button>
            <Button
              as="a"
              variant="secondary"
              className="pf-pleine-largeur"
              href={VENDEUR.carte}
              target="_blank"
              rel="noreferrer"
            >
              Voir la localisation
            </Button>
            <p className="pf-caption pf-muted">Pikine, Dakar · Position exacte non fournie</p>
          </div>
        </aside>
      </div>

      <Visionneuse360 ouvert={vue360} piece={piece} onFermer={() => setVue360(false)} />
      {en3D && (
        <Visionneuse3D
          ouvert={vue3d}
          piece={piece}
          onFermer={() => setVue3d(false)}
          onPhotos={() => {
            setVue3d(false);
            setVue360(true);
          }}
        />
      )}

      <FenetreContact
        ouvert={contact}
        compacte={false}
        onFermer={() => setContact(false)}
        partage={[{ titre: piece.nom, chemin: `/piece/${piece.id}` }]}
        action={
          <Button className="pf-pleine-largeur" onClick={() => navigate(`/commander/${piece.id}`)}>
            Préparer une demande
          </Button>
        }
      />
      <FenetreBoutique
        ouvert={boutique}
        onFermer={() => setBoutique(false)}
        onContacter={() => {
          setBoutique(false);
          setContact(true);
        }}
      />
    </main>
  );
}

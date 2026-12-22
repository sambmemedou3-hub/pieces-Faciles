import { useState } from "react";
import Button from "../components/Button.jsx";
import Fenetre from "../components/Fenetre.jsx";
import { navigate } from "../router.js";
import { majSession, useSession } from "../session.js";
import { PIECES, VENDEUR } from "../data/catalogue.js";

const formaterFcfa = (n) => `${n.toLocaleString("fr-FR").replace(/\u202f|\u00a0/g, " ")} FCFA`;

export default function Commander({ id }) {
  const piece = PIECES[id] || PIECES.plaquettes;
  const prixUnitaire = parseInt(piece.prix.replace(/\D/g, ""), 10);
  const { demandes, stocks } = useSession();
  // Stock réel de la boutique (modifié par le vendeur), sinon celui du catalogue
  const stock = stocks?.[piece.id] ?? piece.stock ?? 10;
  const [fenetre, setFenetre] = useState(null); // null | "demo" | "stock"

  const [quantite, setQuantite] = useState(1);
  const [mode, setMode] = useState("livraison");
  const [telephone, setTelephone] = useState("");
  const [adresse, setAdresse] = useState("");
  const [message, setMessage] = useState("");
  const [position, setPosition] = useState("");
  const [envoyee, setEnvoyee] = useState(false);

  const max = Math.max(stock, 1);
  const lieu = adresse.trim() || position || "Pikine";

  // Position : demandée au navigateur, uniquement sur action de l'utilisateur.
  const utiliserPosition = () => {
    if (!navigator.geolocation) return setPosition("Position indisponible");
    setPosition("Recherche de votre position…");
    navigator.geolocation.getCurrentPosition(
      () => setPosition("Position partagée"),
      () => setPosition("Position non autorisée")
    );
  };

  const envoyer = () => {
    // Le stock a pu baisser depuis l'ouverture de la page : rien n'est envoyé
    if (quantite > stock) return setFenetre("stock");
    majSession({
      demandes: [
        ...demandes,
        { piece: piece.id, quantite, mode, lieu, date: new Date().toISOString() },
      ],
      // Nouvelle demande de démonstration : à confirmer par le vendeur, rien de payé.
      // Le moyen de paiement et le statut de la demande précédente ne sont pas repris.
      demande0241: "attente",
      paiement: null,
      moyenPaiement: null,
    });
    setEnvoyee(true);
  };

  return (
    <main className="pf-commande">
      <Button variant="secondary" style={{ width: 230 }} onClick={() => navigate(`/piece/${piece.id}`)}>
        Retour à la pièce
      </Button>
      <h1 className="pf-h2">Votre demande, en toute simplicité</h1>
      <p className="pf-commande__etapes">
        <span aria-current={!envoyee ? "step" : undefined}>1 · Envoyer une demande</span>
        <span aria-hidden="true">/</span>
        <span aria-current={envoyee ? "step" : undefined}>2 · Confirmation du vendeur</span>
      </p>

      <div className="pf-commande__colonnes">
        <form className="pf-commande__formulaire" onSubmit={(e) => e.preventDefault()}>
          <h2 className="pf-carte-piece__nom">Comment souhaitez-vous recevoir la pièce ?</h2>
          <p className="pf-body pf-muted">
            Votre téléphone est prérempli. La référence et la quantité sont déjà reprises.
          </p>

          <label className="pf-champ-boutique">
            <span>Téléphone du compte · modifiable</span>
            <input
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              placeholder="+221 77 ••• •• 00"
              value={telephone}
              onChange={(e) => setTelephone(e.target.value)}
            />
          </label>

          <Button variant="secondary" className="pf-pleine-largeur" onClick={utiliserPosition}>
            Utiliser ma position
          </Button>
          <p className="pf-body pf-muted">
            {position ||
              "Avec votre autorisation uniquement. Vous pouvez aussi saisir votre adresse."}
          </p>

          <label className="pf-champ-boutique">
            <span>Adresse de livraison · saisie manuelle possible</span>
            <input
              type="text"
              autoComplete="street-address"
              placeholder="Pikine · Dakar"
              value={adresse}
              onChange={(e) => setAdresse(e.target.value)}
            />
          </label>

          <div className="pf-commande__mode" role="radiogroup" aria-label="Mode de remise">
            {[
              ["livraison", "Livraison souhaitée"],
              ["retrait", "Retrait en boutique"],
            ].map(([valeur, libelle]) => (
              <Button
                key={valeur}
                role="radio"
                aria-checked={mode === valeur}
                variant={mode === valeur ? "primary" : "secondary"}
                onClick={() => setMode(valeur)}
              >
                {libelle}
              </Button>
            ))}
          </div>
          <p className="pf-commande__choix">
            {mode === "livraison" ? `Livraison souhaitée · ${lieu}` : `Retrait en boutique · ${VENDEUR.nom}`}
          </p>

          <label className="pf-champ-boutique">
            <span>Message pour le vendeur</span>
            <input
              type="text"
              placeholder="Merci de confirmer la référence et la disponibilité."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />
          </label>

          <div className="pf-commande__avertissement">
            <p className="pf-commande__choix">Pas de paiement à cette étape</p>
            <p className="pf-body pf-muted">
              Confirmez d’abord la disponibilité. Livraison, retrait et paiement restent
              accessibles après la réponse du vendeur.
            </p>
          </div>
          <button type="button" className="pf-text-link pf-commande__demo" onClick={() => setFenetre("demo")}>
            Formulaire de démonstration · en savoir plus
          </button>
        </form>

        <aside className="pf-commande__recap" aria-label="Récapitulatif de la demande">
          <p className="pf-carte-piece__nom">Votre pièce</p>
          <p className="pf-carte-piece__nom">{piece.nom}</p>
          <p className="pf-caption pf-muted">Réf. {piece.ref} • {piece.etat}</p>
          <p className="pf-caption pf-muted">{piece.vehicule}</p>
          <p className="pf-commande__prix">{piece.prix}</p>

          <p className="pf-label" id="libelle-quantite">Quantité</p>
          <div className="pf-commande__quantite" role="group" aria-labelledby="libelle-quantite">
            <Button variant="secondary" aria-label="Diminuer la quantité" disabled={quantite <= 1 || envoyee} onClick={() => setQuantite(quantite - 1)}>
              −
            </Button>
            <output aria-live="polite">{quantite}</output>
            <Button variant="secondary" aria-label="Augmenter la quantité" disabled={quantite >= max || envoyee} onClick={() => setQuantite(quantite + 1)}>
              +
            </Button>
          </div>

          <p className="pf-label">Total pièces</p>
          <p className="pf-commande__prix">{formaterFcfa(prixUnitaire * quantite)}</p>
          <p className="pf-caption pf-muted">Livraison : à confirmer avec le vendeur</p>

          {envoyee ? (
            <div className="pf-commande__envoyee" role="status">
              <span className="pf-succes">DEMANDE ENVOYÉE</span>
              <p className="pf-body pf-muted">
                {VENDEUR.nom} va confirmer la disponibilité. Vous serez prévenu par téléphone.
              </p>
              <Button variant="secondary" className="pf-pleine-largeur" onClick={() => navigate("/historique")}>
                Suivre ma demande
              </Button>
            </div>
          ) : (
            <Button className="pf-pleine-largeur pf-commande__envoyer" onClick={envoyer}>
              Envoyer la demande
            </Button>
          )}
          <p className="pf-caption pf-muted">
            Le vendeur recevra votre numéro. Vous ne payez rien à cette étape.
          </p>
        </aside>
      </div>

      <Fenetre ouvert={fenetre === "demo"} titre="Formulaire de démonstration" onFermer={() => setFenetre(null)}>
        <p className="pf-body">
          Les champs proposent des exemples pour ce parcours. Aucun contact privé n’est collecté,
          aucun paiement ni message n’est envoyé.
        </p>
      </Fenetre>

      <Fenetre ouvert={fenetre === "stock"} titre="Cette quantité n’est plus disponible" onFermer={() => setFenetre(null)}>
        <p className="pf-body">
          Le stock a évolué. Revenez aux résultats pour sélectionner une autre pièce ou réduire la
          quantité. Votre demande n’a pas été envoyée.
        </p>
        <Button className="pf-pleine-largeur" onClick={() => navigate("/pieces")}>
          Revenir aux résultats
        </Button>
      </Fenetre>
    </main>
  );
}

import { useEffect, useRef, useState } from "react";
import Button from "./Button.jsx";
import { majSession, useSession } from "../session.js";
import { DEMANDE_DEMO } from "../data/compte.js";
import { PIECES, VENDEUR } from "../data/catalogue.js";
import { LogoPortefeuille, PortefeuilleChoisi } from "./LogoPortefeuille.jsx";

/**
 * Paiement simulé de la commande PF-0241, en une fenêtre à étapes :
 *   recapitulatif → (moyen) → autorisation → confirme | attente | echec
 *   moyen → especes (à régler au vendeur, aucun paiement en ligne)
 *   confirme → facture → confirme
 * Rien n'est débité : chaque résultat est choisi par l'utilisateur.
 */
export default function Paiement({ ouvert, etapeInitiale = "recapitulatif", onFermer }) {
  const dialogue = useRef(null);
  const { moyenPaiement } = useSession();
  const [etape, setEtape] = useState(etapeInitiale);
  const piece = PIECES[DEMANDE_DEMO.pieceId];
  // null : aucun moyen choisi pour cette demande (« À choisir »)
  const moyen = moyenPaiement || null;

  useEffect(() => {
    const d = dialogue.current;
    if (!d) return;
    if (ouvert && !d.open) {
      setEtape(etapeInitiale);
      d.showModal();
    }
    if (!ouvert && d.open) d.close();
  }, [ouvert, etapeInitiale]);

  // Ramène le focus en haut de la fenêtre à chaque changement d'étape
  useEffect(() => {
    if (ouvert) dialogue.current?.querySelector("h2")?.focus();
  }, [etape, ouvert]);

  const simuler = (resultat) => {
    majSession({ paiement: resultat });
    setEtape(resultat === "valide" ? "confirme" : resultat);
  };
  const choisirMoyen = (m) => {
    if (m === "Espèces") {
      majSession({ moyenPaiement: m, paiement: "especes" });
      return setEtape("especes");
    }
    majSession({ moyenPaiement: m, paiement: null });
    setEtape("recapitulatif");
  };
  const autreMoyen = () => {
    majSession({ paiement: null });
    setEtape("moyen");
  };

  const titre = (texte, ton = "") => (
    <h2 id="titre-paiement" tabIndex={-1} className={`pf-paiement__titre${ton ? ` pf-paiement__titre--${ton}` : ""}`}>
      {texte}
    </h2>
  );

  const recap = (supplement) => (
    <div className="pf-paiement__recap">
      <p className="pf-caption pf-muted">Commande n° {DEMANDE_DEMO.commande} · démonstration</p>
      <p className="pf-carte-piece__nom">{piece.nom}</p>
      <p className="pf-body pf-muted">Quantité : {DEMANDE_DEMO.quantite}</p>
      <p className="pf-paiement__montant">{DEMANDE_DEMO.montant}</p>
      <PortefeuilleChoisi moyen={moyen || "À choisir"} className="pf-paiement__moyen" />
      {supplement}
    </div>
  );

  const retourSuivi = (
    <Button variant="secondary" className="pf-pleine-largeur" onClick={onFermer}>
      Retour au suivi
    </Button>
  );

  let contenu;
  switch (etape) {
    case "moyen":
      contenu = (
        <>
          <div className="pf-paiement__groupe">
            {titre("Comment souhaitez-vous payer ?")}
            <p className="pf-body pf-muted">
              Après confirmation du vendeur, vous pouvez payer en ligne ou lui remettre les espèces
              directement.
            </p>
          </div>
          <div className="pf-paiement__actions" role="radiogroup" aria-label="Moyen de paiement">
            {["Wave", "Orange Money"].map((m) => (
              <Button
                key={m}
                role="radio"
                aria-checked={moyen === m}
                variant={moyen === m ? "primary" : "secondary"}
                className="pf-pleine-largeur pf-btn--avec-logo"
                onClick={() => choisirMoyen(m)}
              >
                <span className="pf-btn__logos pf-btn__logos--un" aria-hidden="true">
                  <LogoPortefeuille moyen={m} taille={24} />
                </span>
                Choisir {m}
              </Button>
            ))}
            <Button
              role="radio"
              aria-checked={moyen === "Espèces"}
              variant={moyen === "Espèces" ? "primary" : "secondary"}
              className="pf-pleine-largeur"
              onClick={() => choisirMoyen("Espèces")}
            >
              Espèces
            </Button>
            <Button variant="secondary" className="pf-pleine-largeur" onClick={() => setEtape("recapitulatif")}>
              Fermer
            </Button>
            <p className="pf-caption pf-muted">Aucun PIN ni code OTP n’est demandé ici.</p>
          </div>
        </>
      );
      break;

    case "especes":
      contenu = (
        <>
          {titre("À régler au vendeur")}
          <p className="pf-paiement__montant">{DEMANDE_DEMO.montant}</p>
          <p className="pf-body pf-muted">
            Réglez ce montant en espèces directement au vendeur. Aucun paiement en ligne n’a été effectué.
          </p>
          <Button className="pf-pleine-largeur" onClick={onFermer}>
            Retour au suivi
          </Button>
          <Button variant="secondary" className="pf-pleine-largeur" onClick={autreMoyen}>
            Choisir un autre moyen
          </Button>
        </>
      );
      break;

    case "autorisation":
      contenu = (
        <>
          <div className="pf-paiement__groupe">
            {titre("Valider le paiement")}
            <p className="pf-body pf-muted">
              Dans le service réel, vous serez dirigé vers votre portefeuille pour valider le montant.
            </p>
            {recap()}
            <div className="pf-paiement__securite">
              <p className="pf-carte-piece__nom">Gardez vos codes secrets</p>
              <p className="pf-body pf-muted">
                Ne saisissez jamais votre PIN ou votre code OTP dans Pièces-Faciles.
              </p>
            </div>
            <p className="pf-caption pf-muted">
              Démonstration : choisissez le résultat de l’autorisation ci-dessous.
            </p>
          </div>
          <div className="pf-paiement__actions">
            <Button className="pf-pleine-largeur" onClick={() => simuler("valide")}>
              Simuler : paiement validé
            </Button>
            <Button variant="secondary" className="pf-pleine-largeur" onClick={() => simuler("attente")}>
              Simuler : en attente
            </Button>
            <Button variant="secondary" className="pf-pleine-largeur" onClick={() => simuler("echec")}>
              Simuler : échec
            </Button>
            <Button variant="secondary" className="pf-pleine-largeur" onClick={() => setEtape("recapitulatif")}>
              Annuler et revenir au récapitulatif
            </Button>
          </div>
        </>
      );
      break;

    case "attente":
      contenu = (
        <>
          <div className="pf-paiement__groupe">
            <div className="pf-paiement__statut">
              {titre("Confirmation en attente", "attente")}
              <p className="pf-body pf-muted">Ne relancez pas le paiement avant la réponse de l’opérateur.</p>
            </div>
            {recap()}
            <p className="pf-body pf-muted">
              Vérifiez le statut avant toute nouvelle tentative pour éviter un double paiement.
            </p>
          </div>
          <div className="pf-paiement__actions">
            <Button className="pf-pleine-largeur" onClick={() => simuler("valide")}>
              Vérifier le statut (démo)
            </Button>
            {retourSuivi}
          </div>
        </>
      );
      break;

    case "echec":
      contenu = (
        <>
          <div className="pf-paiement__groupe">
            <div className="pf-paiement__statut">
              {titre("Paiement non confirmé", "echec")}
              <p className="pf-body pf-muted">Le paiement n’a pas été confirmé.</p>
            </div>
            {recap()}
            <p className="pf-body pf-muted">
              Vérifiez le solde et la connexion. En cas de débit constaté, contactez l’assistance avant
              de réessayer.
            </p>
          </div>
          <div className="pf-paiement__actions">
            <Button className="pf-pleine-largeur" onClick={() => setEtape("autorisation")}>
              Réessayer le paiement
            </Button>
            <Button variant="secondary" className="pf-pleine-largeur" onClick={() => setEtape("moyen")}>
              Changer le moyen de paiement
            </Button>
            {retourSuivi}
          </div>
        </>
      );
      break;

    case "confirme":
      contenu = (
        <>
          <div className="pf-paiement__groupe">
            <div className="pf-paiement__statut">
              {titre("Paiement confirmé", "succes")}
              <p className="pf-body pf-muted">Le vendeur peut maintenant préparer votre commande.</p>
            </div>
            {recap(
              <>
                <p className="pf-label">Votre facture est disponible en ligne.</p>
                <Button variant="secondary" className="pf-pleine-largeur" onClick={() => setEtape("facture")}>
                  Consulter ma facture
                </Button>
              </>
            )}
            <p className="pf-body pf-muted">
              Retrouvez la préparation dans le suivi. Livraison éventuelle à régler séparément.
            </p>
          </div>
          <div className="pf-paiement__actions">
            <Button className="pf-pleine-largeur" onClick={onFermer}>Suivre ma commande</Button>
            <p className="pf-caption pf-muted">Reçu de démonstration · aucun débit réel</p>
          </div>
        </>
      );
      break;

    case "facture":
      contenu = (
        <>
          <div className="pf-paiement__statut">
            <p className="pf-caption pf-muted">FACTURE DE DÉMONSTRATION</p>
            {titre("Facture en ligne", "succes")}
            <p className="pf-body pf-muted">{VENDEUR.nom} · Pikine, Dakar</p>
          </div>
          <div className="pf-paiement__recap">
            <p className="pf-label">Commande n° {DEMANDE_DEMO.commande}</p>
            <p className="pf-carte-piece__nom">{piece.nom}</p>
            <p className="pf-body pf-muted">Quantité : {DEMANDE_DEMO.quantite}</p>
            <p className="pf-label">Total réglé</p>
            <p className="pf-paiement__montant">{DEMANDE_DEMO.montant}</p>
            <p className="pf-label pf-portefeuille-choisi">
              Payé via <PortefeuilleChoisi moyen={moyen} />
            </p>
          </div>
          <p className="pf-caption pf-muted">
            Livraison éventuelle à régler séparément. Aucun débit réel dans cette démonstration.
          </p>
          <Button variant="secondary" className="pf-pleine-largeur" onClick={() => setEtape("confirme")}>
            Retour à la confirmation
          </Button>
        </>
      );
      break;

    default: // récapitulatif
      contenu = (
        <>
          <div className="pf-paiement__groupe">
            {titre("Régler votre commande")}
            <p className="pf-body pf-muted">
              Le vendeur a confirmé la disponibilité. Vérifiez le montant des pièces avant de continuer.
            </p>
            {recap()}
            <div className="pf-paiement__recap">
              <p className="pf-body">{DEMANDE_DEMO.remise}</p>
              <p className="pf-caption pf-muted">
                Livraison non incluse : frais à convenir et à régler séparément au vendeur.
              </p>
            </div>
          </div>
          <div className="pf-paiement__actions">
            <Button
              variant="secondary"
              className="pf-pleine-largeur pf-btn--avec-logo pf-btn--deux-logos"
              onClick={() => setEtape("moyen")}
            >
              <span className="pf-btn__logos pf-btn__logos--deux" aria-hidden="true">
                <LogoPortefeuille moyen="Wave" taille={20} />
                <LogoPortefeuille moyen="Orange Money" taille={20} />
              </span>
              Choisir le moyen de paiement
            </Button>
            <Button
              className="pf-pleine-largeur"
              onClick={() => setEtape(!moyen ? "moyen" : moyen === "Espèces" ? "especes" : "autorisation")}
            >
              Continuer
            </Button>
            {retourSuivi}
            <p className="pf-caption pf-muted">Prototype · aucune transaction réelle</p>
          </div>
        </>
      );
  }

  return (
    <dialog
      ref={dialogue}
      className="pf-paiement"
      aria-labelledby="titre-paiement"
      // L'événement « close » arrive en différé : on l'ignore si la fenêtre a été rouverte entre-temps
      onClose={() => !dialogue.current?.open && onFermer()}
      onClick={(e) => e.target === dialogue.current && onFermer()}
    >
      <div className="pf-paiement__contenu">{contenu}</div>
    </dialog>
  );
}

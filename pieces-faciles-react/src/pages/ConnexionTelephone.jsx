import { useState } from "react";
import Button from "../components/Button.jsx";
import { navigate } from "../router.js";
import { majSession, useSession } from "../session.js";

const NUMERO_DEMO = "+221 77 000 00 00";
const CODE_DEMO = "123456";

/**
 * Connexion par téléphone, en deux étapes :
 *   « numero » → « code » → espace personnel.
 * Les champs restent vides (exemples en placeholder) ; un champ vide reprend l'exemple.
 */
export default function ConnexionTelephone({ etape }) {
  const { telephone } = useSession();
  const [numero, setNumero] = useState("");
  const [code, setCode] = useState("");
  const [erreur, setErreur] = useState("");

  const envoyerCode = (e) => {
    e.preventDefault();
    majSession({ telephone: numero.trim() || NUMERO_DEMO });
    navigate("/connexion/code");
  };

  const valider = (e) => {
    e.preventDefault();
    const saisi = code.trim() || CODE_DEMO;
    if (saisi !== CODE_DEMO) {
      setErreur(`Code incorrect. Le code de démonstration est ${CODE_DEMO}.`);
      return;
    }
    majSession({ connecte: true });
    navigate("/compte");
  };

  const estCode = etape === "code";

  return (
    <main className="pf-connexion">
      <section className="pf-panneau pf-connexion__panneau" aria-labelledby="titre-telephone">
        <div className="pf-panneau__intro">
          <p className="pf-surtitre-compte">CONNEXION PAR TÉLÉPHONE</p>
          <h1 id="titre-telephone" className="pf-connexion__titre">
            {estCode ? "Code de vérification" : "Votre numéro"}
          </h1>
          <p className="pf-connexion__texte">
            {estCode
              ? `Saisissez le code reçu au ${telephone || NUMERO_DEMO} pour confirmer votre numéro.`
              : "Saisissez votre numéro, ou laissez l’exemple pour tester la connexion par SMS."}
          </p>
        </div>

        {estCode ? (
          <form className="pf-connexion__actions" onSubmit={valider} noValidate>
            <label className="pf-champ-boutique">
              <span>Code SMS à 6 chiffres</span>
              <input
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                placeholder={CODE_DEMO}
                value={code}
                aria-invalid={!!erreur}
                aria-describedby={erreur ? "erreur-code" : undefined}
                onChange={(e) => {
                  setCode(e.target.value.replace(/\D/g, ""));
                  setErreur("");
                }}
              />
            </label>
            {erreur && (
              <p id="erreur-code" className="pf-connexion__erreur" role="alert">
                {erreur}
              </p>
            )}
            <Button type="submit" className="pf-pleine-largeur">Valider et me connecter</Button>
            <Button as="a" href="#/connexion/telephone" variant="secondary" className="pf-pleine-largeur pf-btn--neutre">
              Modifier le numéro
            </Button>
          </form>
        ) : (
          <form className="pf-connexion__actions" onSubmit={envoyerCode} noValidate>
            <label className="pf-champ-boutique">
              <span>Numéro de téléphone</span>
              <input
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                placeholder={NUMERO_DEMO}
                value={numero}
                onChange={(e) => setNumero(e.target.value)}
              />
            </label>
            <Button type="submit" className="pf-pleine-largeur">Recevoir le code SMS</Button>
            <Button as="a" href="#/connexion" variant="secondary" className="pf-pleine-largeur pf-btn--neutre">
              Autre méthode
            </Button>
          </form>
        )}

        <p className="pf-note-demo">
          {estCode
            ? `Code de démo : ${CODE_DEMO}. Aucun SMS réel n’est envoyé.`
            : "Aucun SMS réel n’est envoyé dans cette démo."}
        </p>
      </section>
    </main>
  );
}

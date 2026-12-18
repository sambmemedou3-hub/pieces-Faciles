import { useRef, useState } from "react";
import Button from "../components/Button.jsx";
import Fenetre from "../components/Fenetre.jsx";
import { navigate } from "../router.js";
import { majSession } from "../session.js";
import ecouter from "../assets/ecouter.svg";
import microphone from "../assets/microphone.svg";

// Fenêtres d'information de démonstration (textes de la maquette)
const INFOS = {
  ecran: {
    titre: "Lecture de l’écran · Démo",
    texte: "Aucun son n’est joué ici. Texte de l’écran : « Lan ngay wut ? » — « Quelle pièce cherchez-vous ? »",
  },
  reponse: {
    titre: "Écoute de la réponse · Démo",
    texte: "Aucun son n’est joué ici. Réponse affichée : « Salaam aleekum ! Lan ngay wut ? »",
  },
  envoi: {
    titre: "Exemple de réponse",
    texte: "Pour des plaquettes de Corolla, ouvrez la catégorie Freinage, puis confirmez la référence avec le vendeur. Aucun message n’a été envoyé.",
  },
  original: { titre: "Original français", texte: "Bonjour ! Que cherchez-vous ?" },
  voix: {
    titre: "Transcription · Démo",
    texte: "Le micro n’est pas activé. Exemple de transcription : « Je cherche des plaquettes de frein pour une Toyota Corolla. »",
  },
};

export default function AideWolof() {
  const [info, setInfo] = useState(null);
  const [mode, setMode] = useState("ecrire");
  const [question, setQuestion] = useState("");
  const saisie = useRef(null);
  const voix = useRef(null);

  const allerEcrire = () => {
    setMode("ecrire");
    saisie.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    saisie.current?.focus({ preventScroll: true });
  };
  const allerParler = () => {
    setMode("parler");
    voix.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  };
  const revenirEnFrancais = () => {
    majSession({ langue: "Français" });
    if (window.history.length > 1) window.history.back();
    else navigate("/");
  };

  const contenu = INFOS[info];

  return (
    <main className="pf-wolof">
      <div className="pf-wolof__titre">
        <h1 className="pf-paiement__titre pf-fenetre__titre">Cherchez une pièce en wolof</h1>
        <p className="pf-body pf-muted">Ndimbal ci Wolof · Écrivez, parlez ou écoutez en wolof.</p>
      </div>

      <section className="pf-wolof__langue" aria-label="Langue">
        <div className="pf-wolof__langue-ligne">
          <h2 className="pf-fenetre__sous-titre" id="pf-langue">Langue de l’interface et des réponses</h2>
          <div className="pf-wolof__duo" role="group" aria-labelledby="pf-langue">
            <Button aria-pressed="true">Wolof</Button>
            <Button variant="secondary" aria-pressed="false" onClick={revenirEnFrancais}>Français</Button>
          </div>
        </div>
        <p className="pf-caption pf-muted">La langue choisie s’applique aux menus et aux réponses.</p>
        <div className="pf-wolof__ecoute">
          <img src={ecouter} alt="" width="24" height="24" />
          <Button variant="secondary" className="pf-pleine-largeur" onClick={() => setInfo("ecran")}>
            Déglu · Écouter cet écran
          </Button>
        </div>
      </section>

      <div className="pf-wolof__colonnes">
        <section className="pf-carte-vendeur pf-wolof__conversation" aria-labelledby="pf-question">
          <h2 id="pf-question" className="pf-paiement__titre pf-fenetre__titre">Lan ngay wut ?</h2>
          <p className="pf-body pf-muted">Quelle pièce cherchez-vous ?</p>
          <div className="pf-wolof__duo" role="group" aria-label="Écrire ou parler">
            <Button variant={mode === "ecrire" ? "primary" : "secondary"} aria-pressed={mode === "ecrire"} onClick={allerEcrire}>
              Bind · Écrire
            </Button>
            <Button variant={mode === "parler" ? "primary" : "secondary"} aria-pressed={mode === "parler"} onClick={allerParler}>
              Wax · Parler
            </Button>
          </div>

          <div className="pf-wolof__reponse">
            <p className="pf-caption pf-wolof__marque">Réponse en wolof</p>
            <p className="pf-fenetre__sous-titre">
              Salaam aleekum !
              <br />
              Lan ngay wut ?
            </p>
            <p className="pf-body pf-muted">Bonjour ! Que cherchez-vous ?</p>
            <Button variant="secondary" className="pf-pleine-largeur" onClick={() => setInfo("reponse")}>
              Déglu · Écouter la réponse
            </Button>
          </div>

          <form
            className="pf-wolof__saisie"
            onSubmit={(e) => {
              e.preventDefault();
              setInfo("envoi");
            }}
          >
            <label className="pf-champ-boutique">
              <span>Bind · Écrire</span>
              <input
                ref={saisie}
                type="text"
                placeholder="Sa laaj… / Votre question…"
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
              />
            </label>
            <Button type="submit" className="pf-pleine-largeur">Yónnee · Envoyer</Button>
          </form>
          <Button variant="secondary" className="pf-pleine-largeur" onClick={() => setInfo("original")}>
            Voir l’original français
          </Button>
        </section>

        <div className="pf-wolof__cote">
          <section ref={voix} className="pf-wolof__voix" aria-labelledby="pf-voix">
            <div className="pf-wolof__micro">
              <img src={microphone} alt="" width="32" height="32" />
              <div>
                <h2 id="pf-voix" className="pf-fenetre__sous-titre pf-wolof__marque">Wax ci Wolof</h2>
                <p className="pf-caption pf-muted">Parler en wolof</p>
              </div>
            </div>
            <p className="pf-body">
              Appuyez pour parler. Réécoutez votre message et corrigez sa transcription avant de l’envoyer.
            </p>
            <Button className="pf-pleine-largeur" onClick={() => setInfo("voix")}>Wax · Parler</Button>
            <p className="pf-caption pf-muted">Le micro reste désactivé avant votre accord.</p>
            <Button variant="secondary" className="pf-pleine-largeur" onClick={allerEcrire}>
              Bind · Continuer par écrit
            </Button>
          </section>

          <section className="pf-carte-vendeur pf-wolof__aide" aria-labelledby="pf-parcours">
            <h2 id="pf-parcours" className="pf-fenetre__sous-titre">De la recherche au vendeur</h2>
            <ul>
              <li>Comprendre les menus et les annonces</li>
              <li>Décrire une pièce en wolof</li>
              <li>Préparer un message au vendeur</li>
              <li>Écouter une réponse au lieu de la lire</li>
            </ul>
          </section>
        </div>
      </div>

      <section className="pf-wolof__confidentialite" aria-labelledby="pf-verifier">
        <h2 id="pf-verifier" className="pf-label">Vérifiez la traduction avant d’acheter</h2>
        <p className="pf-caption pf-muted">
          Les noms de pièces et les traductions peuvent être imprécis. Confirmez la référence, la
          compatibilité et le prix avec le vendeur.
        </p>
        <p className="pf-caption pf-muted">Si la voix n’est pas disponible, l’écrit reste accessible.</p>
        <p className="pf-caption pf-muted">Vous gardez le contrôle : relisez le texte avant l’envoi.</p>
      </section>

      <Fenetre ouvert={!!contenu} compacte ton="marque" titre={contenu?.titre || "Information"} onFermer={() => setInfo(null)}>
        <p className="pf-body pf-muted">{contenu?.texte}</p>
      </Fenetre>
    </main>
  );
}

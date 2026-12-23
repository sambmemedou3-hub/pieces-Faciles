import { useEffect, useRef, useState } from "react";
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
    texte: "Aucun son n’est joué dans cette démonstration. Le texte de l’écran reste affiché en wolof.",
  },
  reponse: {
    titre: "Écoute de la réponse · Démo",
    texte: "Aucun son n’est joué dans cette démonstration. La réponse reste affichée en wolof.",
  },
  envoi: {
    titre: "Exemple de réponse",
    texte: "Pour des plaquettes de Corolla, ouvrez la catégorie Freinage, puis confirmez la référence avec le vendeur. Aucun message n’a été envoyé.",
  },
  voix: {
    titre: "Transcription · Démo",
    texte: "Le micro n’est pas activé. Exemple de transcription : « Je cherche des plaquettes de frein pour une Toyota Corolla. »",
  },
};

// Vrai sur mobile (≤ 640 px) : certains textes de la maquette diffèrent entre web et mobile
function useMobile() {
  const requete = "(max-width: 640px)";
  const [mobile, setMobile] = useState(() => window.matchMedia(requete).matches);
  useEffect(() => {
    const mq = window.matchMedia(requete);
    const maj = () => setMobile(mq.matches);
    mq.addEventListener("change", maj);
    return () => mq.removeEventListener("change", maj);
  }, []);
  return mobile;
}

export default function AideWolof() {
  const mobile = useMobile();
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
  const retour = () => {
    if (window.history.length > 1) window.history.back();
    else navigate("/");
  };
  const revenirEnFrancais = () => {
    majSession({ langue: "Français" });
    if (window.history.length > 1) window.history.back();
    else navigate("/");
  };

  const contenu = INFOS[info];

  return (
    <main className="pf-wolof" lang="wo">
      <div className="pf-wolof__barre">
        <Button variant="secondary" className="pf-wolof__retour" onClick={retour}>Dellusi</Button>
        <h1 className="pf-carte-piece__nom">Ndimbal ci wolof</h1>
      </div>
      <div className="pf-wolof__titre">
        <h1 className="pf-paiement__titre pf-fenetre__titre">Wut sa pjes ci wolof</h1>
        <p className="pf-body pf-muted">Bindal, waxal walla déglul ci wolof.</p>
      </div>

      <section className="pf-wolof__langue" aria-label="Langue">
        <div className="pf-wolof__langue-ligne">
          <h2 className="pf-fenetre__sous-titre" id="pf-langue">Làkk wi</h2>
          <div className="pf-wolof__duo" role="group" aria-labelledby="pf-langue">
            <Button aria-pressed="true">Wolof</Button>
            <Button variant="secondary" aria-pressed="false" lang="fr" onClick={revenirEnFrancais}>Farañse</Button>
          </div>
        </div>
        <p className="pf-caption pf-muted">Ndimbal li ci wolof la.</p>
        <div className="pf-wolof__ecoute">
          <img src={ecouter} alt="" width="24" height="24" />
          <Button variant="secondary" className="pf-pleine-largeur" onClick={() => setInfo("ecran")}>
            Déglul xët wi
          </Button>
        </div>
      </section>

      <div className="pf-wolof__colonnes">
        <section className="pf-carte-vendeur pf-wolof__conversation" aria-labelledby="pf-question">
          <h2 id="pf-question" className="pf-paiement__titre pf-fenetre__titre">
            {mobile ? "Lan ngay wut ci sa oto ?" : "Lan ngay wut ?"}
          </h2>
          <div className="pf-wolof__duo" role="group" aria-label="Bindal walla waxal">
            <Button variant={mode === "ecrire" ? "primary" : "secondary"} aria-pressed={mode === "ecrire"} onClick={allerEcrire}>
              Bindal
            </Button>
            <Button variant={mode === "parler" ? "primary" : "secondary"} aria-pressed={mode === "parler"} onClick={allerParler}>
              Waxal
            </Button>
          </div>

          <div className="pf-wolof__reponse">
            <p className="pf-caption pf-wolof__marque">Tontu ci wolof</p>
            <p className="pf-fenetre__sous-titre">
              {mobile ? "Salaamaalekum !" : "Salaam aleekum !"}
              <br />
              {mobile ? "Bindal sa laaj." : "Lan ngay wut ?"}
            </p>
            <Button variant="secondary" className="pf-pleine-largeur" onClick={() => setInfo("reponse")}>
              Déglul tontu bi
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
              <span>Bindal sa laaj</span>
              <input
                ref={saisie}
                type="text"
                placeholder={mobile ? "Misaal: pjesu Toyota Corolla" : "Sa laaj…"}
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
              />
            </label>
            <Button type="submit" className="pf-pleine-largeur">Yónnee</Button>
          </form>
        </section>

        <div className="pf-wolof__cote">
          <section ref={voix} className="pf-wolof__voix" aria-labelledby="pf-voix">
            <div className="pf-wolof__micro">
              <img src={microphone} alt="" width="32" height="32" />
              <h2 id="pf-voix" className="pf-fenetre__sous-titre pf-wolof__marque">
                {mobile ? "Waxal ci wolof" : "Wax ci Wolof"}
              </h2>
            </div>
            <p className="pf-body">
              {mobile
                ? "Ci sumb bu mat bi, jàngaatal te jubbanti li ñu bind bala ngay yónnee sa bataaxal."
                : "Bësal ngir wax. Déglul sa waxaat te jubbanti li ñu bind bala ngay yónnee."}
            </p>
            <Button className="pf-pleine-largeur" onClick={() => setInfo("voix")}>Waxal</Button>
            <p className="pf-caption pf-muted">
              {mobile ? "Mikro bi du dox ci misaal bii." : "Mikro bi du tàkk boo nanguwul."}
            </p>
            <Button variant="secondary" className="pf-pleine-largeur" onClick={allerEcrire}>
              Dellul ci mbind mi
            </Button>
          </section>

          <section className="pf-carte-vendeur pf-wolof__aide" aria-labelledby="pf-parcours">
            <h2 id="pf-parcours" className="pf-fenetre__sous-titre">Wut benn pjes, wax ak jaaykat bi</h2>
            <ul>
              <li>Xam ni menï yi ak yégle yi di doxe</li>
              <li>Leeral pjes bi ci wolof</li>
              <li>Waajal bataaxal bu jëm ci jaaykat bi</li>
              <li>Déglu tontu bi ci lu dul jàng ko</li>
            </ul>
          </section>
        </div>
      </div>

      <section className="pf-wolof__confidentialite" aria-labelledby="pf-verifier">
        <h2 id="pf-verifier" className="pf-label">Seetal bala ngay jënd</h2>
        <p className="pf-caption pf-muted">
          Tekki bi mën na am njuumte. Seetal nimero, méngoo ak njëg wi ak jaaykat bi.
        </p>
        <p className="pf-caption pf-muted">Bu baat bi doxul, bindal sa laaj.</p>
        <p className="pf-caption pf-muted">Jàngaatal sa bataaxal bala ngay yónnee.</p>
      </section>

      <Fenetre ouvert={!!contenu} compacte ton="marque" titre={contenu?.titre || "Information"} onFermer={() => setInfo(null)}>
        <p className="pf-body pf-muted">{contenu?.texte}</p>
      </Fenetre>
    </main>
  );
}

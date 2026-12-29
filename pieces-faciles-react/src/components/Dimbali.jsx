import { useEffect, useRef, useState } from "react";
import { useSession } from "../session.js";
import iconeBlanche from "../assets/dimbali-blanc.svg";
import iconeMarque from "../assets/dimbali-marque.svg";
import pointe from "../assets/dimbali-pointe.svg";

/**
 * Dimbali · Assistant IA (maquettes « Dimbali · Assistant IA », web et mobile).
 * Bouton flottant, invitation sur l'accueil, panneau Français / Wolof et relais humain.
 * Démonstration : réponses écrites à l'avance, aucun message réel n'est envoyé.
 */

const TEXTES = {
  Français: {
    sousTitre: "Assistant automatique Pièces Faciles",
    fermer: "Fermer",
    suggestions: "Suggestions",
    trouver: "Trouver ma pièce",
    expliquer: "Expliquer un mot",
    reference: "Je ne connais pas ma référence",
    question: "Écrire votre question…",
    micro: "Micro",
    microAide: "Appuyez pour parler. Votre voix n'est pas enregistrée.",
    choix: {
      titre: "Choisissez un véhicule de démonstration",
      texte: "Touchez un véhicule pour le confirmer et reprendre votre demande.",
      vehicules: ["Utiliser la Toyota Corolla 2016", "Utiliser le Jeep Wrangler"],
      annuler: "Annuler",
    },
    confirme: {
      etiquette: "Véhicule sélectionné",
      texte: "Votre demande est toujours ouverte. Compatibilité à confirmer.",
      changer: "Changer de véhicule",
    },
    microActif: "Micro de démonstration : écrivez votre question dans le champ.",
    humain: "Parler à un humain",
    limites: "Je ne fais ni diagnostic, ni commande, ni paiement.",
    ecouter: "Écouter la réponse",
    lecture: "Lecture par la voix de votre appareil.",
    lectureIndispo: "Audio non disponible dans cet aperçu.",
    contexteTitre: "Compatibilité à confirmer",
    contexte: ["Référence de la pièce : 04465-0D150", "Véhicule : non indiqué sur la fiche."],
    reponses: {
      intro: { texte: "Bonjour, je suis Dimbali, une IA. Je peux vous aider à trouver une pièce ou à comprendre sa compatibilité." },
      confirm: {
        titre: "? Compatibilité à confirmer",
        texte: "Je n’ai pas de lien vérifié entre cette référence et votre véhicule. Indiquez la marque, le modèle, l’année et la motorisation.",
      },
      unknown: {
        titre: "→ Je ne sais pas encore",
        texte: "Sans référence, choisissez votre véhicule pour affiner la recherche. Vous reprendrez ensuite votre demande ici.",
        action: "Choisir mon véhicule",
      },
      glossary: {
        titre: "i Les mots de la recherche",
        texte: "OE : numéro du constructeur. VIN : numéro de châssis. Motorisation : type de moteur. Cylindrée : taille du moteur, en cm³ ou en litres.",
        action: "Voir un exemple compatible",
      },
      valid: {
        titre: "✓ Compatible avec votre Fara S1 2020 · 1.6",
        texte: "Exemple fictif : le catalogue de démonstration associe la référence DEMO-160 à ce véhicule.",
      },
    },
  },
  Wolof: {
    sousTitre: "Ndimbal otomatik bu Pièces Faciles",
    note: "Wolof · à valider par un locuteur natif",
    fermer: "Tëj",
    suggestions: "Ay misaal",
    trouver: "Wut sama pjes",
    expliquer: "Leeralal ma baat bi",
    reference: "Xawma sama referaas",
    question: "Bindal sa laaj…",
    micro: "Waxal",
    microAide: "Bësal ngir wax. Duñu denc sa baat.",
    choix: {
      titre: "Tànnal benn oto ci misaal bii",
      texte: "Bësal ci oto bi nga tànn, te dellu ci sa laaj.",
      vehicules: ["Tànn Toyota Corolla 2016", "Tànn Jeep Wrangler"],
      annuler: "Neenal",
    },
    confirme: {
      etiquette: "Oto bi nga tànn",
      texte: "Sa laaj ubbeeku na ba tey. War nañu wóor ne pjes bi dëppoo na.",
      changer: "Soppi oto bi",
    },
    microActif: "Micro bu misaal la : bindal sa laaj ci biir.",
    humain: "Wax ak nit",
    limites: "Du ma saytu sa oto, du ma jënd walla fey ci sa tur.",
    ecouter: "Déglul tontu bi",
    lecture: "Baatu sa téléphone moo koy jàng.",
    lectureIndispo: "Amul audio ci misaal bii.",
    contexteTitre: "War nañu wóor ne dëppoo na",
    contexte: ["Referaas : 04465-0D150", "Oto bi : kenn waxu ko ci fiche bi."],
    reponses: {
      intro: { texte: "Salaamaalekum ! Dimbali laa tudd. Man naa la dimbali nga gis pjes bi ngay wut." },
      confirm: {
        titre: "? War nañu wóor ne dëppoo na",
        texte: "Amuma firnde ne referaas bii dëppoo na ak sa oto. Waxal mark, model, at ak moteer bi.",
      },
      unknown: {
        titre: "→ Xawma ko léegi",
        texte: "Soo xamul referaas bi, tànnal sa oto ngir wut pjes bi. Su ko defee, dinga dellusi ci sa laaj fii.",
        action: "Tànnal sa oto",
      },
      glossary: {
        titre: "i Baat yi ci wut gi",
        texte: "OE : nimero bu tabaxkat bi. VIN : nimero saasi bi. Motorisation : xeetu moteer bi. Cylindrée : tolluwaayu moteer bi.",
        action: "Gis misaal bu dëppoo",
      },
      valid: {
        titre: "✓ Dëppoo na ak Fara S1 2020 · 1.6",
        texte: "Misaal rekk : referaas DEMO-160 dëppoo na ak oto bii ci katalog bu misaal bi.",
      },
    },
  },
};

/** Ouvre le panneau depuis n'importe quelle page (ex. raccourci « Dimbali » de l'accueil). */
export function ouvrirDimbali() {
  window.dispatchEvent(new Event("pf-dimbali"));
}

/** Pages où les maquettes placent le bouton flottant. */
const PAGES = ["", "pieces", "piece", "vehicule", "enregistrer-vehicule", "vehicule-enregistre"];
const CLE_INVITATION = "pf-dimbali-invitation-fermee";
const VEHICULES_DEMO = ["Toyota Corolla 2016", "Jeep Wrangler"];

/** Voix de l'appareil pour la langue du panneau (wolof : « wo », sinon aucune). */
function voixPour(langue) {
  const voix = window.speechSynthesis?.getVoices?.() || [];
  const code = langue === "Wolof" ? "wo" : "fr";
  return voix.find((v) => v.lang?.toLowerCase().replace("_", "-").startsWith(code)) || null;
}

/** Réponse écrite à l'avance selon les mots de la question (démonstration). */
function reponsePour(question) {
  const q = question.toLowerCase();
  if (/\b(oe|vin|mot|motorisation|cylindr|baat)\b/.test(q)) return "glossary";
  if (/(connais pas|sais pas|sans r[ée]f|xawma)/.test(q)) return "unknown";
  return "confirm";
}

export default function Dimbali({ racine, param }) {
  const [ouvert, setOuvert] = useState(false);
  const [vue, setVue] = useState("assistant"); // assistant | humain
  // Le panneau s’ouvre dans la langue choisie pour le site (Mon compte ou barre de langue)
  const { langue: langueSite } = useSession();
  const [langue, setLangue] = useState(langueSite === "Wolof" ? "Wolof" : "Français");
  useEffect(() => setLangue(langueSite === "Wolof" ? "Wolof" : "Français"), [langueSite]);
  const [reponse, setReponse] = useState("intro");
  const [question, setQuestion] = useState("");
  const [lecture, setLecture] = useState(null); // null | ok | indispo
  const [micro, setMicro] = useState(false);
  const [relais, setRelais] = useState(false);
  const [vehiculeDemo, setVehiculeDemo] = useState(null); // null | "choix" | nom du véhicule
  const [invitation, setInvitation] = useState(() => {
    try {
      return sessionStorage.getItem(CLE_INVITATION) !== "1";
    } catch {
      return true;
    }
  });
  const panneau = useRef(null);
  const bouton = useRef(null);

  const visible = PAGES.includes(racine || "");
  const t = TEXTES[langue];
  const r = t.reponses[reponse];
  const contexte = racine === "piece" && param === "plaquettes";

  const fermerInvitation = () => {
    setInvitation(false);
    try {
      sessionStorage.setItem(CLE_INVITATION, "1");
    } catch {
      // stockage indisponible : l'invitation reviendra au prochain chargement
    }
  };

  const ouvrir = () => {
    fermerInvitation();
    setOuvert(true);
    setVue("assistant");
  };

  const fermer = () => {
    setOuvert(false);
    if (typeof window !== "undefined" && window.speechSynthesis) window.speechSynthesis.cancel();
    bouton.current?.focus();
  };

  useEffect(() => {
    const surOuverture = () => ouvrir();
    window.addEventListener("pf-dimbali", surOuverture);
    return () => window.removeEventListener("pf-dimbali", surOuverture);
  }, []);

  // Changement de page : on referme le panneau
  useEffect(() => {
    setOuvert(false);
  }, [racine, param]);

  useEffect(() => {
    if (!ouvert) return;
    panneau.current?.querySelector("button, input")?.focus();
    const surTouche = (e) => e.key === "Escape" && fermer();
    document.addEventListener("keydown", surTouche);
    return () => document.removeEventListener("keydown", surTouche);
  }, [ouvert, vue]);

  const repondre = (cle) => {
    setReponse(cle);
    setVehiculeDemo(null);
    setLecture(null);
    setMicro(false);
  };

  const ecouter = () => {
    const synthese = typeof window !== "undefined" && window.speechSynthesis;
    // Pas de voix pour la langue choisie (souvent le cas du wolof) : message de la maquette,
    // plutôt qu'une lecture du wolof avec une voix française.
    const voix = synthese && typeof SpeechSynthesisUtterance !== "undefined" ? voixPour(langue) : null;
    if (!voix) {
      setLecture("indispo");
      return;
    }
    const morceaux = [r.titre?.replace(/^[?→i✓]\s*/, "")];
    if (reponse === "unknown" && vehiculeDemo === "choix") morceaux.push(t.choix.titre, t.choix.texte);
    else if (reponse === "unknown" && vehiculeDemo) morceaux.push(t.confirme.etiquette, vehiculeDemo, t.confirme.texte);
    else morceaux.push(r.texte);
    synthese.cancel();
    const u = new SpeechSynthesisUtterance(morceaux.filter(Boolean).join(". "));
    u.voice = voix;
    u.lang = voix.lang;
    synthese.speak(u);
    setLecture("ok");
  };

  const envoyerQuestion = (e) => {
    e.preventDefault();
    if (!question.trim()) return;
    repondre(reponsePour(question));
    setQuestion("");
  };

  if (!visible) return null;

  return (
    <div className="pf-dimbali">
      {ouvert && (
        <div
          ref={panneau}
          className="pf-dimbali__panneau"
          role="dialog"
          aria-modal="false"
          aria-labelledby="pf-dimbali-titre"
          lang={langue === "Wolof" && vue === "assistant" ? "wo" : "fr"}
        >
          {vue === "assistant" ? (
            <>
              <div className="pf-dimbali__entete">
                <div className="pf-dimbali__identite">
                  <p className="pf-dimbali__nom" id="pf-dimbali-titre">Dimbali</p>
                  <p className="pf-dimbali__petit">{t.sousTitre}</p>
                </div>
                <button type="button" className="pf-dimbali__btn pf-dimbali__btn--fermer" onClick={fermer}>
                  {t.fermer}
                </button>
              </div>

              <div className="pf-dimbali__duo" role="group" aria-label="Langue du panneau">
                {["Français", "Wolof"].map((l) => (
                  <button
                    key={l}
                    type="button"
                    className={`pf-dimbali__btn${langue === l ? " pf-dimbali__btn--plein" : ""}`}
                    aria-pressed={langue === l}
                    onClick={() => {
                      setLangue(l);
                      setLecture(null);
                    }}
                  >
                    {l}
                  </button>
                ))}
              </div>

              {t.note && <p className="pf-dimbali__petit">{t.note}</p>}

              {contexte && (
                <div className="pf-dimbali__contexte">
                  <p className="pf-dimbali__contexte-titre">{t.contexteTitre}</p>
                  <p>
                    {t.contexte[0]}
                    <br />
                    {t.contexte[1]}
                  </p>
                </div>
              )}

              <div className="pf-dimbali__reponse" aria-live="polite">
                {r.titre && <p className="pf-dimbali__reponse-titre">{r.titre}</p>}
                {reponse === "unknown" && vehiculeDemo === "choix" ? (
                  <div className="pf-dimbali__choix">
                    <p className="pf-dimbali__reponse-titre">{t.choix.titre}</p>
                    <p className="pf-dimbali__reponse-texte">{t.choix.texte}</p>
                    {t.choix.vehicules.map((libelle, i) => (
                      <button key={libelle} type="button" className="pf-dimbali__btn" onClick={() => { setVehiculeDemo(VEHICULES_DEMO[i]); setLecture(null); }}>
                        {libelle}
                      </button>
                    ))}
                    <button type="button" className="pf-dimbali__btn pf-dimbali__btn--sans-contour" onClick={() => setVehiculeDemo(null)}>
                      {t.choix.annuler}
                    </button>
                  </div>
                ) : reponse === "unknown" && vehiculeDemo ? (
                  <div className="pf-dimbali__confirme">
                    <p className="pf-dimbali__confirme-etiquette">{t.confirme.etiquette}</p>
                    <p className="pf-dimbali__confirme-nom">{vehiculeDemo}</p>
                    <p className="pf-dimbali__confirme-texte">{t.confirme.texte}</p>
                    <button type="button" className="pf-dimbali__btn pf-dimbali__btn--neutre" onClick={() => setVehiculeDemo("choix")}>
                      {t.confirme.changer}
                    </button>
                  </div>
                ) : (
                  <p className="pf-dimbali__reponse-texte">{r.texte}</p>
                )}
                {r.action && !(reponse === "unknown" && vehiculeDemo) && (
                  <button
                    type="button"
                    className="pf-dimbali__btn"
                    onClick={() => {
                      if (reponse === "unknown") {
                        setVehiculeDemo("choix");
                        setLecture(null);
                      } else repondre("valid");
                    }}
                  >
                    {r.action}
                  </button>
                )}
                <button type="button" className="pf-dimbali__ecouter" onClick={ecouter}>
                  {t.ecouter}
                </button>
                {lecture && (
                  <p className="pf-dimbali__petit">{lecture === "ok" ? t.lecture : t.lectureIndispo}</p>
                )}
              </div>

              <div className="pf-dimbali__suggestions">
                <p className="pf-dimbali__etiquette">{t.suggestions}</p>
                <div className="pf-dimbali__duo">
                  <button type="button" className="pf-dimbali__btn" onClick={() => repondre("confirm")}>
                    {t.trouver}
                  </button>
                  <button type="button" className="pf-dimbali__btn" onClick={() => repondre("glossary")}>
                    {t.expliquer}
                  </button>
                </div>
                <button type="button" className="pf-dimbali__btn" onClick={() => repondre("unknown")}>
                  {t.reference}
                </button>
              </div>

              <form className="pf-dimbali__saisie" onSubmit={envoyerQuestion}>
                <input
                  type="text"
                  className="pf-dimbali__champ"
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  placeholder={t.question}
                  aria-label={t.question.replace("…", "")}
                />
                <button
                  type="button"
                  className="pf-dimbali__btn pf-dimbali__btn--micro"
                  aria-pressed={micro}
                  onClick={() => setMicro((m) => !m)}
                >
                  {t.micro}
                </button>
              </form>
              <p className="pf-dimbali__petit" aria-live="polite">{micro ? t.microActif : t.microAide}</p>

              <button
                type="button"
                className="pf-dimbali__btn pf-dimbali__btn--neutre"
                onClick={() => {
                  setVue("humain");
                  setRelais(false);
                }}
              >
                {t.humain}
              </button>
              <p className="pf-dimbali__petit">{t.limites}</p>
            </>
          ) : (
            <>
              <div className="pf-dimbali__entete">
                <p className="pf-dimbali__nom" id="pf-dimbali-titre">Parler à un humain</p>
                <button type="button" className="pf-dimbali__btn pf-dimbali__btn--fermer pf-dimbali__btn--titre" onClick={fermer}>
                  Fermer
                </button>
              </div>
              <p className="pf-dimbali__intro">Relisez le résumé avant de choisir un contact.</p>
              <div className="pf-dimbali__resume">
                <p className="pf-dimbali__resume-titre">Résumé de la demande</p>
                <p>
                  Véhicule : {reponse === "unknown" && vehiculeDemo && vehiculeDemo !== "choix" ? vehiculeDemo : "à préciser"}
                  <br />
                  Référence : {contexte ? "04465-0D150" : "non renseignée"}
                  <br />
                  Question : cette pièce convient-elle à mon véhicule ?
                </p>
              </div>
              <button type="button" className="pf-dimbali__btn pf-dimbali__btn--plein pf-dimbali__btn--titre" onClick={() => setRelais(true)}>
                Envoyer au vendeur
              </button>
              <button type="button" className="pf-dimbali__btn pf-dimbali__btn--titre" onClick={() => setRelais(true)}>
                Contacter un mécanicien partenaire
              </button>
              {relais && (
                <p className="pf-dimbali__succes" role="status">
                  ✓ Mise en relation simulée. Aucun message réel envoyé.
                </p>
              )}
              <button type="button" className="pf-dimbali__btn pf-dimbali__btn--titre" onClick={() => setVue("assistant")}>
                Retour à Dimbali
              </button>
            </>
          )}
        </div>
      )}

      {!ouvert && invitation && racine === "" && (
        <div className="pf-dimbali__invitation" role="complementary" aria-label="Dimbali · Assistant IA">
          <div className="pf-dimbali__accueil">
            <span className="pf-dimbali__pastille" aria-hidden="true">
              <img src={iconeMarque} alt="" width="21" height="21" />
            </span>
            <div className="pf-dimbali__bienvenue">
              <p className="pf-dimbali__bienvenue-titre">Dimbali · Assistant IA</p>
              <p>Bonjour ! Besoin d’aide pour trouver votre pièce ?</p>
            </div>
            <button type="button" className="pf-dimbali__croix" aria-label="Fermer l’invitation" onClick={fermerInvitation}>
              ×
            </button>
          </div>
          <button type="button" className="pf-dimbali__btn pf-dimbali__btn--titre" onClick={ouvrir}>
            Poser une question
          </button>
          <img className="pf-dimbali__pointe" src={pointe} alt="" width="9" height="16" />
        </div>
      )}

      <button
        ref={bouton}
        type="button"
        className="pf-dimbali__ouvrir"
        aria-label={ouvert ? "Fermer Dimbali, l’assistant" : "Ouvrir Dimbali, l’assistant"}
        aria-expanded={ouvert}
        onClick={() => (ouvert ? fermer() : ouvrir())}
      >
        <img src={iconeBlanche} alt="" width="29" height="29" />
      </button>
    </div>
  );
}

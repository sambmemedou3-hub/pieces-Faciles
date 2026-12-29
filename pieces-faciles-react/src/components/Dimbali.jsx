import { useEffect, useRef, useState } from "react";
import { useSession } from "../session.js";
import { analyser, libelleSource, masquer, repondre } from "../dimbali/moteur.js";
import { GLOSSAIRE } from "../dimbali/sources.js";
import { consentement, definirConsentement, noter } from "../dimbali/journal.js";
import iconeBlanche from "../assets/dimbali-blanc.svg";
import iconeMarque from "../assets/dimbali-marque.svg";
import pointe from "../assets/dimbali-pointe.svg";

/**
 * Dimbali · Assistant IA (maquettes « Dimbali · Assistant IA », web et mobile).
 * Bouton flottant, invitation sur l'accueil, panneau Français / Wolof et relais humain.
 *
 * Dimbali répond uniquement à partir de ses sources (src/dimbali/sources.js) : table
 * référence ↔ véhicule, glossaire et FAQ. Il cite la source de chaque réponse de compatibilité,
 * dit quand il ne sait pas et propose un humain. Questions sans réponse, transferts et avis
 * sont notés (src/dimbali/journal.js) ; le texte n'est gardé qu'avec consentement, masqué.
 * Démonstration : aucun message réel n'est envoyé.
 */

const TEXTES = {
  Français: {
    sousTitre: "Assistant automatique Pièces Faciles",
    fermer: "Fermer",
    suggestions: "Suggestions",
    trouver: "Trouver ma pièce",
    expliquer: "Expliquer un mot",
    reference: "Je ne connais pas ma référence",
    questionRef: "Je ne connais pas ma référence",
    question: "Écrire votre question…",
    micro: "Micro",
    microAide: "Appuyez pour parler. La voix est reconnue par votre navigateur ; Pièces Faciles ne garde pas l’enregistrement.",
    microActif: "J’écoute… Parlez, puis attendez la réponse. Appuyez sur « Arrêter » pour annuler.",
    microArret: "Arrêter",
    microIndispo: "Votre navigateur ne reconnaît pas la voix. Écrivez votre question dans le champ.",
    microRefus: "Micro refusé. Autorisez-le dans votre navigateur, ou écrivez votre question.",
    microErreur: "Je n’ai pas compris. Réessayez, ou écrivez votre question.",
    choix: {
      titre: "Choisissez un véhicule de démonstration",
      texte: "Touchez un véhicule pour le confirmer et reprendre votre demande.",
      vehicules: ["Utiliser la Toyota Corolla 2016", "Utiliser le Jeep Wrangler"],
      annuler: "Annuler",
    },
    choisirVehicule: "Choisir mon véhicule",
    confirme: {
      etiquette: "Véhicule sélectionné",
      texte: "Votre demande est toujours ouverte. Compatibilité à confirmer.",
      changer: "Changer de véhicule",
    },
    humain: "Parler à un humain",
    limites: "Je ne fais ni diagnostic, ni commande, ni paiement.",
    ecouter: "Écouter la réponse",
    lecture: "Lecture par la voix de votre appareil.",
    lectureIndispo: "Audio non disponible dans cet aperçu.",
    contexteTitre: "Compatibilité à confirmer",
    contexte: ["Référence de la pièce : 04465-0D150", "Véhicule : non indiqué sur la fiche."],
    trouverReponse: {
      type: "precision-vehicule",
      titre: "? Pour quel véhicule ?",
      texte: "Indiquez la pièce et votre véhicule : marque, modèle, année et motorisation. Je vérifie dans la table de compatibilité.",
      action: "vehicule",
      resolu: true,
    },
    glossaireTitre: "i Les mots de la recherche",
    glossaireTexte: "Touchez un mot pour voir sa définition (glossaire Pièces Faciles).",
    exempleVerifie: "Voir un exemple vérifié",
    votreQuestion: "Votre question :",
    aide: "Cette réponse m’a aidé ?",
    oui: "Oui",
    non: "Non",
    pourquoi: "Qu’est-ce qui n’allait pas ?",
    raisons: { compatibilite: "Compatibilité fausse", comprise: "Question mal comprise", autre: "Autre" },
    merci: "Merci, c’est noté.",
    merciNon: "Merci, c’est noté. Un humain peut reprendre votre demande.",
    consentement: "J’accepte que mes questions servent à améliorer Dimbali (numéros et carte grise masqués).",
    vieprivee: "N’écrivez ni votre numéro ni votre carte grise ici.",
    sutura: "Confidentialité",
  },
  Wolof: {
    sousTitre: "Ndimbal otomatik bu Pièces Faciles",
    note: "Wolof · à valider par un locuteur natif",
    fermer: "Tëj",
    suggestions: "Ay misaal",
    trouver: "Wut sama pjes",
    expliquer: "Leeralal ma baat bi",
    reference: "Xawma sama referaas",
    questionRef: "xawma sama referaas",
    question: "Bindal sa laaj…",
    micro: "Waxal",
    microAide: "Bësal ngir wax. Duñu denc sa baat.",
    microActif: "Maa ngi déglu… Waxal, te xaar tontu bi. Bësal « Taxawal » ngir neenal.",
    microArret: "Taxawal",
    microIndispo: "Nosukaay bi xamul baatu wolof ba leegi. Bindal sa laaj ci biir.",
    microRefus: "Micro bi tëju na. Ubbil ko ci sa navigateur, walla bindal sa laaj.",
    microErreur: "Dégguma la. Jéemaatal, walla bindal sa laaj.",
    choix: {
      titre: "Tànnal benn oto ci misaal bii",
      texte: "Bësal ci oto bi nga tànn, te dellu ci sa laaj.",
      vehicules: ["Tànn Toyota Corolla 2016", "Tànn Jeep Wrangler"],
      annuler: "Neenal",
    },
    choisirVehicule: "Tànnal sa oto",
    confirme: {
      etiquette: "Oto bi nga tànn",
      texte: "Sa laaj ubbeeku na ba tey. War nañu wóor ne pjes bi dëppoo na.",
      changer: "Soppi oto bi",
    },
    humain: "Wax ak nit",
    limites: "Du ma saytu sa oto, du ma jënd walla fey ci sa tur.",
    ecouter: "Déglul tontu bi",
    lecture: "Baatu sa téléphone moo koy jàng.",
    lectureIndispo: "Amul audio ci misaal bii.",
    contexteTitre: "War nañu wóor ne dëppoo na",
    contexte: ["Referaas : 04465-0D150", "Oto bi : kenn waxu ko ci fiche bi."],
    trouverReponse: {
      type: "precision-vehicule",
      titre: "? Ban oto ?",
      texte: "Waxal pjes bi ak sa oto : mark, modeel, at ak motëer. Dinaa seetal ci table dëppoo bi.",
      action: "vehicule",
      resolu: true,
    },
    glossaireTitre: "i Baat yi ci wut gi",
    glossaireTexte: "Bësal ci benn baat ngir gis lu muy tekki.",
    exempleVerifie: "Gis misaal bu ñu seetal",
    votreQuestion: "Sa laaj :",
    aide: "Tontu bii dimbali na la ?",
    oui: "Waaw",
    non: "Déedéet",
    pourquoi: "Lan moo baaxul ?",
    raisons: { compatibilite: "Dëppoo bi baaxul", comprise: "Dégguñu sama laaj", autre: "Leneen" },
    merci: "Jërëjëf, bind naa ko.",
    merciNon: "Jërëjëf, bind naa ko. Nit mën na jël sa laaj.",
    consentement: "Nangu naa ñu jëfandikoo samay laaj ngir gëna baaxal Dimbali (nimero ak kart gris dañuy nëbbu).",
    vieprivee: "Bul bind fii sa nimero walla sa kart gris.",
    sutura: "Sutura",
  },
};

/** Ouvre le panneau depuis n'importe quelle page (ex. raccourci « Dimbali » de l'accueil). */
export function ouvrirDimbali() {
  window.dispatchEvent(new Event("pf-dimbali"));
}

/** Pages où les maquettes placent le bouton flottant. */
const PAGES = ["", "pieces", "piece", "vehicule", "enregistrer-vehicule", "vehicule-enregistre"];
const CLE_INVITATION = "pf-dimbali-invitation-fermee";
const VEHICULES_DEMO = [
  { nom: "Toyota Corolla 2016", marque: "Toyota", modele: "Corolla", annee: 2016 },
  { nom: "Jeep Wrangler", marque: "Jeep", modele: "Wrangler", annee: null },
];
const SANS_AVIS = ["accueil", "glossaire-liste", "humain"];

/** Voix de l'appareil pour la langue du panneau (wolof : « wo », sinon aucune). */
function voixPour(langue) {
  const voix = window.speechSynthesis?.getVoices?.() || [];
  const code = langue === "Wolof" ? "wo" : "fr";
  return voix.find((v) => v.lang?.toLowerCase().replace("_", "-").startsWith(code)) || null;
}

const maintenant = () => (typeof performance !== "undefined" ? performance.now() : Date.now());

export default function Dimbali({ racine, param }) {
  const [ouvert, setOuvert] = useState(false);
  const [vue, setVue] = useState("assistant"); // assistant | humain
  // Le panneau s’ouvre dans la langue choisie pour le site (Mon compte ou barre de langue)
  const { langue: langueSite } = useSession();
  const [langue, setLangue] = useState(langueSite === "Wolof" ? "Wolof" : "Français");
  useEffect(() => setLangue(langueSite === "Wolof" ? "Wolof" : "Français"), [langueSite]);
  const [rep, setRep] = useState(() => repondre("bonjour", { langue: langueSite }));
  const [derniere, setDerniere] = useState(null); // dernière question posée (pour la reprendre avec un véhicule)
  const [question, setQuestion] = useState("");
  const [lecture, setLecture] = useState(null); // null | ok | indispo
  const [micro, setMicro] = useState("repos"); // repos | ecoute | indispo | refus | erreur
  const reco = useRef(null);
  const [relais, setRelais] = useState(false);
  const [choixVehicule, setChoixVehicule] = useState(false);
  const [vehicule, setVehicule] = useState(null); // un des VEHICULES_DEMO
  const [avis, setAvis] = useState(null); // null | "oui" | "non" | "raison" | "fini-non"
  const [accord, setAccord] = useState(consentement);
  const [raisonTransfert, setRaisonTransfert] = useState("demande");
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
  const contexte = racine === "piece" && param === "plaquettes";
  const ctx = () => ({ langue, vehicule, ref: contexte ? "04465-0D150" : null });

  // La réponse d'accueil suit la langue du panneau
  useEffect(() => {
    if (rep.type === "accueil") setRep(repondre("bonjour", { langue }));
  }, [langue]);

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
    reco.current?.abort();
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

  const afficher = (r) => {
    setRep(r);
    setChoixVehicule(false);
    setLecture(null);
    setAvis(null);
  };

  /** Pose une question au moteur, mesure le temps de réponse et la note au journal. */
  const poser = (texte, contexteQuestion = ctx(), mode = "texte", debut = maintenant()) => {
    const r = repondre(texte, contexteQuestion);
    const ms = Math.round(maintenant() - debut);
    noter({ type: "reponse", reponse: r.type, resolu: r.resolu, langue, mode, ms, question: texte });
    setDerniere(texte);
    afficher(r);
    if (r.type === "humain") allerHumain("demande");
  };

  /**
   * Micro : reconnaissance vocale du navigateur (Chrome, Edge, Safari) en français.
   * Aucun navigateur ne reconnaît le wolof aujourd'hui : on le dit au lieu de
   * transcrire du wolof avec un modèle français.
   * Temps de réponse « voix » : de la fin de la parole à l'affichage de la réponse.
   */
  const basculerMicro = () => {
    if (reco.current) {
      reco.current.abort();
      return;
    }
    const SR = typeof window !== "undefined" && (window.SpeechRecognition || window.webkitSpeechRecognition);
    if (!SR || langue === "Wolof") {
      setMicro("indispo");
      return;
    }
    const r = new SR();
    r.lang = "fr-FR";
    r.interimResults = true;
    r.maxAlternatives = 1;
    let texte = "";
    let finParole = null;
    let etatFin = "repos";
    const contexteQuestion = ctx();
    r.onresult = (e) => {
      texte = [...e.results].map((x) => x[0].transcript).join(" ").trim();
      setQuestion(texte);
    };
    r.onspeechend = () => {
      finParole = maintenant();
    };
    r.onerror = (e) => {
      etatFin = e.error === "not-allowed" || e.error === "service-not-allowed" ? "refus" : e.error === "aborted" ? "repos" : "erreur";
      texte = etatFin === "repos" ? "" : texte;
    };
    r.onend = () => {
      reco.current = null;
      if (texte && etatFin !== "refus") {
        setQuestion("");
        setMicro("repos");
        poser(texte, contexteQuestion, "voix", finParole ?? maintenant());
      } else {
        setMicro(etatFin);
      }
    };
    reco.current = r;
    setMicro("ecoute");
    try {
      r.start();
    } catch {
      reco.current = null;
      setMicro("erreur");
    }
  };

  useEffect(() => () => reco.current?.abort(), []);

  const choisirVehicule = (v) => {
    setVehicule(v);
    setChoixVehicule(false);
    // On reprend la dernière question avec ce véhicule (ou la pièce de la fiche ouverte)
    if (derniere || contexte) poser(derniere || "04465-0D150", { ...ctx(), vehicule: v });
  };

  const allerHumain = (raison) => {
    noter({ type: "transfert", raison, langue });
    setRaisonTransfert(raison);
    setVue("humain");
    setRelais(false);
  };

  const donnerAvis = (utile, raison) => {
    noter({ type: "avis", utile, raison: raison || null, reponse: rep.type, langue });
    setAvis(utile ? "oui" : "fini-non");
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
    const morceaux = choixVehicule
      ? [t.choix.titre, t.choix.texte]
      : [rep.titre?.replace(/^[?→i✓]\s*/, ""), rep.texte, libelleSource(rep.source, langue)];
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
    poser(question);
    setQuestion("");
  };

  if (!visible) return null;

  const source = libelleSource(rep.source, langue);
  const raisonsTransfert = {
    "sans-reponse": "Dimbali n’a pas trouvé de réponse dans ses sources.",
    "a-confirmer": "Compatibilité déclarée, à confirmer.",
    "avis-negatif": "Réponse jugée inutile.",
    demande: "Demande de l’utilisateur.",
  };
  const raisonDepuisReponse = () =>
    !rep.resolu ? "sans-reponse" : rep.type === "a-confirmer" ? "a-confirmer" : avis === "fini-non" ? "avis-negatif" : "demande";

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
                {rep.masquee && rep.type !== "accueil" && (
                  <p className="pf-dimbali__petit pf-dimbali__question">
                    {t.votreQuestion} « {rep.masquee} »
                  </p>
                )}

                {choixVehicule ? (
                  <div className="pf-dimbali__choix">
                    <p className="pf-dimbali__reponse-titre">{t.choix.titre}</p>
                    <p className="pf-dimbali__reponse-texte">{t.choix.texte}</p>
                    {t.choix.vehicules.map((libelle, i) => (
                      <button key={libelle} type="button" className="pf-dimbali__btn" onClick={() => choisirVehicule(VEHICULES_DEMO[i])}>
                        {libelle}
                      </button>
                    ))}
                    <button type="button" className="pf-dimbali__btn pf-dimbali__btn--sans-contour" onClick={() => setChoixVehicule(false)}>
                      {t.choix.annuler}
                    </button>
                  </div>
                ) : (
                  <>
                    {vehicule && !(rep.masquee && analyser(rep.masquee).vehicule?.modele !== undefined && analyser(rep.masquee).vehicule.modele !== vehicule.modele) && (
                      <div className="pf-dimbali__confirme">
                        <p className="pf-dimbali__confirme-etiquette">{t.confirme.etiquette}</p>
                        <p className="pf-dimbali__confirme-nom">{vehicule.nom}</p>
                        {!["compatible", "a-confirmer", "sans-donnee"].includes(rep.type) && (
                          <p className="pf-dimbali__confirme-texte">{t.confirme.texte}</p>
                        )}
                        <button type="button" className="pf-dimbali__btn pf-dimbali__btn--neutre" onClick={() => setChoixVehicule(true)}>
                          {t.confirme.changer}
                        </button>
                      </div>
                    )}

                    {rep.titre && <p className={`pf-dimbali__reponse-titre pf-dimbali__reponse-titre--${rep.type}`}>{rep.titre}</p>}
                    <p className="pf-dimbali__reponse-texte">{rep.texte}</p>

                    {rep.type === "glossaire-liste" && (
                      <div className="pf-dimbali__mots">
                        {GLOSSAIRE.map((g) => {
                          const e = langue === "Wolof" ? g.wo : g.fr;
                          return (
                            <button
                              key={g.id}
                              type="button"
                              className="pf-dimbali__btn"
                              onClick={() => afficher({ type: "glossaire", titre: `i ${e.terme}`, texte: e.definition, resolu: true, source: { glossaire: g.id } })}
                            >
                              {e.terme}
                            </button>
                          );
                        })}
                        <button type="button" className="pf-dimbali__btn pf-dimbali__btn--neutre" onClick={() => poser("DEMO-160 Fara S1 2020")}>
                          {t.exempleVerifie}
                        </button>
                      </div>
                    )}

                    {source && (
                      <p className={`pf-dimbali__source${rep.source?.valideeLe ? " pf-dimbali__source--verifiee" : ""}`}>{source}</p>
                    )}

                    {rep.action === "vehicule" && !vehicule && (
                      <button type="button" className="pf-dimbali__btn" onClick={() => { setChoixVehicule(true); setLecture(null); }}>
                        {t.choisirVehicule}
                      </button>
                    )}
                    {(rep.action === "humain" || !rep.resolu) && rep.type !== "humain" && (
                      <button type="button" className="pf-dimbali__btn pf-dimbali__btn--plein" onClick={() => allerHumain(raisonDepuisReponse())}>
                        {t.humain}
                      </button>
                    )}
                  </>
                )}

                <button type="button" className="pf-dimbali__ecouter" onClick={ecouter}>
                  {t.ecouter}
                </button>
                {lecture && <p className="pf-dimbali__petit">{lecture === "ok" ? t.lecture : t.lectureIndispo}</p>}

                {!choixVehicule && !SANS_AVIS.includes(rep.type) && (
                  <div className="pf-dimbali__avis">
                    {avis === null && (
                      <>
                        <p className="pf-dimbali__etiquette">{t.aide}</p>
                        <div className="pf-dimbali__duo">
                          <button type="button" className="pf-dimbali__btn" onClick={() => donnerAvis(true)}>
                            {t.oui}
                          </button>
                          <button type="button" className="pf-dimbali__btn" onClick={() => setAvis("raison")}>
                            {t.non}
                          </button>
                        </div>
                      </>
                    )}
                    {avis === "raison" && (
                      <>
                        <p className="pf-dimbali__etiquette">{t.pourquoi}</p>
                        {Object.entries(t.raisons).map(([cle, libelle]) => (
                          <button key={cle} type="button" className="pf-dimbali__btn" onClick={() => donnerAvis(false, cle)}>
                            {libelle}
                          </button>
                        ))}
                      </>
                    )}
                    {avis === "oui" && <p className="pf-dimbali__petit" role="status">{t.merci}</p>}
                    {avis === "fini-non" && <p className="pf-dimbali__petit" role="status">{t.merciNon}</p>}
                  </div>
                )}
              </div>

              <div className="pf-dimbali__suggestions">
                <p className="pf-dimbali__etiquette">{t.suggestions}</p>
                <div className="pf-dimbali__duo">
                  <button
                    type="button"
                    className="pf-dimbali__btn"
                    onClick={() => (contexte ? poser("04465-0D150") : afficher(t.trouverReponse))}
                  >
                    {t.trouver}
                  </button>
                  <button
                    type="button"
                    className="pf-dimbali__btn"
                    onClick={() => afficher({ type: "glossaire-liste", titre: t.glossaireTitre, texte: t.glossaireTexte, resolu: true })}
                  >
                    {t.expliquer}
                  </button>
                </div>
                <button type="button" className="pf-dimbali__btn" onClick={() => poser(t.questionRef)}>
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
                  maxLength={200}
                />
                <button
                  type="button"
                  className="pf-dimbali__btn pf-dimbali__btn--micro"
                  aria-pressed={micro === "ecoute"}
                  onClick={basculerMicro}
                >
                  {micro === "ecoute" ? t.microArret : t.micro}
                </button>
              </form>
              <p className="pf-dimbali__petit" aria-live="polite">{{ ecoute: t.microActif, indispo: t.microIndispo, refus: t.microRefus, erreur: t.microErreur }[micro] || t.microAide}</p>
              <p className="pf-dimbali__petit">{t.vieprivee}</p>

              <div className="pf-dimbali__duo">
                <button type="button" className="pf-dimbali__btn pf-dimbali__btn--neutre" onClick={() => allerHumain(raisonDepuisReponse())}>
                  {t.humain}
                </button>
                <button type="button" className="pf-dimbali__btn pf-dimbali__btn--titre pf-dimbali__btn--sutura" onClick={() => setVue("confidentialite")}>
                  {t.sutura}
                </button>
              </div>
              <p className="pf-dimbali__petit">{t.limites}</p>
            </>
          ) : vue === "confidentialite" ? (
            <>
              <p className="pf-dimbali__nom" id="pf-dimbali-titre">Confidentialité · Sutura</p>
              <p className="pf-dimbali__texte">
                Autorisez-vous la réutilisation de cette conversation pour améliorer Dimbali ? Votre choix ne change pas l’accès à l’aide.
              </p>
              <p className="pf-dimbali__texte" lang="wo">
                Ndax nangu nga ñu jëfandikoo waxtaan bii ngir gën a baaxal Dimbali ? Soo bañee, mën nga am ndimbal.
              </p>
              <p className="pf-dimbali__petit">
                N’envoyez ni numéro de téléphone ni carte grise. Aucun échange réel n’est enregistré dans cette démo.
              </p>
              <p className="pf-dimbali__choix-actuel" aria-live="polite">
                {accord ? "Avec autorisation · " : "Sans autorisation · "}
                <span lang="wo">{accord ? "Nangu nga." : "Ñu amul sa ndigal."}</span>
              </p>
              <div className="pf-dimbali__duo pf-dimbali__duo--egal">
                {[
                  [false, "Ne pas autoriser"],
                  [true, "Autoriser"],
                ].map(([valeur, libelle]) => (
                  <button
                    key={libelle}
                    type="button"
                    className={`pf-dimbali__btn pf-dimbali__btn--titre${accord === valeur ? " pf-dimbali__btn--choisi" : ""}`}
                    aria-pressed={accord === valeur}
                    onClick={() => {
                      setAccord(valeur);
                      definirConsentement(valeur);
                    }}
                  >
                    {libelle}
                  </button>
                ))}
              </div>
              <button type="button" className="pf-dimbali__btn pf-dimbali__btn--titre" onClick={() => setVue("assistant")}>
                Terminer · <span lang="wo">Jeexal</span>
              </button>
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
              <p className="pf-dimbali__petit">
                Le résumé doit se limiter à la demande, au véhicule et à la référence. N’ajoutez ni téléphone ni carte grise.
              </p>
              <div className="pf-dimbali__resume">
                <p className="pf-dimbali__resume-titre">Résumé de la demande</p>
                <p>
                  Véhicule : {vehicule ? vehicule.nom : "à préciser"}
                  <br />
                  Référence : {contexte ? "04465-0D150" : rep.source?.ref || "non renseignée"}
                  <br />
                  Question : {derniere ? masquer(derniere) : "cette pièce convient-elle à mon véhicule ?"}
                  <br />
                  Raison du transfert : {raisonsTransfert[raisonTransfert]}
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

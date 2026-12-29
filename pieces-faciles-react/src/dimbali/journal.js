import { masquer, normaliser } from "./moteur.js";

/**
 * Journal de qualité de Dimbali (démonstration : stocké dans ce navigateur uniquement).
 *
 * - Compteurs anonymes toujours tenus : type de réponse, transfert et raison, avis oui/non,
 *   erreur de compatibilité signalée, temps de réponse (texte ou voix).
 * - Le texte des questions n'est gardé QUE si l'utilisateur a donné son consentement,
 *   et toujours après masquage (téléphone, VIN, immatriculation, carte grise).
 * - Conservation limitée à 90 jours.
 */
const CLE = "pf-dimbali-journal";
const CLE_CONSENTEMENT = "pf-dimbali-consentement";
const CONSERVATION_JOURS = 90;

const stockage = () => (typeof localStorage !== "undefined" ? localStorage : null);

function lire() {
  try {
    const brut = JSON.parse(stockage()?.getItem(CLE) || "[]");
    const limite = Date.now() - CONSERVATION_JOURS * 864e5;
    return Array.isArray(brut) ? brut.filter((e) => Date.parse(e.date) >= limite) : [];
  } catch {
    return [];
  }
}

function ecrire(evenements) {
  try {
    stockage()?.setItem(CLE, JSON.stringify(evenements.slice(-500)));
  } catch {
    // stockage indisponible : la démonstration continue sans journal
  }
}

export function consentement() {
  try {
    return stockage()?.getItem(CLE_CONSENTEMENT) === "oui";
  } catch {
    return false;
  }
}

export function definirConsentement(oui) {
  try {
    stockage()?.setItem(CLE_CONSENTEMENT, oui ? "oui" : "non");
  } catch {
    // ignoré
  }
  // Retrait du consentement : on efface les textes déjà gardés
  if (!oui) ecrire(lire().map(({ question, ...reste }) => reste));
}

/** Ajoute un événement. question : texte brut, masqué ici et gardé seulement avec consentement. */
export function noter({ question, ...evt }) {
  const e = { date: new Date().toISOString(), ...evt };
  if (question && consentement()) e.question = masquer(question).slice(0, 200);
  ecrire([...lire(), e]);
}

export function effacerJournal() {
  ecrire([]);
}

/** Semaine ISO « 2026-S20 ». */
function semaine(iso) {
  const d = new Date(iso);
  const jeudi = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate() + 3 - ((d.getDay() + 6) % 7)));
  const an = jeudi.getUTCFullYear();
  const n = Math.ceil(((jeudi - Date.UTC(an, 0, 1)) / 864e5 + 1) / 7);
  return `${an}-S${String(n).padStart(2, "0")}`;
}

const moyenne = (l) => (l.length ? Math.round(l.reduce((s, x) => s + x, 0) / l.length) : null);
const pct = (a, b) => (b ? Math.round((a / b) * 100) : null);

/** Indicateurs pour la console : ce qui compte. */
export function indicateurs() {
  const ev = lire();
  const reponses = ev.filter((e) => e.type === "reponse");
  const transferts = ev.filter((e) => e.type === "transfert");
  const avis = ev.filter((e) => e.type === "avis");
  const raisons = {};
  transferts.forEach((t) => (raisons[t.raison] = (raisons[t.raison] || 0) + 1));

  // Questions sans réponse, regroupées par semaine puis par formulation
  const parSemaine = {};
  reponses
    .filter((r) => !r.resolu)
    .forEach((r) => {
      const s = semaine(r.date);
      parSemaine[s] ||= { total: 0, questions: {}, libelles: {} };
      parSemaine[s].total++;
      if (r.question) {
        const cle = normaliser(r.question);
        parSemaine[s].questions[cle] = (parSemaine[s].questions[cle] || 0) + 1;
        parSemaine[s].libelles[cle] ||= r.question; // première formulation, déjà masquée
      }
    });

  return {
    questions: reponses.length,
    // Résolue sans humain : réponse trouvée dans les sources, sans transfert ensuite
    resoluesSansHumain: pct(Math.max(0, reponses.filter((r) => r.resolu).length - transferts.length), reponses.length),
    transferts: transferts.length,
    tauxTransfert: pct(transferts.length, reponses.length),
    raisons,
    avisOui: avis.filter((a) => a.utile).length,
    avisNon: avis.filter((a) => !a.utile).length,
    erreursCompat: avis.filter((a) => a.raison === "compatibilite").length,
    tempsTexte: moyenne(reponses.filter((r) => r.mode !== "voix").map((r) => r.ms)),
    tempsVoix: moyenne(reponses.filter((r) => r.mode === "voix").map((r) => r.ms)),
    parSemaine: Object.entries(parSemaine)
      .sort(([a], [b]) => (a < b ? 1 : -1))
      .map(([s, v]) => ({
        semaine: s,
        total: v.total,
        questions: Object.entries(v.questions)
          .sort((a, b) => b[1] - a[1])
          .map(([cle, n]) => [v.libelles[cle], n]),
      })),
    textesGardes: ev.filter((e) => e.question).length,
  };
}

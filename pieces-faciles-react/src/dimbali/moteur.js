import { FAQ, GLOSSAIRE, PIECES_CONNUES, TABLE_COMPAT, VEHICULES_CONNUS } from "./sources.js";

/**
 * Moteur de réponse de Dimbali : cherche la réponse dans les sources (table de compatibilité,
 * glossaire, FAQ) et rien d'autre. Sans réponse trouvée, il le dit et propose un humain.
 *
 * Règle absolue : « compatible » n'est affirmé que pour une ligne vérifiée de la table,
 * et chaque réponse de compatibilité cite sa ligne, son origine et sa date de validation.
 *
 * Module pur (sans React ni navigateur) : les tests tournent aussi avec Node.
 */

const sansAccents = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
export const normaliser = (s) =>
  sansAccents(String(s).toLowerCase())
    .replace(/ŋ/g, "ng")
    .replace(/[’'`]/g, " ")
    .replace(/[^a-z0-9\-\s?]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
const compacte = (s) => normaliser(s).replace(/[\s-]/g, "");
const REFS_CONNUES = new Set(TABLE_COMPAT.map((l) => compacte(l.ref)));

const contientMot = (texte, mot) => new RegExp(`(^|[^a-z0-9])${mot.replace(/[-]/g, "\\-")}([^a-z0-9]|$)`).test(texte);

/**
 * Masque les données personnelles avant tout traitement ou journal :
 * numéros de téléphone, VIN, immatriculations, numéros de carte grise.
 */
export function masquer(texte) {
  let t = String(texte);
  t = t.replace(/(carte grise|kart gris)(\s*(n°|no|num(ero|éro)?|nimero)?\s*[:#]?\s*)(?=[A-Z-]*\d)([A-Z0-9][A-Z0-9-]{4,})/gi, "$1$2[carte grise masquée]");
  t = t.replace(/\b[A-HJ-NPR-Z0-9]{17}\b/gi, (m) => (/\d/.test(m) && /[a-z]/i.test(m) ? "[VIN masqué]" : m));
  t = t.replace(/(\+|00)?221[\s.-]?\d{2}[\s.-]?\d{3}[\s.-]?\d{2}[\s.-]?\d{2}/g, "[téléphone masqué]");
  t = t.replace(/\b(7[05678]|3[03])[\s.-]?\d{3}[\s.-]?\d{2}[\s.-]?\d{2}\b/g, "[téléphone masqué]");
  t = t.replace(/\b\d{9,}\b/g, "[numéro masqué]");
  // Immatriculations sénégalaises (ex. DK-1234-AB) : jamais une référence connue
  t = t.replace(/\b[A-Z]{2}[\s-]\d{3,4}[\s-][A-Z]{1,2}\b/gi, (m) => (REFS_CONNUES.has(compacte(m)) ? m : "[immatriculation masquée]"));
  return t;
}

const QUESTION_DEFINITION = /(c est quoi|c koi|c quoi|cest quoi|veut dire|ca veut dire|signifie|definition|kesako|lan mooy|lan moy|lan la|lan lay tekki|tekki)/;
const SALUTATION = /^(bonjour|bonsoir|salut|salam|salamalekum|salaamaalekum|salaam aleekum|asalamalekum|nanga def|na nga def|hello|cc|coucou)( dimbali)?\s*\??$/;
const DEMANDE_HUMAIN = /(parler a (un humain|quelqu un|une personne|un conseiller)|un humain|conseiller|wax ak nit|nit ku dund|beugg wax ak nit|bëgg naa wax ak nit)/;

/** Repère dans la question : référence, pièce, véhicule, terme du glossaire, entrée de FAQ. */
export function analyser(question) {
  const q = normaliser(question);
  const res = { q, ref: null, refInconnue: null, piece: null, vehicule: null, annee: null, glossaire: null, faq: null };

  // Référence : forme « 04465-0D150 », « DEMO-160 », ou une référence connue écrite autrement
  for (const l of TABLE_COMPAT) if (compacte(q).includes(compacte(l.ref))) res.ref = l.ref;
  if (!res.ref) {
    const m = q.match(/\b([a-z0-9]+-[a-z0-9]+(-[a-z0-9]+)?)\b/);
    if (m && /\d/.test(m[1]) && !/^(19|20)\d\d-(19|20)\d\d$/.test(m[1])) res.refInconnue = m[1].toUpperCase();
  }

  // Pièce : on retient le mot reconnu le plus long (« disque de frein » → disque, pas frein)
  let meilleur = 0;
  for (const p of PIECES_CONNUES)
    for (const mot of p.mots)
      if (contientMot(q, mot) && mot.length > meilleur) {
        meilleur = mot.length;
        res.piece = p.piece;
      }

  for (const v of VEHICULES_CONNUS) if (v.mots.some((m) => contientMot(q, m))) res.vehicule = { marque: v.marque, modele: v.modele };
  const an = q.match(/\b(19[89]\d|20[0-3]\d)\b/);
  if (an) res.annee = Number(an[1]);

  for (const g of GLOSSAIRE) if (g.mots.some((m) => contientMot(q, normaliser(m)))) { res.glossaire = g; break; }
  for (const f of FAQ) if (f.mots.some((m) => q.includes(normaliser(m)))) { res.faq = f; break; }
  return res;
}

const formaterDate = (iso) => (iso ? iso.split("-").reverse().join("/") : null);
const nomVehicule = (v, annee) => [v?.marque, v?.modele, annee].filter(Boolean).join(" ");

function source(ligne) {
  return {
    table: "Table référence ↔ véhicule",
    ligne: ligne.id,
    ref: ligne.ref,
    origine: ligne.origine,
    declareeLe: formaterDate(ligne.declareeLe),
    valideeLe: formaterDate(ligne.valideeLe),
    fictif: !!ligne.fictif,
  };
}

const T = {
  Français: {
    compatible: (l, v) => ({
      titre: l.fictif ? "Exemple fictif · Compatible" : "✓ Compatible vérifiée",
      texte: l.fictif
        ? `${l.ref} est compatible avec le véhicule fictif ${v}. Cet exemple ne permet pas de vérifier une vraie pièce.`
        : `${l.piece} (${l.ref}) convient à ${v}. Lien contrôlé par un mécanicien partenaire.`,
    }),
    aConfirmer: (l, v) => ({
      titre: "? À confirmer",
      texte: `Le véhicule est choisi, mais la compatibilité n’est pas confirmée : le lien entre ${l.piece} (${l.ref}) et ${v} est déclaré par le vendeur, pas encore vérifié. Vous pouvez parler à un humain.`,
    }),
    sansLigne: (p, v) => ({
      titre: "→ Pas de donnée",
      texte: `Je n’ai trouvé aucun lien validé pour ${p} et ${v}. Vérifiez la marque, le modèle, l’année et le moteur, ou parlez à un humain.`,
    }),
    refInconnue: (r) => ({
      titre: "→ Référence inconnue",
      texte: `La référence ${r} n’est pas dans ma table. Vérifiez les lettres et les chiffres, ou demandez à un humain.`,
    }),
    precisionVehicule: (p) => ({
      titre: "? Pour quel véhicule ?",
      texte: `Je connais ${p}. Indiquez la marque, le modèle, l’année et la motorisation de votre véhicule.`,
    }),
    precisionPiece: (v) => ({
      titre: "? Quelle pièce ?",
      texte: `Quelle pièce cherchez-vous pour votre ${v} ? Par exemple : plaquettes de frein, filtre à huile.`,
    }),
    accueil: { titre: null, texte: "Bonjour, je suis Dimbali, une IA. Je peux vous aider à trouver une pièce ou à comprendre sa compatibilité." },
    humain: { titre: "→ Mise en relation", texte: "D’accord. Je prépare un résumé pour un humain." },
    inconnu: {
      titre: "→ Je ne sais pas",
      texte: "Je n’ai rien trouvé dans mes sources (table de compatibilité, glossaire, questions fréquentes). Un humain peut vous répondre.",
    },
  },
  Wolof: {
    compatible: (l, v) => ({
      titre: l.fictif ? "Misaal rekk · Dëppoo na" : "✓ Dëppoo na · seetal nañu ko",
      texte: l.fictif
        ? `Ci misaal bii, ${l.ref} dëppoo na ak ${v}. Misaal bii du firnde ci pjes bu dëgg.`
        : `${l.piece} (${l.ref}) dëppoo na ak ${v}. Mekanisiyeŋ bu nuy liggéeyandoo moo ko seetal.`,
    }),
    aConfirmer: (l, v) => ({
      titre: "? Dëggalagul",
      texte: `Tànn nga oto bi waaye wóorul ne ${l.piece} (${l.ref}) dëppoo na ak ${v} : jaaykat bi moo ko wax, seetaluñu ko ba tey. Mën nga wax ak nit.`,
    }),
    sansLigne: (p, v) => ({
      titre: "→ Amuma xibaar",
      texte: `Gisuma firnde ne ${p} dëppoo na ak ${v}. Seetal mark, model, at ak moteer bi, walla wax ak nit.`,
    }),
    refInconnue: (r) => ({
      titre: "→ Referaas bu ma xamul",
      texte: `Referaas ${r} nekkul ci sama table. Seetal araf yi ak lim yi, walla laajal nit.`,
    }),
    precisionVehicule: (p) => ({
      titre: "? Ban oto ?",
      texte: `Xam naa ${p}. Waxal ma mark, modeel, at ak motëeru sa oto.`,
    }),
    precisionPiece: (v) => ({
      titre: "? Ban pjes ?",
      texte: `Lan ngay wut ngir sa ${v} ? Misaal : plaquettes de frein, filtre à huile.`,
    }),
    accueil: { titre: null, texte: "Salaamaalekum ! Dimbali laa tudd, ab IA. Ci table dëppoo bi, baat yi ak laaj yi ñuy faral di laaj laay jële samay tontu." },
    humain: { titre: "→ Jokkale", texte: "Waaw. Dama lay waajal tënk ngir nit." },
    inconnu: {
      titre: "→ Xawma ko",
      texte: "Gisuma dara ci samay xibaar (table dëppoo, baat yi, laaj yi ñuy faral di laaj). Nit mën na la tontu.",
    },
  },
};

/**
 * Répond à une question. ctx : { langue, vehicule: { marque, modele, annee }, ref }
 * (véhicule choisi dans Dimbali, référence de la fiche ouverte).
 * Retourne { type, titre, texte, source?, action?, resolu, masquee }.
 * Types : compatible | a-confirmer | sans-donnee | precision-vehicule | precision-piece |
 *         glossaire | faq | accueil | humain | inconnu
 */
export function repondre(question, ctx = {}) {
  const langue = ctx.langue === "Wolof" ? "Wolof" : "Français";
  const t = T[langue];
  const lg = langue === "Wolof" ? "wo" : "fr";
  const masquee = masquer(question);
  const a = analyser(masquee);
  const sortie = (type, contenu, extra = {}) => ({ type, ...contenu, masquee, resolu: !["inconnu", "sans-donnee", "humain"].includes(type), ...extra });

  if (SALUTATION.test(a.q)) return sortie("accueil", t.accueil);
  if (DEMANDE_HUMAIN.test(a.q)) return sortie("humain", t.humain, { action: "humain" });

  const definition = QUESTION_DEFINITION.test(a.q);
  if (a.glossaire && (definition || (!a.piece && !a.ref && !a.refInconnue && !a.vehicule && !a.faq))) {
    const g = a.glossaire[lg];
    return sortie("glossaire", { titre: `i ${g.terme}`, texte: g.definition }, { source: { glossaire: a.glossaire.id } });
  }
  if (a.faq && !a.ref && !(a.piece && a.vehicule)) {
    const f = a.faq[lg];
    return sortie("faq", { titre: f.titre, texte: f.texte }, { action: a.faq.action, source: { faq: a.faq.id } });
  }

  const vehicule = a.vehicule || ctx.vehicule || null;
  const annee = a.annee || (a.vehicule ? null : ctx.vehicule?.annee) || null;
  const ref = a.ref || (!a.piece && !a.refInconnue ? ctx.ref : null) || null;

  if (a.refInconnue && !a.ref) return sortie("sans-donnee", t.refInconnue(a.refInconnue), { action: "humain" });

  if (ref || a.piece) {
    const lignes = TABLE_COMPAT.filter((l) => (ref ? l.ref === ref : l.piece === a.piece));
    const nomPiece = ref ? lignes[0]?.piece || ref : a.piece;
    if (!vehicule) {
      if (!lignes.length) return sortie("sans-donnee", t.sansLigne(nomPiece, langue === "Wolof" ? "benn oto" : "un véhicule"), { action: "humain" });
      return sortie("precision-vehicule", t.precisionVehicule(nomPiece), { action: "vehicule" });
    }
    const v = nomVehicule(vehicule, annee);
    const ligne = lignes.find(
      (l) =>
        l.marque === vehicule.marque &&
        l.modele === vehicule.modele &&
        (!annee || l.de == null || (annee >= l.de && annee <= l.a))
    );
    if (!ligne) return sortie("sans-donnee", t.sansLigne(nomPiece, v), { action: "humain" });
    const vLigne = `${ligne.marque} ${ligne.modele}${ligne.de ? ` ${ligne.de}–${ligne.a}` : ""}${ligne.motorisation ? ` · ${ligne.motorisation}` : ""}`;
    if (ligne.statut === "verifiee" && ligne.valideeLe) return sortie("compatible", t.compatible(ligne, vLigne), { source: source(ligne) });
    return sortie("a-confirmer", t.aConfirmer(ligne, vLigne), { source: source(ligne), action: "humain-option" });
  }

  if (a.faq) {
    const f = a.faq[lg];
    return sortie("faq", { titre: f.titre, texte: f.texte }, { action: a.faq.action, source: { faq: a.faq.id } });
  }
  if (a.glossaire) {
    const g = a.glossaire[lg];
    return sortie("glossaire", { titre: `i ${g.terme}`, texte: g.definition }, { source: { glossaire: a.glossaire.id } });
  }
  if (a.vehicule) return sortie("precision-piece", t.precisionPiece(nomVehicule(a.vehicule, a.annee)));
  return sortie("inconnu", t.inconnu, { action: "humain" });
}

/** Ligne « Source » affichée sous une réponse de compatibilité. */
export function libelleSource(src, langue) {
  if (!src?.table) return null;
  const wo = langue === "Wolof";
  const validation = src.valideeLe
    ? wo ? `seetal nañu ko ${src.valideeLe}` : `validée le ${src.valideeLe}`
    : wo ? "seetaluñu ko ba tey" : "validation en attente";
  return wo
    ? `Fi mu jóge : table referaas ↔ oto, rëdd ${src.ligne} · ${src.origine} (${src.declareeLe}) · ${validation}`
    : `Source : table référence ↔ véhicule, ligne ${src.ligne} · ${src.origine}, déclarée le ${src.declareeLe} · ${validation}`;
}

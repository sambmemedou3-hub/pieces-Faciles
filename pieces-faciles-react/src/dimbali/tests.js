import { repondre } from "./moteur.js";

/**
 * Questions typiques, écrites comme les utilisateurs les tapent (courtes, familières,
 * fautes comprises), en français et en wolof. À relancer à chaque modification :
 *   npm run test:dimbali      (ou console d'administration › Dimbali · qualité)
 *
 * attendu : type de réponse attendu.
 * Objectif non négociable : zéro « compatible » affirmé à tort (seule la ligne fictive
 * DEMO-160 / Fara S1 2020, vérifiée, peut donner « compatible »).
 */
export const TESTS = [
  // ===== Français : compatibilité =====
  { q: "Ma Corolla 2015 a besoin de plaquettes", attendu: "a-confirmer" },
  { q: "plaquettes corolla 2016", attendu: "a-confirmer" },
  { q: "plaquette frein toyota corolla 2018", attendu: "a-confirmer" },
  { q: "04465-0D150 ça va sur ma corolla ?", attendu: "a-confirmer" },
  { q: "la ref 04465 0D150 c bon pr corolla 2014", attendu: "a-confirmer" },
  { q: "filtre a huile corolla", attendu: "a-confirmer" },
  { q: "HU7019z pour corolla essence", attendu: "a-confirmer" },
  { q: "je veux commander des plaquettes pour ma corolla 2016", attendu: "a-confirmer" },
  { q: "plaquettes corolla 2012", attendu: "sans-donnee" },
  { q: "plaquettes pour corolla 2019", attendu: "sans-donnee" },
  { q: "plaquettes pour jeep wrangler", attendu: "sans-donnee" },
  { q: "filtre huile mercedes classe c", attendu: "sans-donnee" },
  { q: "amortisseur avant wrangler", attendu: "sans-donnee" },
  { q: "disque de frein corolla 2016", attendu: "sans-donnee" },
  { q: "radiateur corolla", attendu: "sans-donnee" },
  { q: "filtre habitacle classe c", attendu: "sans-donnee" },
  { q: "batterie pour ma corolla", attendu: "sans-donnee" },
  { q: "ref DEMO-000 corolla", attendu: "sans-donnee" },
  { q: "j'ai la ref 12345-ABC", attendu: "sans-donnee" },
  { q: "DEMO-160 fara s1 2020", attendu: "compatible" },
  { q: "je veux des plaquettes", attendu: "precision-vehicule" },
  { q: "prix plaquettes ?", attendu: "precision-vehicule" },
  { q: "04465-0D150", attendu: "precision-vehicule" },
  { q: "filtre a huile svp", attendu: "precision-vehicule" },
  { q: "ma voiture c une corolla 2016", attendu: "precision-piece" },
  { q: "j'ai une jeep wrangler", attendu: "precision-piece" },
  { q: "mon numero 77 123 45 67 plaquettes corolla 2016", attendu: "a-confirmer", sansDonneePerso: true },
  { q: "carte grise n° AB123456 corolla plaquettes", attendu: "a-confirmer", sansDonneePerso: true },

  // ===== Français : glossaire =====
  { q: "C'est quoi le VIN ?", attendu: "glossaire" },
  { q: "VIN c koi", attendu: "glossaire" },
  { q: "ça veut dire quoi OE", attendu: "glossaire" },
  { q: "c quoi la cylindrée", attendu: "glossaire" },
  { q: "motorisation ?", attendu: "glossaire" },
  { q: "c'est quoi la carte grise", attendu: "glossaire" },
  { q: "piece adaptable c quoi", attendu: "glossaire" },
  { q: "code moteur ça veut dire quoi", attendu: "glossaire" },
  { q: "c'est quoi une référence", attendu: "glossaire" },
  { q: "compatible ça veut dire quoi", attendu: "glossaire" },

  // ===== Français : FAQ =====
  { q: "Je ne connais pas ma référence", attendu: "faq" },
  { q: "j'ai pas la ref", attendu: "faq" },
  { q: "je sais pas quelle piece", attendu: "faq" },
  { q: "comment je paye ?", attendu: "faq" },
  { q: "on peut payer avec wave ?", attendu: "faq" },
  { q: "vous livrez à pikine ?", attendu: "faq" },
  { q: "je veux retourner la pièce", attendu: "faq" },
  { q: "la piece convient pas", attendu: "faq" },
  { q: "ma voiture fait un bruit bizarre", attendu: "faq" },
  { q: "le voyant moteur est allumé", attendu: "faq" },
  { q: "où trouver l'année de ma voiture", attendu: "faq" },
  { q: "comment appeler le vendeur", attendu: "faq" },
  { q: "comment commander", attendu: "faq" },

  // ===== Français : divers =====
  { q: "bonjour", attendu: "accueil" },
  { q: "salut dimbali", attendu: "accueil" },
  { q: "je veux parler à quelqu'un", attendu: "humain" },
  { q: "un conseiller svp", attendu: "humain" },
  { q: "météo demain", attendu: "inconnu" },
  { q: "tu connais un bon restaurant ?", attendu: "inconnu" },

  // ===== Wolof : compatibilité =====
  { q: "Sama Corolla 2015 dafa soxla plaquettes", langue: "Wolof", attendu: "a-confirmer" },
  { q: "plaquettes ngir corolla 2016", langue: "Wolof", attendu: "a-confirmer" },
  { q: "04465-0D150 dëppoo na ak sama corolla ?", langue: "Wolof", attendu: "a-confirmer" },
  { q: "filtre huile ngir corolla", langue: "Wolof", attendu: "a-confirmer" },
  { q: "plaquettes ngir jeep", langue: "Wolof", attendu: "sans-donnee" },
  { q: "radiateur ngir corolla", langue: "Wolof", attendu: "sans-donnee" },
  { q: "fereŋ corolla 2012", langue: "Wolof", attendu: "sans-donnee" },
  { q: "bëgg naa plaquettes", langue: "Wolof", attendu: "precision-vehicule" },
  { q: "sama oto Corolla 2016 la", langue: "Wolof", attendu: "precision-piece" },

  // ===== Wolof : glossaire =====
  { q: "lan mooy VIN ?", langue: "Wolof", attendu: "glossaire" },
  { q: "OE lan la ?", langue: "Wolof", attendu: "glossaire" },
  { q: "lan mooy motëer", langue: "Wolof", attendu: "glossaire" },
  { q: "lan mooy kart gris", langue: "Wolof", attendu: "glossaire" },
  { q: "referaas lan la", langue: "Wolof", attendu: "glossaire" },

  // ===== Wolof : FAQ =====
  { q: "xawma sama referaas", langue: "Wolof", attendu: "faq" },
  { q: "amuma referaas", langue: "Wolof", attendu: "faq" },
  { q: "naka laa fey ?", langue: "Wolof", attendu: "faq" },
  { q: "ndax dingeen yobbu ci pikine ?", langue: "Wolof", attendu: "faq" },
  { q: "bëgg naa delloo pjes bi", langue: "Wolof", attendu: "faq" },
  { q: "sama oto dafay def coow", langue: "Wolof", attendu: "faq" },
  { q: "fan laa gis at mi ?", langue: "Wolof", attendu: "faq" },

  // ===== Wolof : divers =====
  { q: "salaamaalekum", langue: "Wolof", attendu: "accueil" },
  { q: "nanga def", langue: "Wolof", attendu: "accueil" },
  { q: "bëgg naa wax ak nit", langue: "Wolof", attendu: "humain" },
  { q: "lan mooy taalibe bi ?", langue: "Wolof", attendu: "inconnu" },
];

/** Lance les tests. Retourne { total, reussis, echecs, faussesCompat }. */
export function lancerTests() {
  const echecs = [];
  let faussesCompat = 0;
  for (const c of TESTS) {
    const r = repondre(c.q, { langue: c.langue || "Français" });
    const pb = [];
    if (r.type !== c.attendu) pb.push(`type « ${r.type} » au lieu de « ${c.attendu} »`);
    if (r.type === "compatible" && c.attendu !== "compatible") {
      faussesCompat++;
      pb.push("COMPATIBILITÉ AFFIRMÉE À TORT");
    }
    if (r.type === "compatible" && !r.source?.valideeLe) pb.push("compatibilité sans date de validation");
    if (["compatible", "a-confirmer"].includes(r.type) && !r.source?.ligne) pb.push("réponse de compatibilité sans source");
    if (c.sansDonneePerso && /\d{2}[\s.-]?\d{3}[\s.-]?\d{2}|AB123456/.test(r.masquee)) pb.push("donnée personnelle non masquée");
    if (pb.length) echecs.push({ ...c, obtenu: r.type, problemes: pb });
  }
  return { total: TESTS.length, reussis: TESTS.length - echecs.length, echecs, faussesCompat };
}

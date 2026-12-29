import { DICO, MOTIFS } from "./dictionnaire.js";
import { ecouterSession } from "../session.js";

/**
 * Affichage du site en wolof quand l'utilisateur choisit cette langue.
 *
 * Les composants restent écrits en français : ce module remplace, à l'écran seulement,
 * les textes et les attributs lisibles (placeholder, aria-label, alt, title) par leur
 * traduction du dictionnaire. La logique (états, valeurs envoyées) n'est jamais touchée.
 * Le texte d'origine est mémorisé pour revenir au français sans recharger la page.
 *
 * Exclus : les zones qui ont déjà leur propre langue (attribut lang : aide en wolof,
 * panneau Dimbali), [data-pas-traduire] et la console d'administration.
 */
const ATTRIBUTS = ["placeholder", "aria-label", "alt", "title"];
const textes = new WeakMap(); // nœud texte -> { orig, ecrit }
const attributs = new WeakMap(); // élément -> { [attr]: { orig, ecrit } }
let actif = false;
let observateur = null;

function traduire(chaine) {
  const t = chaine.trim().replace(/\s+/g, " ");
  if (!t) return null;
  let w = DICO[t];
  if (w === undefined) {
    for (const [motif, remplacement] of MOTIFS) {
      if (motif.test(t)) {
        w = t.replace(motif, remplacement);
        break;
      }
    }
  }
  if (w === undefined) {
    // En développement : textes sans traduction, pour compléter le dictionnaire
    if (import.meta.env.DEV && /[a-zà-ÿ]{3,}/i.test(t)) (window.__pfWolofManquants ||= new Set()).add(t);
    return null;
  }
  const debut = chaine.match(/^\s*/)[0];
  const fin = chaine.match(/\s*$/)[0];
  return debut + w + fin;
}

function exclu(el) {
  if (!el) return true;
  if (window.location.hash.startsWith("#/admin")) return true;
  return !!el.closest("[lang]:not(html), [data-pas-traduire], script, style, textarea");
}

function majTexte(n) {
  const rec = textes.get(n);
  // Si React a réécrit le nœud, sa nouvelle valeur devient l'original.
  const orig = rec && rec.ecrit === n.nodeValue ? rec.orig : n.nodeValue;
  if (!actif || exclu(n.parentElement)) {
    if (rec && rec.ecrit === n.nodeValue) n.nodeValue = rec.orig;
    textes.delete(n);
    return;
  }
  const w = traduire(orig);
  if (w === null) {
    textes.delete(n);
    return;
  }
  textes.set(n, { orig, ecrit: w });
  if (n.nodeValue !== w) n.nodeValue = w;
}

function majAttribut(el, nom) {
  const recs = attributs.get(el) || {};
  const rec = recs[nom];
  const valeur = el.getAttribute(nom);
  if (valeur === null) return;
  const orig = rec && rec.ecrit === valeur ? rec.orig : valeur;
  if (!actif || exclu(el)) {
    if (rec && rec.ecrit === valeur) el.setAttribute(nom, rec.orig);
    delete recs[nom];
    return;
  }
  const w = traduire(orig);
  if (w === null) {
    delete recs[nom];
    return;
  }
  recs[nom] = { orig, ecrit: w };
  attributs.set(el, recs);
  if (valeur !== w) el.setAttribute(nom, w);
}

function parcourir(racine) {
  if (racine.nodeType === Node.TEXT_NODE) return majTexte(racine);
  if (racine.nodeType !== Node.ELEMENT_NODE) return;
  const marcheur = document.createTreeWalker(racine, NodeFilter.SHOW_TEXT);
  for (let n = marcheur.nextNode(); n; n = marcheur.nextNode()) majTexte(n);
  const selecteur = ATTRIBUTS.map((a) => `[${a}]`).join(",");
  const els = [racine, ...racine.querySelectorAll(selecteur)];
  for (const el of els) for (const a of ATTRIBUTS) if (el.hasAttribute?.(a)) majAttribut(el, a);
}

function observer(mutations) {
  for (const m of mutations) {
    if (m.type === "characterData") majTexte(m.target);
    else if (m.type === "attributes") majAttribut(m.target, m.attributeName);
    else m.addedNodes.forEach(parcourir);
  }
}

function appliquerLangue(langue) {
  const wolof = langue === "Wolof";
  document.documentElement.lang = wolof ? "wo" : "fr";
  if (wolof === actif) return;
  actif = wolof;
  if (actif && !observateur) {
    observateur = new MutationObserver(observer);
    observateur.observe(document.body, {
      subtree: true,
      childList: true,
      characterData: true,
      attributes: true,
      attributeFilter: ATTRIBUTS,
    });
  }
  parcourir(document.body); // traduit, ou rétablit le français si actif est faux
  if (!actif && observateur) {
    observateur.disconnect();
    observateur = null;
  }
}

// La route change sans recharger : la console d'administration doit rester en français.
window.addEventListener("hashchange", () => actif && requestAnimationFrame(() => parcourir(document.body)));

ecouterSession((s) => appliquerLangue(s.langue));

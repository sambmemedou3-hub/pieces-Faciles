import { useEffect, useState } from "react";

/**
 * État local de la démonstration (connexion simulée, véhicule, thème, langue),
 * conservé dans le navigateur et partagé entre composants.
 */
const CLE = "pf-demo";
const DEFAUT = {
  connecte: false,
  vehicule: null,
  theme: "clair",
  langue: "Français",
  boutique: null, // { nom, adresse, partage } une fois la boutique créée
  apercuAcheteur: false, // le vendeur consulte les résultats côté acheteur
  stocks: { plaquettes: 3, "filtre-huile": 1 }, // stock vendeur, partagé avec le parcours acheteur
  demandes: [], // demandes envoyées depuis « Commander »
  demande0241: "attente", // décision du vendeur sur la demande de démonstration
  paiement: null, // résultat du paiement simulé : valide | attente | echec | especes
  moyenPaiement: null, // null (à choisir) | Wave | Orange Money | Espèces
  admin: null, // décisions de la console de gestion (voir data/admin.js)
};

function lire() {
  try {
    return { ...DEFAUT, ...JSON.parse(localStorage.getItem(CLE) || "{}") };
  } catch {
    return { ...DEFAUT };
  }
}

let etat = lire();
const abonnes = new Set();

export function majSession(partiel) {
  etat = { ...etat, ...partiel };
  try {
    localStorage.setItem(CLE, JSON.stringify(etat));
  } catch {
    // Stockage indisponible (navigation privée, page intégrée) : la démo continue en mémoire.
  }
  abonnes.forEach((f) => f(etat));
}

export function useSession() {
  const [s, setS] = useState(etat);
  useEffect(() => {
    abonnes.add(setS);
    return () => abonnes.delete(setS);
  }, []);
  return s;
}

/** Applique le thème sur <html> dès le chargement et à chaque changement. */
export function appliquerTheme(theme) {
  document.documentElement.dataset.theme = theme === "sombre" ? "sombre" : "clair";
}
appliquerTheme(etat.theme);
abonnes.add((s) => appliquerTheme(s.theme));

/** Abonnement hors React (ex. traduction en wolof) : appelé à chaque changement et une fois tout de suite. */
export function ecouterSession(f) {
  abonnes.add(f);
  f(etat);
  return () => abonnes.delete(f);
}

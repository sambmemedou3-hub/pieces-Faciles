/** Commandes et paiements de démonstration (aucune transaction réelle). */
export const COMMANDES = [
  {
    id: "PF-0241",
    piece: "Plaquettes de frein avant",
    date: "15 mai 2026",
    mention: "Démo",
    montant: "18 500 FCFA",
    statut: "attente",
    action: "Suivre la commande",
  },
  {
    id: "PF-0243",
    piece: "Filtre à huile",
    date: "18 mai 2026",
    mention: "Exemple",
    montant: "6 500 FCFA",
    statut: "expedition",
    action: "Suivre la livraison",
  },
  {
    id: "PF-0238",
    piece: "Plaquettes de frein avant",
    date: "12 mai 2026",
    mention: "Exemple",
    montant: "18 500 FCFA",
    statut: "livre",
    action: "Détails de livraison",
  },
];

/** Ordre d'affichage de la page Historique (la plus récente d'abord). */
export const COMMANDES_HISTORIQUE = ["PF-0243", "PF-0241", "PF-0238"].map((id) =>
  COMMANDES.find((c) => c.id === id)
);

/**
 * Paiements de la demande de démonstration, d'après la session : rien tant que
 * l'acheteur n'a pas choisi et réglé, puis le moyen réellement choisi.
 */
export function paiementsSelonEtat({ paiement, moyenPaiement }) {
  if (!moyenPaiement || !paiement || paiement === "echec") return [];
  const ligne = {
    id: `${moyenPaiement} · PF-0241`,
    piece: "Plaquettes de frein avant",
    date: "15 mai 2026 · Date de démo",
    montant: "18 500 FCFA",
  };
  if (paiement === "valide") return [{ ...ligne, statut: "paye", action: "Voir la facture", etapePaiement: "facture" }];
  if (paiement === "attente")
    return [{ ...ligne, statut: "paiementAttente", action: "Vérifier le paiement", etapePaiement: "attente" }];
  if (paiement === "especes")
    return [{ ...ligne, statut: "especes", action: "Voir le montant à régler", etapePaiement: "especes" }];
  return [];
}

/**
 * Demande de démonstration partagée acheteur ↔ vendeur (#PF0241).
 * Son état vit dans la session : demande0241 (attente | confirmee | refusee)
 * et paiement (null | valide | attente | echec | especes).
 */
export const DEMANDE_DEMO = {
  id: "PF0241",
  commande: "PF-0241",
  acheteur: "Mamadou Ndiaye",
  pieceId: "plaquettes",
  quantite: 1,
  montant: "18 500 FCFA",
  remise: "Livraison souhaitée · Pikine",
};

/** Commandes de l'acheteur, avec PF-0241 qui suit la décision du vendeur et le paiement. */
export function commandesSelonEtat(liste, { demande0241, paiement }) {
  return liste.map((c) => {
    if (c.id !== DEMANDE_DEMO.commande) return c;
    // etapePaiement : étape à laquelle ouvrir la fenêtre de paiement depuis cette ligne
    if (paiement === "valide") return { ...c, statut: "paye", action: "Voir la facture", etapePaiement: "facture" };
    if (demande0241 === "confirmee" && paiement === "especes")
      return { ...c, statut: "especes", action: "Voir le montant à régler", etapePaiement: "especes" };
    if (demande0241 === "confirmee" && paiement === "attente")
      return { ...c, statut: "paiementAttente", action: "Vérifier le paiement", etapePaiement: "attente" };
    if (demande0241 === "confirmee")
      return { ...c, statut: "confirmee", action: "Payer la commande", etapePaiement: "recapitulatif" };
    if (demande0241 === "refusee") return { ...c, statut: "refusee", action: "Voir d’autres pièces", lien: "/pieces" };
    return c;
  });
}

export const STATUTS = {
  confirmee: { libelle: "Confirmée · à payer", ton: "brand" },
  paiementAttente: { libelle: "Paiement en attente", ton: "warning" },
  refusee: { libelle: "Refusée par le vendeur", ton: "warning" },
  attente: { libelle: "Demande envoyée", ton: "warning" },
  expedition: { libelle: "Expédition en cours", ton: "brand" },
  livre: { libelle: "Livré", ton: "success" },
  paye: { libelle: "Payé · simulation", ton: "success" },
  especes: { libelle: "À régler au vendeur · espèces", ton: "brand" },
};

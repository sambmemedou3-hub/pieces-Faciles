import photoPlaquettes from "../assets/plaquettes.png";
import photoFiltre from "../assets/filtre-huile.png";

/** Dossiers de modification soumis à la modération (données de démonstration). */
export const DOSSIERS = {
  ANN2043: {
    id: "ANN2043",
    nom: "Plaquettes avant",
    photo: photoPlaquettes,
    prix: "18 500 F CFA",
    ref: "04465-0D150",
    vehiculeCourt: "Corolla 2014–2018",
    compatibilite: "Toyota Corolla 2014–2018",
    signalement: "Signalement lié : référence à contrôler avant validation.",
  },
  ANN2044: {
    id: "ANN2044",
    nom: "Filtre à huile",
    photo: photoFiltre,
    prix: "6 500 F CFA",
    ref: "HU7019z",
    vehiculeCourt: "Corolla essence",
    compatibilite: "Toyota Corolla essence",
    signalement: "Aucun signalement lié à ce dossier.",
  },
};

export const BOUTIQUE_ADMIN = "AutoPièces Dakar · Pikine";

/** Articles vendus par mois (janvier – juin). */
export const VENTES_MOIS = [
  { mois: "Jan.", n: 3 },
  { mois: "Fév.", n: 4 },
  { mois: "Mars", n: 2 },
  { mois: "Avr.", n: 5 },
  { mois: "Mai", n: 4 },
  { mois: "Juin", n: 6 },
];

export const VENTES_PIECES = [
  { nom: "Plaquettes de frein", n: 15 },
  { nom: "Filtres à huile", n: 9 },
];

export const MOTIFS = ["Photo à préciser", "Référence à corriger", "Compatibilité à compléter"];

/** Dossier vendeur à vérifier (Garage Horizon). */
export const VENDEUR_DOSSIER = {
  nom: "Garage Horizon",
  ville: "Thiès",
  ref: "VEN-001",
};

/** Paramètres globaux : libellés selon l'état (accord féminin singulier / pluriel). */
export const PARAMETRES = [
  { cle: "validation", nom: "Validation avant publication", aide: "Modération simulée des nouvelles annonces.", oui: "Activée", non: "Désactivée" },
  { cle: "inscriptions", nom: "Inscriptions vendeurs", aide: "Nouvelles demandes de vendeurs dans la démo.", oui: "Activées", non: "Désactivées" },
  { cle: "maintenance", nom: "Maintenance · Démo", aide: "Simulation : le site public reste inchangé.", oui: "Activée", non: "Désactivée" },
];

export const MATRICE = [
  ["Modérer les annonces", true, true],
  ["Vérifier les vendeurs", false, true],
  ["Gérer l’équipe et les rôles", false, false],
  ["Enregistrer les paramètres", false, false],
  ["Consulter le journal global", false, false],
];

export const ROLES = { admin: "Admin", super: "Super admin" };

/** État initial de la console, conservé dans la session de démonstration. */
export const ADMIN_DEFAUT = {
  connecte: false, // connexion équipe simulée (code de démonstration affiché)
  identifiant: "",
  role: "admin", // admin | super
  statuts: { ANN2043: "attente", ANN2044: "attente" }, // attente | Validée | Correction demandée
  vendeur: "attente", // attente | Vendeur vérifié | À compléter
  parametres: { validation: true, inscriptions: true, maintenance: false },
  operateur: "actif", // actif | supprime
  roleOperateur: "Admin", // devient « Admin · <rôle supplémentaire> »
  evenements: 0,
  journal: [], // { texte, role }
};

/** Catalogue complet (vue Super admin « Toutes les annonces »). */
export const CATALOGUE = [
  { id: "ANN2043", nom: "Plaquettes de frein avant", ref: "Réf. 04465-0D150 · Neuf", vendeur: "AutoPièces Dakar", lieu: "Pikine · Dakar", prix: "18 500 FCFA", stock: 3, statut: "En ligne" },
  { id: "ANN2044", nom: "Filtre à huile", ref: "Réf. HU 7019 z · Neuf", vendeur: "AutoPièces Dakar", lieu: "Pikine · Dakar", prix: "6 500 FCFA", stock: 1, statut: "En ligne" },
];

/** Accès inclus par le rôle supplémentaire proposé à l'opérateur. */
export const ACCES_ROLE_SUP = [
  "Consulter tous les vendeurs",
  "Examiner les dossiers",
  "Valider ou demander un complément",
];

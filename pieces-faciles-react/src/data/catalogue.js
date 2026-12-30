import plaquettes from "../assets/plaquettes.png";
import plaquettesHero from "../assets/hero-plaquettes.png";
import filtreHuile from "../assets/filtre-huile.png";
import vuePlaquettes1 from "../assets/photo-plaquettes-demo.jpg";
import vuePlaquettes2 from "../assets/vue-plaquettes-2.jpg";
import vuePlaquettes3 from "../assets/vue-plaquettes-3.jpg";
import vueFiltre2 from "../assets/vue-filtre-2.jpg";
import vueFiltre3 from "../assets/vue-filtre-3.jpg";
import amortisseur from "../assets/amortisseur.jpg";
import disqueFrein from "../assets/disque-frein.jpg";
import filtreHabitacle from "../assets/filtre-habitacle.jpg";
import optiquePhare from "../assets/optique-phare.jpg";
import photoRadiateur from "../assets/article-radiateur.jpg";
import photoExtracteurs from "../assets/article-extracteurs.jpg";
import etrierFrein from "../assets/etrier-frein.jpg";

export const VENDEUR = {
  nom: "Auto Pièces Dakar",
  lieu: "Pikine, Dakar • Pièces auto et moto",
  ville: "Pikine, Dakar",
  // Numéro de démonstration repris de la maquette
  telephone: "773001712",
  telephoneAffiche: "+221 77 300 17 12",
  telephoneLien: "tel:+221773001712",
  carte: "https://www.google.com/maps/search/?api=1&query=Pikine%2C%20Dakar%2C%20S%C3%A9n%C3%A9gal",
};

/** Pièces Toyota Corolla avec fiche détaillée. */
export const PIECES = {
  plaquettes: {
    id: "plaquettes",
    nom: "Plaquettes de frein avant",
    nomCourt: "Plaquettes avant",
    famille: "freinage",
    ref: "04465-0D150",
    etat: "Neuf",
    vehicule: "Toyota Corolla • 2014–2018",
    prix: "18 500 FCFA",
    stock: 3,
    vendeur: "Auto Pièces Dakar • Pikine",
    photo: plaquettes,
    visuel: plaquettesHero,
    // Exploration 360° simulée : trois points de vue
    vues: [vuePlaquettes1, vuePlaquettes2, vuePlaquettes3],
  },
  "filtre-huile": {
    id: "filtre-huile",
    nom: "Filtre à huile",
    famille: "filtres",
    ref: "HU7019z",
    etat: "Neuf",
    vehicule: "Toyota Corolla • Essence",
    prix: "6 500 FCFA",
    stock: null,
    vendeur: "Auto Pièces Dakar • Pikine",
    photo: filtreHuile,
    visuel: filtreHuile,
    vues: [filtreHuile, vueFiltre2, vueFiltre3],
  },
};

export const MODELES = [
  {
    id: "corolla",
    nom: "Toyota Corolla",
    libelle: "Toyota Corolla · 2016",
    lien: "/pieces",
    pieces: [
      { nom: "Plaquettes de frein avant", ref: "04465-0D150", prix: "18 500 FCFA", photo: plaquettes, lien: "/piece/plaquettes" },
      { nom: "Filtre à huile", ref: "HU7019z", prix: "6 500 FCFA", photo: filtreHuile, lien: "/piece/filtre-huile" },
    ],
  },
  {
    id: "wrangler",
    nom: "Jeep Wrangler",
    libelle: "Jeep Wrangler",
    lien: "/vehicule/wrangler",
    pieces: [
      { nom: "Amortisseur avant", categorie: "Suspension", photo: amortisseur },
      { nom: "Disque de frein avant", categorie: "Freinage", photo: disqueFrein },
    ],
  },
  {
    id: "classe-c",
    nom: "Mercedes Classe C",
    libelle: "Mercedes Classe C",
    lien: "/vehicule/classe-c",
    pieces: [
      { nom: "Filtre d’habitacle", categorie: "Filtration", photo: filtreHabitacle },
      { nom: "Optique de phare avant", categorie: "Éclairage", photo: optiquePhare },
    ],
  },
];

/**
 * Catégories de l'accueil : chaque carte montre la photo de la pièce que l'on retrouve
 * en cliquant (même produit, même image). Pas de catégorie sans pièce dans la démo.
 */
export const CATEGORIES = [
  { nom: "Freinage", image: plaquettes, lien: "/pieces/freinage", piece: "Plaquettes de frein avant" },
  { nom: "Filtres", image: filtreHuile, lien: "/pieces/filtres", piece: "Filtre à huile" },
  { nom: "Moteur", image: photoRadiateur, lien: "/article/radiateur", piece: "Radiateur" },
  { nom: "Électricité", image: optiquePhare, lien: "/vehicule/classe-c", piece: "Optique de phare avant" },
  { nom: "Suspension", image: amortisseur, lien: "/vehicule/wrangler", piece: "Amortisseur avant" },
  { nom: "Outillage", image: photoExtracteurs, lien: "/article/extracteurs-volant", piece: "Coffret d’extracteurs de volant" },
];

export const EN_STOCK = [
  { ...PIECES.plaquettes, ref: "Réf. 04465-0D150 • Neuf" },
  { ...PIECES["filtre-huile"], ref: "Réf. HU 7019 z • Neuf" },
];

export const ETAPES = [
  { num: "01", titre: "Trouvez", texte: "Indiquez votre véhicule, une référence ou le nom de la pièce." },
  { num: "02", titre: "Vérifiez", texte: "Consultez les détails et confirmez la compatibilité avec le vendeur." },
  { num: "03", titre: "Rencontrez", texte: "Échangez directement et convenez ensemble de la suite." },
];

/**
 * Pièces montrées dans la vue éclatée de l'accueil mais qu'aucun vendeur ne propose
 * encore dans la démonstration : pas de prix ni d'annonce inventés, seulement une
 * photo de la vraie pièce (créditée) et l'alerte par SMS ou WhatsApp.
 */
export const PIECES_SANS_ANNONCE = {
  etrier: {
    id: "etrier",
    nom: "Étrier de frein",
    visuel: etrierFrein,
    alt: "Étrier de frein monté sur son disque, roue démontée",
    credit: {
      texte: "Photo : Tharish, Wikimedia Commons, licence CC BY-SA 3.0 (recadrée)",
      lien: "https://commons.wikimedia.org/wiki/File:Brake_caliper_honda_jazz.jpg",
    },
  },
  disque: {
    id: "disque",
    nom: "Disque de frein",
    visuel: disqueFrein,
    alt: "Disque de frein ventilé",
    credit: { texte: "Photo de démonstration des maquettes Pièces Faciles" },
  },
};

/**
 * Recherche par marque (démonstration).
 * Seuls trois modèles ont des pièces dans le catalogue : Toyota Corolla, Jeep Wrangler, Mercedes Classe C.
 * Les codes moteur sont des exemples à vérifier sur chaque véhicule.
 * Logos et photos : Wikimedia Commons, sous licence libre (voir credits-images.js).
 * Peugeot et Citroën : emblèmes fournis par l’équipe du projet (le sigle reste en secours).
 */
import logoAudi from "../assets/marques/audi.png";
import logoBmw from "../assets/marques/bmw.png";
import logoChevrolet from "../assets/marques/chevrolet.png";
import logoDacia from "../assets/marques/dacia.png";
import logoFiat from "../assets/marques/fiat.png";
import logoFord from "../assets/marques/ford.png";
import logoHonda from "../assets/marques/honda.png";
import logoHyundai from "../assets/marques/hyundai.png";
import logoJeep from "../assets/marques/jeep.png";
import logoKia from "../assets/marques/kia.png";
import logoMercedes from "../assets/marques/mercedes.png";
import logoMitsubishi from "../assets/marques/mitsubishi.png";
import logoNissan from "../assets/marques/nissan.png";
import logoOpel from "../assets/marques/opel.png";
import logoRenault from "../assets/marques/renault.png";
import logoSkoda from "../assets/marques/skoda.png";
import logoToyota from "../assets/marques/toyota.png";
import logoPeugeot from "../assets/marques/peugeot.png";
import logoCitroen from "../assets/marques/citroen.png";
import logoVolkswagen from "../assets/marques/volkswagen.png";
import photoM208 from "../assets/modeles/208.jpg";
import photoM301 from "../assets/modeles/301.jpg";
import photoAccent from "../assets/modeles/accent.jpg";
import photoAlmera from "../assets/modeles/almera.jpg";
import photoCElysee from "../assets/modeles/c-elysee.jpg";
import photoClasseC from "../assets/modeles/classe-c.jpg";
import photoClio from "../assets/modeles/clio.jpg";
import photoCorolla from "../assets/modeles/corolla.jpg";
import photoHilux from "../assets/modeles/hilux.jpg";
import photoL200 from "../assets/modeles/l200.jpg";
import photoLogan from "../assets/modeles/logan.jpg";
import photoPolo from "../assets/modeles/polo.jpg";
import photoRanger from "../assets/modeles/ranger.jpg";
import photoRio from "../assets/modeles/rio.jpg";
import photoWrangler from "../assets/modeles/wrangler.jpg";
import photoYaris from "../assets/modeles/yaris.jpg";
import photoSerie3 from "../assets/modeles/serie-3.jpg";
import photoA4 from "../assets/modeles/a4.jpg";
import photoCaptiva from "../assets/modeles/captiva.jpg";
import photoDuster from "../assets/modeles/duster.jpg";
import photoGrandePunto from "../assets/modeles/grande-punto.jpg";
import photoCrv from "../assets/modeles/cr-v.jpg";
import photoCorsa from "../assets/modeles/corsa.jpg";
import photoOctavia from "../assets/modeles/octavia.jpg";
import photoCorollaE140 from "../assets/modeles/corolla-e140.jpg";
import photoCorollaE210 from "../assets/modeles/corolla-e210.jpg";
import photoClio3 from "../assets/modeles/clio-3.jpg";
import photoClio5 from "../assets/modeles/clio-5.jpg";
import photoClasseCW204 from "../assets/modeles/classe-c-w204.jpg";

const annees = (de, a) => Array.from({ length: a - de + 1 }, (_, i) => String(de + i));

export const MARQUES = [
  {
    id: "toyota",
    nom: "Toyota",
    sigle: "TO", logo: logoToyota,
    modeles: [
      { id: "corolla-e140", nom: "Corolla", generation: "E140", photo: photoCorollaE140, annees: annees(2007, 2013), moteurs: ["1ZR-FE · 1.6 L essence", "1ND-TV · 1.4 L diesel"] },
      { id: "corolla", nom: "Corolla", generation: "E170", photo: photoCorolla, annees: annees(2014, 2018), moteurs: ["1ZR-FE · 1.6 L essence", "1ZR-FAE · 1.6 L essence"], lien: "/pieces", pieces: 2 },
      { id: "corolla-e210", nom: "Corolla", generation: "E210", photo: photoCorollaE210, annees: annees(2019, 2023), moteurs: ["2ZR-FXE · 1.8 L hybride", "M20A-FKS · 2.0 L essence"] },
      { id: "yaris", nom: "Yaris", photo: photoYaris, annees: annees(2012, 2016), moteurs: ["1KR-FE · 1.0 L essence", "1NR-FE · 1.3 L essence"] },
      { id: "hilux", nom: "Hilux", photo: photoHilux, annees: annees(2016, 2020), moteurs: ["2GD-FTV · 2.4 L diesel"] },
    ],
  },
  {
    id: "peugeot",
    nom: "Peugeot",
    sigle: "PE", logo: logoPeugeot,
    modeles: [
      { id: "301", nom: "301", photo: photoM301, annees: annees(2013, 2019), moteurs: ["EC5 · 1.6 L essence", "DV6 · 1.6 L diesel"] },
      { id: "208", nom: "208", photo: photoM208, annees: annees(2012, 2019), moteurs: ["EB2 · 1.2 L essence"] },
    ],
  },
  {
    id: "renault",
    nom: "Renault",
    sigle: "RE", logo: logoRenault,
    modeles: [
      { id: "clio-3", nom: "Clio", generation: "III", photo: photoClio3, annees: annees(2005, 2012), moteurs: ["D4F · 1.2 L essence", "K9K · 1.5 L diesel"] },
      { id: "clio", nom: "Clio", generation: "IV", photo: photoClio, annees: annees(2013, 2019), moteurs: ["H4Bt · 0.9 L essence", "K9K · 1.5 L diesel"] },
      { id: "clio-5", nom: "Clio", generation: "V", photo: photoClio5, annees: annees(2019, 2023), moteurs: ["H4D · 1.0 L essence", "K9K · 1.5 L diesel"] },
      { id: "logan", nom: "Logan", photo: photoLogan, annees: annees(2013, 2020), moteurs: ["K7M · 1.6 L essence"] },
    ],
  },
  { id: "hyundai", nom: "Hyundai", sigle: "HY", logo: logoHyundai, modeles: [{ id: "accent", nom: "Accent", photo: photoAccent, annees: annees(2011, 2017), moteurs: ["G4FA · 1.4 L essence"] }] },
  { id: "kia", nom: "Kia", sigle: "KI", logo: logoKia, modeles: [{ id: "rio", nom: "Rio", photo: photoRio, annees: annees(2012, 2017), moteurs: ["G4FA · 1.4 L essence"] }] },
  { id: "nissan", nom: "Nissan", sigle: "NI", logo: logoNissan, modeles: [{ id: "almera", nom: "Almera", photo: photoAlmera, annees: annees(2012, 2018), moteurs: ["HR15DE · 1.5 L essence"] }] },
  {
    id: "mercedes",
    nom: "Mercedes-Benz",
    sigle: "MB", logo: logoMercedes,
    modeles: [
      { id: "classe-c-w204", nom: "Classe C", generation: "W204", photo: photoClasseCW204, annees: annees(2007, 2014), moteurs: ["M271 · 1.8 L essence", "OM651 · 2.1 L diesel"] },
      { id: "classe-c", nom: "Classe C", generation: "W205", photo: photoClasseC, annees: annees(2014, 2020), moteurs: ["M274 · 2.0 L essence", "OM651 · 2.1 L diesel"], lien: "/vehicule/classe-c", pieces: 2, exemples: true },
    ],
  },
  { id: "mitsubishi", nom: "Mitsubishi", sigle: "MI", logo: logoMitsubishi, modeles: [{ id: "l200", nom: "L200", photo: photoL200, annees: annees(2015, 2020), moteurs: ["4N15 · 2.4 L diesel"] }] },
  { id: "ford", nom: "Ford", sigle: "FO", logo: logoFord, modeles: [{ id: "ranger", nom: "Ranger", photo: photoRanger, annees: annees(2012, 2018), moteurs: ["P5AT · 2.2 L diesel"] }] },
  { id: "volkswagen", nom: "Volkswagen", sigle: "VW", logo: logoVolkswagen, modeles: [{ id: "polo", nom: "Polo", photo: photoPolo, annees: annees(2010, 2017), moteurs: ["CGGB · 1.4 L essence"] }] },
  { id: "citroen", nom: "Citroën", sigle: "CI", logo: logoCitroen, modeles: [{ id: "c-elysee", nom: "C-Elysée", photo: photoCElysee, annees: annees(2013, 2020), moteurs: ["EC5 · 1.6 L essence"] }] },
  {
    id: "jeep",
    nom: "Jeep",
    sigle: "JE", logo: logoJeep,
    modeles: [{ id: "wrangler", nom: "Wrangler", photo: photoWrangler, annees: annees(2011, 2018), moteurs: ["Pentastar · 3.6 L essence"], lien: "/vehicule/wrangler", pieces: 2, exemples: true }],
  },
  { id: "bmw", nom: "BMW", sigle: "BM", logo: logoBmw, modeles: [{ id: "serie-3", nom: "Série 3", photo: photoSerie3, annees: annees(2012, 2019), moteurs: ["N20B20 · 2.0 L essence", "N47D20 · 2.0 L diesel"] }] },
  { id: "audi", nom: "Audi", sigle: "AU", logo: logoAudi, modeles: [{ id: "a4", nom: "A4", photo: photoA4, annees: annees(2008, 2015), moteurs: ["CDNC · 2.0 L essence", "CAGA · 2.0 L diesel"] }] },
  { id: "chevrolet", nom: "Chevrolet", sigle: "CH", logo: logoChevrolet, modeles: [{ id: "captiva", nom: "Captiva", photo: photoCaptiva, annees: annees(2011, 2018), moteurs: ["Z22D1 · 2.2 L diesel", "A24XE · 2.4 L essence"] }] },
  { id: "dacia", nom: "Dacia", sigle: "DA", logo: logoDacia, modeles: [{ id: "duster", nom: "Duster", photo: photoDuster, annees: annees(2010, 2017), moteurs: ["K9K · 1.5 L diesel", "H4M · 1.6 L essence"] }] },
  { id: "fiat", nom: "Fiat", sigle: "FI", logo: logoFiat, modeles: [{ id: "grande-punto", nom: "Grande Punto", photo: photoGrandePunto, annees: annees(2006, 2012), moteurs: ["350A1000 · 1.4 L essence", "199A2000 · 1.3 L diesel"] }] },
  { id: "honda", nom: "Honda", sigle: "HO", logo: logoHonda, modeles: [{ id: "cr-v", nom: "CR-V", photo: photoCrv, annees: annees(2007, 2011), moteurs: ["R20A2 · 2.0 L essence", "K24Z1 · 2.4 L essence"] }] },
  { id: "opel", nom: "Opel", sigle: "OP", logo: logoOpel, modeles: [{ id: "corsa", nom: "Corsa", photo: photoCorsa, annees: annees(2006, 2014), moteurs: ["Z12XEP · 1.2 L essence", "Z13DTH · 1.3 L diesel"] }] },
  { id: "skoda", nom: "Skoda", sigle: "SK", logo: logoSkoda, modeles: [{ id: "octavia", nom: "Octavia", photo: photoOctavia, annees: annees(2004, 2013), moteurs: ["BSE · 1.6 L essence", "BKC · 1.9 L diesel"] }] },
];

/** Marques populaires (dans cet ordre), puis toutes les marques par ordre alphabétique. */
export const POPULAIRES = ["toyota", "peugeot", "renault", "citroen", "volkswagen", "mercedes", "bmw", "hyundai"].map((id) => MARQUES.find((m) => m.id === id));
export const TOUTES = [...MARQUES].sort((a, b) => a.nom.localeCompare(b.nom, "fr"));

/** Nom affiché d'un modèle, avec sa génération quand il en a plusieurs (ex. « Corolla E210 »). */
export const libelleModele = (mo) => (mo.generation ? `${mo.nom} ${mo.generation}` : mo.nom);

/** Toutes les années couvertes par les modèles d'une marque, par ordre chronologique. */
export const anneesMarque = (m) => [...new Set(m.modeles.flatMap((mo) => mo.annees))].sort((a, b) => a - b);

/** Nombre de modèles différents (les générations d'un même modèle comptent pour un). */
export const nbModeles = (m) => new Set(m.modeles.map((mo) => mo.nom)).size;

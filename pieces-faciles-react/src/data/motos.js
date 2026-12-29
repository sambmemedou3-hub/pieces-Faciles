/**
 * Recherche moto par marque (démonstration).
 * Aucune annonce moto n'existe encore dans le catalogue : aucun modèle ne mène à des pièces compatibles.
 * Années et cylindrées : exemples à vérifier sur la carte grise.
 * Logos et photos : Wikimedia Commons, sous licence libre (voir credits-moto.js).
 * TVS et Haojue n'ont pas de logo libre retenu : un sigle les remplace.
 */
import logoYamaha from "../assets/motos/logos/yamaha.png";
import logoHonda from "../assets/motos/logos/honda.png";
import logoSuzuki from "../assets/motos/logos/suzuki.png";
import logoKawasaki from "../assets/motos/logos/kawasaki.png";
import logoBajaj from "../assets/motos/logos/bajaj.png";
import logoKtm from "../assets/motos/logos/ktm.png";
import logoPiaggio from "../assets/motos/logos/piaggio.png";
import logoVespa from "../assets/motos/logos/vespa.png";
import logoRoyalEnfield from "../assets/motos/logos/royal-enfield.png";
import logoDucati from "../assets/motos/logos/ducati.png";
import photoCrypton from "../assets/motos/modeles/crypton.jpg";
import photoDt125 from "../assets/motos/modeles/dt125.jpg";
import photoCg125 from "../assets/motos/modeles/cg125.jpg";
import photoGn125 from "../assets/motos/modeles/gn125.jpg";
import photoBoxer from "../assets/motos/modeles/boxer.jpg";
import photoApache from "../assets/motos/modeles/apache.jpg";
import photoDuke from "../assets/motos/modeles/duke.jpg";
import photoNinja from "../assets/motos/modeles/ninja.jpg";
import photoHaojue from "../assets/motos/modeles/haojue.jpg";
import photoMonster from "../assets/motos/modeles/monster.jpg";
import photoClassic from "../assets/motos/modeles/classic.jpg";
import photoLiberty from "../assets/motos/modeles/liberty.jpg";
import pieceplaquettes from "../assets/motos/pieces/plaquettes.jpg";
import pieceChaine from "../assets/motos/pieces/chaine.jpg";
import piecePignon from "../assets/motos/pieces/pignon.jpg";
import pieceBougie from "../assets/motos/pieces/bougie.jpg";
import pieceFiltreAir from "../assets/motos/pieces/filtre-air.jpg";
import pieceEmbrayage from "../assets/motos/pieces/embrayage.jpg";
import piecePneu from "../assets/motos/pieces/pneu.jpg";
import pieceBatterie from "../assets/motos/pieces/batterie.jpg";
import pieceRetroviseur from "../assets/motos/pieces/retroviseur.jpg";

const annees = (de, a) => Array.from({ length: a - de + 1 }, (_, i) => String(de + i));
const m = (id, nom, photo, de, a, cylindrees) => ({ id, nom, photo, annees: annees(de, a), moteurs: cylindrees });

export const MARQUES_MOTO = [
  { id: "yamaha", nom: "Yamaha", sigle: "YA", logo: logoYamaha, modeles: [m("crypton", "Crypton", photoCrypton, 2010, 2018, ["110 cm³ · 4 temps"]), m("dt125", "DT 125", photoDt125, 2004, 2007, ["125 cm³ · 2 temps"])] },
  { id: "honda", nom: "Honda", sigle: "HO", logo: logoHonda, modeles: [m("cg125", "CG 125", photoCg125, 2008, 2018, ["125 cm³ · 4 temps"])] },
  { id: "suzuki", nom: "Suzuki", sigle: "SU", logo: logoSuzuki, modeles: [m("gn125", "GN 125", photoGn125, 2008, 2018, ["125 cm³ · 4 temps"])] },
  { id: "bajaj", nom: "Bajaj", sigle: "BA", logo: logoBajaj, modeles: [m("boxer", "Boxer", photoBoxer, 2015, 2022, ["100 cm³ · 4 temps", "150 cm³ · 4 temps"])] },
  { id: "tvs", nom: "TVS", sigle: "TVS", modeles: [m("apache", "Apache RTR", photoApache, 2016, 2022, ["160 cm³ · 4 temps", "200 cm³ · 4 temps"])] },
  { id: "haojue", nom: "Haojue", sigle: "HJ", modeles: [m("haojue-125", "Routière 125", photoHaojue, 2015, 2022, ["125 cm³ · 4 temps"])] },
  { id: "kawasaki", nom: "Kawasaki", sigle: "KA", logo: logoKawasaki, modeles: [m("ninja", "Ninja 400", photoNinja, 2018, 2023, ["399 cm³ · bicylindre"])] },
  { id: "ktm", nom: "KTM", sigle: "KT", logo: logoKtm, modeles: [m("duke", "390 Duke", photoDuke, 2017, 2023, ["373 cm³ · monocylindre"])] },
  { id: "piaggio", nom: "Piaggio", sigle: "PI", logo: logoPiaggio, modeles: [m("liberty", "Liberty 125", photoLiberty, 2010, 2020, ["125 cm³ · 4 temps"])] },
  { id: "royal-enfield", nom: "Royal Enfield", sigle: "RE", logo: logoRoyalEnfield, modeles: [m("classic", "Classic 350", photoClassic, 2012, 2020, ["346 cm³ · monocylindre"])] },
  { id: "ducati", nom: "Ducati", sigle: "DU", logo: logoDucati, modeles: [m("monster", "Monster 821", photoMonster, 2015, 2020, ["821 cm³ · bicylindre"])] },
  { id: "vespa", nom: "Vespa", sigle: "VE", logo: logoVespa, modeles: [] },
];

/** Marques moto populaires (dans cet ordre), puis toutes par ordre alphabétique. */
export const POPULAIRES_MOTO = ["yamaha", "honda", "suzuki", "bajaj", "tvs", "haojue", "kawasaki", "ktm"].map((id) => MARQUES_MOTO.find((x) => x.id === id));
export const TOUTES_MOTO = [...MARQUES_MOTO].sort((a, b) => a.nom.localeCompare(b.nom, "fr"));

/** Pièces détachées moto courantes : photos d'exemple, aucune compatibilité affirmée. */
export const PIECES_MOTO = [
  { id: "plaquettes", nom: "Plaquettes de frein", categorie: "Freinage", photo: pieceplaquettes, conseil: "Comparez la forme et l’épaisseur avec les anciennes." },
  { id: "chaine", nom: "Kit chaîne", categorie: "Transmission", photo: pieceChaine, conseil: "Vérifiez le pas de la chaîne et le nombre de maillons." },
  { id: "pignon", nom: "Pignon de sortie de boîte", categorie: "Transmission", photo: piecePignon, conseil: "Vérifiez le nombre de dents et les cannelures." },
  { id: "bougie", nom: "Bougie d’allumage", categorie: "Allumage", photo: pieceBougie, conseil: "La référence est gravée sur l’ancienne bougie." },
  { id: "filtre-air", nom: "Filtre à air", categorie: "Admission", photo: pieceFiltreAir, conseil: "Comparez la forme et les dimensions avec l’ancien filtre." },
  { id: "embrayage", nom: "Embrayage", categorie: "Transmission", photo: pieceEmbrayage, conseil: "Le nombre de disques dépend du moteur : vérifiez avec l’ancien." },
  { id: "pneu", nom: "Pneu", categorie: "Roues", photo: piecePneu, conseil: "Les dimensions sont écrites sur le flanc du pneu." },
  { id: "batterie", nom: "Batterie", categorie: "Électricité", photo: pieceBatterie, conseil: "Vérifiez la tension, la capacité et la position des bornes." },
  { id: "retroviseur", nom: "Rétroviseur", categorie: "Équipement", photo: pieceRetroviseur, conseil: "Vérifiez le pas de vis de la fixation." },
];

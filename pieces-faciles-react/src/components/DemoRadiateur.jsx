import DemoAnimee from "./DemoAnimee.jsx";

/**
 * Démo animée « Vérifier et remplacer un radiateur » (vue de face, simplifiée).
 * Animation d'illustration, pas une vidéo réelle : l'ordre exact dépend du véhicule.
 */
const ETAPES = [
  { titre: "Attendez que le moteur refroidisse", texte: "N’ouvrez jamais le bouchon moteur chaud : le liquide sous pression peut brûler." },
  { titre: "Vidangez le liquide", texte: "Placez un bac sous le robinet de vidange, puis ouvrez le bouchon pour que le liquide s’écoule." },
  { titre: "Débranchez durites et fixations", texte: "Retirez la durite haute, la durite basse et les fixations du radiateur." },
  { titre: "Comparez avec la pièce neuve", texte: "Mêmes dimensions, même position des raccords, mêmes points de fixation : sinon, ne montez pas." },
  { titre: "Remontez, remplissez, purgez", texte: "Rebranchez tout, remplissez avec le liquide prévu, puis purgez l’air et contrôlez le niveau." },
];

export default function DemoRadiateur() {
  return (
    <DemoAnimee
      etapes={ETAPES}
      securite="Moteur froid uniquement. Le liquide de refroidissement est toxique : récupérez-le et ne le jetez pas dans la nature."
      note="Animation d’illustration avec un radiateur de refroidissement moteur, pas une vidéo réelle. Le type exact de la pièce reste à préciser."
    >
      <defs>
        <pattern id="pf-ailettes" width="8" height="10" patternUnits="userSpaceOnUse">
          <rect width="8" height="10" fill="#b9bcc8" />
          <path d="M0 5 H8" stroke="#7d8090" strokeWidth="2" />
        </pattern>
      </defs>

      {/* Moteur (fixe) */}
      <rect x="500" y="90" width="130" height="200" rx="12" className="pf-demo-carter" />
      <text x="522" y="120" className="pf-demo-legende">Moteur</text>

      {/* Radiateur en place */}
      <g className="pf-rad-ancien">
        <rect x="190" y="90" width="250" height="190" rx="8" fill="url(#pf-ailettes)" stroke="#4a4a5c" strokeWidth="3" />
        <rect className="pf-rad-chaleur" x="190" y="90" width="250" height="190" rx="8" />
        <rect className="pf-rad-niveau" x="196" y="96" width="238" height="178" rx="4" />
        <rect x="246" y="70" width="36" height="20" rx="4" className="pf-demo-piece" />
        <text x="196" y="306" className="pf-demo-legende">Radiateur</text>
        <circle className="pf-rad-fixation" cx="200" cy="100" r="7" />
        <circle className="pf-rad-fixation" cx="430" cy="100" r="7" />
        <circle className="pf-rad-fixation" cx="200" cy="270" r="7" />
        <circle className="pf-rad-fixation" cx="430" cy="270" r="7" />
        <rect x="200" y="280" width="16" height="14" className="pf-demo-piece" />
      </g>

      {/* Durites */}
      <path className="pf-rad-durite pf-rad-durite--haute" d="M440 112 C470 112 470 140 500 140" />
      <path className="pf-rad-durite pf-rad-durite--basse" d="M440 258 C470 258 470 240 500 240" />

      {/* Thermomètre (étape 1) */}
      <g className="pf-rad-thermo">
        <rect x="120" y="96" width="16" height="96" rx="8" fill="#fff" stroke="#4a4a5c" strokeWidth="2" />
        <circle cx="128" cy="204" r="16" className="pf-rad-thermo__bulbe" />
        <rect x="123" y="110" width="10" height="90" className="pf-rad-thermo__colonne" />
      </g>

      {/* Vidange (étape 2) */}
      <g className="pf-rad-vidange">
        <circle className="pf-rad-goutte" cx="208" cy="304" r="5" />
        <circle className="pf-rad-goutte pf-rad-goutte--2" cx="208" cy="304" r="5" />
        <rect x="160" y="316" width="100" height="34" rx="6" fill="#fff" stroke="#4a4a5c" strokeWidth="2" />
        <rect className="pf-rad-bac" x="163" y="320" width="94" height="27" rx="4" />
      </g>

      {/* Pièce neuve à comparer (étape 4) */}
      <g className="pf-rad-neuf">
        <rect x="190" y="90" width="250" height="190" rx="8" className="pf-rad-neuf__contour" />
        <path className="pf-rad-ok" d="M428 104 l8 8 l14 -16" />
        <path className="pf-rad-ok" d="M428 250 l8 8 l14 -16" />
        <path className="pf-rad-ok" d="M182 92 l8 8 l14 -16" />
        <path className="pf-rad-ok" d="M182 262 l8 8 l14 -16" />
        <text x="300" y="306" className="pf-demo-legende pf-demo-legende--ok">Pièce neuve</text>
      </g>

      {/* Remplissage et purge (étape 5) */}
      <g className="pf-rad-purge">
        <circle className="pf-rad-bulle" cx="300" cy="240" r="6" />
        <circle className="pf-rad-bulle pf-rad-bulle--2" cx="360" cy="250" r="5" />
      </g>

    </DemoAnimee>
  );
}

import DemoAnimee from "./DemoAnimee.jsx";

/**
 * Démo animée « Comment utiliser un extracteur de volant » (vue de côté).
 * Animation d'illustration, pas une vidéo réelle : le geste exact dépend du véhicule
 * et de la notice du fabricant de l'outil.
 */
const ETAPES = [
  { titre: "Retirez l’écrou du volant", texte: "Moteur froid. Bloquez le volant et dévissez l’écrou central." },
  { titre: "Choisissez le bon embout", texte: "Même diamètre et même pas que le filetage du volant. Certains volants ont un pas à gauche." },
  { titre: "Vissez l’embout à fond", texte: "À la main d’abord, sur toute la longueur du filetage, pour ne pas l’abîmer." },
  { titre: "Serrez la vis centrale", texte: "Tenez l’embout avec une clé et serrez la vis : elle pousse sur le bout de l’axe." },
  { titre: "Le volant se décolle", texte: "Il se libère d’un coup. Retirez-le sans perdre la clavette, s’il y en a une." },
];

export default function DemoExtracteur() {
  return (
    <DemoAnimee
      etapes={ETAPES}
      securite="Ne frappez jamais le volant pour le décoller. Suivez la notice de l’outil et celle du véhicule."
      note="Animation d’illustration, pas une vidéo réelle. La vidéo du vendeur pourra la remplacer."
    >
          <defs>
            <pattern id="pf-filet" width="6" height="8" patternUnits="userSpaceOnUse">
              <rect width="6" height="8" fill="#2b2b33" />
              <path d="M0 8 L6 0" stroke="#6b6b78" strokeWidth="1.6" />
            </pattern>
            <linearGradient id="pf-metal" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#d9d9e0" />
              <stop offset=".5" stopColor="#9c9ca8" />
              <stop offset="1" stopColor="#cfcfd8" />
            </linearGradient>
          </defs>

          {/* Carter moteur et axe (fixes) */}
          <rect x="0" y="40" width="170" height="280" rx="10" className="pf-demo-carter" />
          <text x="22" y="72" className="pf-demo-legende">Moteur</text>
          <rect x="160" y="168" width="200" height="24" fill="url(#pf-metal)" />
          <text x="184" y="214" className="pf-demo-legende">Axe</text>

          {/* Volant (glisse vers la droite à la fin) */}
          <g className="pf-demo-volant">
            <rect x="262" y="50" width="34" height="260" rx="8" className="pf-demo-volant__disque" />
            <rect x="250" y="128" width="96" height="104" rx="10" className="pf-demo-volant__moyeu" />
            <rect x="300" y="150" width="46" height="60" fill="url(#pf-filet)" opacity=".55" />
            <text x="250" y="40" className="pf-demo-legende">Volant</text>
          </g>

          {/* Écrou (étape 1) */}
          <g className="pf-demo-ecrou">
            <rect x="352" y="160" width="26" height="40" rx="3" className="pf-demo-piece" />
          </g>

          {/* Embouts proposés (étape 2) */}
          <g className="pf-demo-choix">
            <rect x="420" y="250" width="40" height="40" rx="4" className="pf-demo-embout-faux" />
            <rect x="476" y="246" width="48" height="48" rx="4" className="pf-demo-embout-bon" />
            <rect x="540" y="254" width="32" height="32" rx="4" className="pf-demo-embout-faux" />
            <text x="470" y="316" className="pf-demo-legende pf-demo-legende--ok">Bon filetage</text>
          </g>

          {/* Extracteur : embout + vis centrale (étapes 3 à 5) */}
          <g className="pf-demo-extracteur">
            <g className="pf-demo-embout">
              <rect x="346" y="146" width="44" height="68" fill="url(#pf-filet)" />
              <rect x="390" y="136" width="62" height="88" rx="6" className="pf-demo-piece" />
            </g>
            <g className="pf-demo-vis">
              <rect x="362" y="172" width="170" height="16" fill="url(#pf-filet)" />
              <rect x="532" y="158" width="34" height="44" rx="4" className="pf-demo-piece" />
            </g>
            <g className="pf-demo-cle">
              <rect x="543" y="200" width="12" height="80" rx="6" className="pf-demo-cle__manche" />
              <circle cx="549" cy="180" r="24" className="pf-demo-cle__tete" />
            </g>
          </g>

          {/* Flèches de geste */}
          <path className="pf-demo-fleche pf-demo-fleche--sortie" d="M392 120 h60 m-12 -10 l12 10 l-12 10" />
          <path className="pf-demo-fleche pf-demo-fleche--entree" d="M520 120 h-60 m12 -10 l-12 10 l12 10" />
          <path className="pf-demo-fleche pf-demo-fleche--volant" d="M282 336 h80 m-12 -10 l12 10 l-12 10" />
    </DemoAnimee>
  );
}

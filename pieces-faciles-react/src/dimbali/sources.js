/**
 * Sources de Dimbali : il ne répond qu'à partir de ces trois bases.
 * Rien ici ne vient de la « mémoire » d'un modèle : si une question n'y trouve pas de réponse,
 * Dimbali le dit et propose un humain.
 *
 * Données de démonstration. En production, ces tables viennent de la base du site
 * (déclarations vendeurs, contrôles des mécaniciens partenaires).
 */

/**
 * Table référence ↔ véhicule.
 * statut : "verifiee" (contrôlée par un mécanicien partenaire, avec date de validation)
 *          ou "declaree" (déclaration vendeur, pas encore vérifiée).
 * Dimbali n'affirme une compatibilité que pour une ligne "verifiee".
 */
export const TABLE_COMPAT = [
  {
    id: "TR-0001",
    ref: "04465-0D150",
    piece: "Plaquettes de frein avant",
    marque: "Toyota",
    modele: "Corolla",
    de: 2014,
    a: 2018,
    motorisation: null,
    statut: "declaree",
    origine: "Déclaration vendeur · Auto Pièces Dakar",
    declareeLe: "2026-05-10",
    valideeLe: null,
  },
  {
    id: "TR-0002",
    ref: "HU7019z",
    piece: "Filtre à huile",
    marque: "Toyota",
    modele: "Corolla",
    de: null,
    a: null,
    motorisation: "Essence",
    statut: "declaree",
    origine: "Déclaration vendeur · Auto Pièces Dakar",
    declareeLe: "2026-05-10",
    valideeLe: null,
  },
  {
    // Ligne fictive (maquette « Voir un exemple compatible ») : montre une compatibilité vérifiée.
    id: "TR-DEMO",
    ref: "DEMO-160",
    piece: "Pièce de démonstration",
    marque: "Fara",
    modele: "S1",
    de: 2020,
    a: 2020,
    motorisation: "1.6",
    statut: "verifiee",
    origine: "Exemple fictif · contrôle mécanicien partenaire",
    declareeLe: "2026-03-28",
    valideeLe: "2026-04-02",
    fictif: true,
  },
];

/** Pièces que Dimbali sait reconnaître dans une question (mots normalisés, sans accents). */
export const PIECES_CONNUES = [
  { piece: "Plaquettes de frein avant", mots: ["plaquette", "plaquettes", "frein", "freins", "fereng", "feraŋ"] },
  { piece: "Filtre à huile", mots: ["filtre a huile", "filtre huile", "filtre a l huile", "filtre", "diwlin"] },
  // Pièces reconnues mais absentes de la table : Dimbali dit qu'il n'a pas de donnée.
  { piece: "Amortisseur", mots: ["amortisseur", "amortisseurs"] },
  { piece: "Disque de frein", mots: ["disque", "disques"] },
  { piece: "Radiateur", mots: ["radiateur"] },
  { piece: "Filtre d’habitacle", mots: ["habitacle", "filtre habitacle", "filtre d habitacle"] },
  { piece: "Optique de phare", mots: ["phare", "optique"] },
  { piece: "Batterie", mots: ["batterie"] },
  { piece: "Courroie", mots: ["courroie"] },
  { piece: "Embrayage", mots: ["embrayage"] },
  { piece: "Extracteur de volant", mots: ["extracteur"] },
];

/** Véhicules reconnus (mots normalisés). */
export const VEHICULES_CONNUS = [
  { marque: "Toyota", modele: "Corolla", mots: ["corolla"] },
  { marque: "Jeep", modele: "Wrangler", mots: ["wrangler", "jeep"] },
  { marque: "Mercedes", modele: "Classe C", mots: ["classe c", "mercedes"] },
  { marque: "Fara", modele: "S1", mots: ["fara", "s1"] },
];

/**
 * Glossaire validé des termes techniques : Dimbali emploie toujours ces mots.
 * statutWolof : "a-valider" tant qu'un locuteur natif (idéalement un mécanicien) n'a pas relu.
 */
export const GLOSSAIRE = [
  {
    id: "reference",
    mots: ["reference", "ref", "referaas"],
    fr: { terme: "Référence", definition: "Numéro inscrit sur la pièce ou sur son emballage. Il sert à retrouver la même pièce." },
    wo: { terme: "Referaas", definition: "Nimero bi ñu bind ci pjes bi walla ci paketam. Ci lañuy gise pjes bu mel ni moom." },
    statutWolof: "a-valider",
  },
  {
    id: "oe",
    mots: ["oe", "numero oe", "nimero oe", "numero d origine"],
    fr: { terme: "Numéro OE", definition: "Numéro d’origine donné par le constructeur du véhicule. Une pièce équivalente se rattache à ce numéro." },
    wo: { terme: "Nimero OE", definition: "Nimero bu njëkk bi usin bi defar oto bi jox pjes bi. Pjes bu wuutu, ci nimero bii lañu koy lëkkale." },
    statutWolof: "a-valider",
  },
  {
    id: "vin",
    mots: ["vin", "chassis", "numero de chassis", "saasi"],
    fr: { terme: "VIN", definition: "Numéro de châssis à 17 caractères. Il figure sur la carte grise." },
    wo: { terme: "VIN (nimero saasi)", definition: "Nimero saasi bu am 17 araf ak lim. Mu ngi ci kart gris bi." },
    statutWolof: "a-valider",
  },
  {
    id: "motorisation",
    mots: ["motorisation", "moteur", "motëer", "moteer", "moter"],
    fr: { terme: "Motorisation", definition: "Type de moteur : carburant (essence ou diesel), cylindrée et code moteur." },
    wo: { terme: "Motëer", definition: "Xeetu motëer bi : esaans walla gasoil, ni mu mag, ak kod motëer bi." },
    statutWolof: "a-valider",
  },
  {
    id: "cylindree",
    mots: ["cylindree", "cylindre", "cm3"],
    fr: { terme: "Cylindrée", definition: "Taille du moteur, en litres ou en cm³ (par exemple 1.6 L)." },
    wo: { terme: "Tollu motëer", definition: "Ni motëer bi mag, ci litar walla cm³ (misaal 1.6 L)." },
    statutWolof: "a-valider",
  },
  {
    id: "code-moteur",
    mots: ["code moteur", "kod moteer", "kod motëer"],
    fr: { terme: "Code moteur", definition: "Code du moteur (par exemple 1ZR-FE). Il figure souvent sur la carte grise ou sur le bloc moteur." },
    wo: { terme: "Kod motëer", definition: "Kodu motëer bi (misaal 1ZR-FE). Ci kart gris bi walla ci bloc motëer bi lañu koy faral di gis." },
    statutWolof: "a-valider",
  },
  {
    id: "carte-grise",
    mots: ["carte grise", "kart gris", "cartegrise"],
    fr: { terme: "Carte grise", definition: "Document du véhicule : marque, modèle, année et VIN. Ne l’envoyez pas en photo dans la conversation." },
    wo: { terme: "Kart gris", definition: "Kayitu oto bi : mark, modeel, at ak VIN. Bul ko yónnee ci nataal ci waxtaan wi." },
    statutWolof: "a-valider",
  },
  {
    id: "compatibilite",
    mots: ["compatibilite", "compatible", "deppoo"],
    fr: { terme: "Compatibilité", definition: "Le fait qu’une pièce convienne à un véhicule précis. Elle est « vérifiée » seulement après contrôle par un mécanicien partenaire." },
    wo: { terme: "Dëppoo", definition: "Ndax pjes bi dëppoo na ak benn oto. « Seetal nañu ko » ginnaaw bu mekanisiyeŋ bu nuy liggéeyandoo seetalee ko rekk." },
    statutWolof: "a-valider",
  },
  {
    id: "equivalent",
    mots: ["adaptable", "equivalent", "equivalente", "rechange", "wuutu"],
    fr: { terme: "Pièce équivalente", definition: "Pièce d’une autre marque qui remplace la pièce d’origine. Indiquez le numéro OE d’origine pour la vérifier." },
    wo: { terme: "Pjes bu wuutu", definition: "Pjes bu beneen mark bu wuutu pjes bu njëkk bi. Bindal nimero OE bu njëkk bi ngir ñu seetal ko." },
    statutWolof: "a-valider",
  },
];

/** FAQ : questions fréquentes, avec réponses écrites et relues. */
export const FAQ = [
  {
    id: "ref-inconnue",
    mots: ["connais pas", "connait pas", "sais pas", "pas la ref", "pas de ref", "sans ref", "pas ma ref", "pas la reference", "xawma", "xamuma", "amuma referaas", "amuma ref"],
    action: "vehicule",
    fr: { titre: "Sans référence", texte: "Pas de souci. Indiquez votre véhicule (marque, modèle, année, motorisation), ou envoyez une photo de la pièce au vendeur." },
    wo: { titre: "Amuloo referaas", texte: "Amul solo. Waxal sa oto (mark, modeel, at, motëer), walla yónneel jaaykat bi nataalu pjes bi." },
  },
  {
    id: "annee",
    mots: ["quelle annee", "trouver l annee", "l annee de", "annee de ma", "at mi", "fan laa gis at"],
    fr: { titre: "Trouver l’année", texte: "L’année figure sur la carte grise. Le vendeur confirmera ensuite la référence exacte." },
    wo: { titre: "Gis at mi", texte: "At mi mu ngi ci kart gris bi. Jaaykat bi dina dëggal referaas bi ci topp." },
  },
  {
    id: "paiement",
    mots: ["payer", "paye", "paiement", "wave", "orange money", "especes", "fey", "xaalis"],
    fr: { titre: "Paiement", texte: "Vous payez après la confirmation du vendeur : Wave, Orange Money ou espèces. Dimbali ne prend aucun paiement." },
    wo: { titre: "Fey", texte: "Danga fey ginnaaw bu jaaykat bi dëggalee : Wave, Orange Money walla xaalis ci loxo. Dimbali du jël benn fey." },
  },
  {
    id: "livraison",
    mots: ["livr", "livraison", "livrez", "livrer", "yobbu", "yobbante", "retrait"],
    fr: { titre: "Livraison", texte: "Livraison ou retrait en boutique, à convenir avec le vendeur. Les frais de livraison sont à confirmer avec lui." },
    wo: { titre: "Yobbante", texte: "Yobbante walla jëli ko ci bitig bi, ak jaaykat bi ngeen koy dëggoo. Njëgu yobbante, ak moom ngay ko dëggal." },
  },
  {
    id: "retour",
    mots: ["retour", "retourner", "rembours", "convient pas", "delloo", "dëppoowul", "deppoowul"],
    fr: { titre: "Retour", texte: "Si la pièce reçue ne convient pas, demandez un retour depuis « Mes commandes ». Le vendeur vous indiquera la marche à suivre." },
    wo: { titre: "Delloo", texte: "Su pjes bi nga jot dëppoowul, laajal delloo ko ci « Samay komand ». Jaaykat bi dina la wax li ngay def." },
  },
  {
    id: "diagnostic",
    mots: ["panne", "bruit", "diagnostic", "voyant", "fume", "chauffe", "yaqu", "coow"],
    action: "humain",
    fr: { titre: "Pas de diagnostic", texte: "Je ne fais pas de diagnostic. Un mécanicien partenaire peut regarder votre véhicule." },
    wo: { titre: "Duma saytu oto", texte: "Duma saytu sa oto. Mekanisiyeŋ bu nuy liggéeyandoo mën na ko xool." },
  },
  {
    id: "contact",
    mots: ["appeler le vendeur", "numero du vendeur", "contacter le vendeur", "woo jaaykat", "nimero jaaykat"],
    fr: { titre: "Contacter le vendeur", texte: "Sur la fiche de la pièce, touchez « Voir le numéro » ou « Faire une demande »." },
    wo: { titre: "Jokkoo ak jaaykat bi", texte: "Ci xëtu pjes bi, bësal « Xool nimero bi » walla « Def benn laaj »." },
  },
  {
    id: "commande",
    mots: ["commander", "acheter", "jend", "komande"],
    fr: { titre: "Commander", texte: "Depuis la fiche de la pièce, touchez « Faire une demande ». Le vendeur confirme d’abord la disponibilité. Dimbali ne passe pas de commande." },
    wo: { titre: "Komande", texte: "Ci xëtu pjes bi, bësal « Def benn laaj ». Jaaykat bi dina dëggal ba jëkk ndax am na. Dimbali du komande." },
  },
];

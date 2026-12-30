import { useEffect, useState } from "react";
import Button from "./Button.jsx";
import { navigate } from "../router.js";
import { majSession } from "../session.js";
import { MARQUES, POPULAIRES, TOUTES, libelleModele, anneesMarque, nbModeles } from "../data/marques.js";
import { MARQUES_MOTO, POPULAIRES_MOTO, TOUTES_MOTO } from "../data/motos.js";
import PiecesMoto from "./PiecesMoto.jsx";
import { CLE_PRESELECTION } from "./MarquesAccueil.jsx";
import { CREDITS_LOGOS, CREDITS_PHOTOS } from "../data/credits-images.js";
import { CREDITS_MOTO } from "../data/credits-moto.js";

const sansAccent = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

/** Données et libellés propres à chaque type de véhicule. */
const CONFIG = {
  voiture: {
    marques: MARQUES,
    populaires: POPULAIRES,
    toutes: TOUTES,
    placeholder: "Rechercher une marque · Ex. : Toyota",
    etapeMoteur: "3. Moteur",
    inconnu: "Je ne connais pas le code",
    aideMoteur: "Codes d’exemple pour la démo. Le code exact figure sur la carte grise ou sur le bloc moteur.",
    sansMoteur: "Sans code moteur, demandez au vendeur de confirmer la pièce.",
  },
  moto: {
    marques: MARQUES_MOTO,
    populaires: POPULAIRES_MOTO,
    toutes: TOUTES_MOTO,
    placeholder: "Rechercher une marque · Ex. : Yamaha",
    etapeMoteur: "3. Cylindrée",
    inconnu: "Je ne connais pas la cylindrée",
    aideMoteur: "Cylindrées d’exemple pour la démo. La cylindrée figure sur la carte grise.",
    sansMoteur: "Sans la cylindrée, demandez au vendeur de confirmer la pièce.",
  },
};

/** Type de véhicule choisi sur l'accueil, s'il y en a un (sans effacer la présélection). */
export function typePreselectionne() {
  try {
    return JSON.parse(sessionStorage.getItem(CLE_PRESELECTION) || "null")?.type || null;
  } catch {
    return null;
  }
}

/** Marque et modèle choisis sur l'accueil (effacés après l'affichage). */
function lirePreselection(type) {
  try {
    const p = JSON.parse(sessionStorage.getItem(CLE_PRESELECTION) || "null");
    if (!p || (p.type || "voiture") !== type) return null;
    const marque = CONFIG[type].marques.find((m) => m.id === p.marque);
    const modele = marque?.modeles.find((mo) => mo.id === p.modele) || null;
    const annee = modele && modele.annees.includes(String(p.annee)) ? String(p.annee) : "";
    return marque ? { marque, modele, annee } : null;
  } catch {
    return null;
  }
}

/**
 * Recherche du véhicule par marque : marque → année → modèles de cette année (génération et photo) → moteur.
 * Sans donnée pour un modèle, on le dit : aucune pièce n'est proposée comme compatible.
 */
export default function ChoixParMarque({ onSaisieManuelle, type = "voiture" }) {
  const cfg = CONFIG[type];
  const { populaires: POP, toutes: TOUS, inconnu: INCONNU } = cfg;
  const [preselection] = useState(() => lirePreselection(type));
  useEffect(() => {
    try {
      sessionStorage.removeItem(CLE_PRESELECTION);
    } catch {
      // stockage indisponible : rien à effacer
    }
  }, []);
  const [filtre, setFiltre] = useState("");
  const [toutes, setToutes] = useState(false);
  const [marque, setMarque] = useState(preselection?.marque || null);
  const [modele, setModele] = useState(preselection?.modele || null);
  const [annee, setAnnee] = useState(preselection?.annee || "");
  const [moteur, setMoteur] = useState("");
  const [enregistre, setEnregistre] = useState(false);

  const recherche = sansAccent(filtre.trim());
  const trouvees = recherche ? TOUS.filter((m) => sansAccent(m.nom).includes(recherche)) : [];

  const Grille = ({ liste, titre }) => (
    <ul className="pf-marques__grille" aria-label={titre}>
      {liste.map((m) => (
        <li key={m.id}>
          <button type="button" className="pf-marque" onClick={() => choisirMarque(m)}>
            {m.logo ? (
              <img className="pf-marque__logo" src={m.logo} alt="" loading="lazy" />
            ) : (
              <span className="pf-marque__sigle" aria-hidden="true">{m.sigle}</span>
            )}
            <span className="pf-marque__nom">{m.nom}</span>
            <span className="pf-marque__detail">
              {m.modeles.length ? `${nbModeles(m)} modèle${nbModeles(m) > 1 ? "s" : ""} dans la démo` : "Pas encore de modèle"}
            </span>
          </button>
        </li>
      ))}
    </ul>
  );

  const choisirMarque = (m) => {
    setMarque(m);
    setModele(null);
    setAnnee("");
    setMoteur("");
    setEnregistre(false);
  };
  const choisirAnnee = (a) => {
    setAnnee(a);
    // Le modèle déjà choisi reste valable seulement s'il existait cette année-là
    if (modele && !modele.annees.includes(a)) setModele(null);
    setMoteur("");
    setEnregistre(false);
  };
  const choisirModele = (mo) => {
    setModele(mo);
    setMoteur("");
    setEnregistre(false);
  };
  const modelesDeLAnnee = marque && annee ? marque.modeles.filter((mo) => mo.annees.includes(annee)) : [];

  const vehicule = marque && modele && {
    marque: marque.nom,
    modele: modele.nom,
    annee,
    motorisation: moteur && moteur !== INCONNU ? moteur : "à préciser",
  };
  const valider = () => {
    majSession({ vehicule });
    if (modele.lien) navigate(modele.lien);
    else setEnregistre(true);
  };

  // 1 · Marques
  if (!marque)
    return (
      <section className="pf-marques" aria-labelledby="pf-marques-titre">
        <div className="pf-marques__entete">
          <div>
            <h2 className="pf-marques__titre" id="pf-marques-titre">Marques</h2>
            <p className="pf-marques__aide">Choisissez la marque de votre véhicule pour commencer votre recherche.</p>
          </div>
          <label className="pf-marques__recherche">
            <span className="pf-visuellement-cache">Rechercher une marque</span>
            <input type="search" placeholder={cfg.placeholder} value={filtre} onChange={(e) => setFiltre(e.target.value)} />
          </label>
        </div>
        {recherche ? (
          trouvees.length ? (
            <Grille liste={trouvees} titre="Marques trouvées" />
          ) : (
            <p className="pf-marques__vide" role="status">Aucune marque ne correspond. Vous pouvez saisir votre véhicule à la main.</p>
          )
        ) : (
          <>
            <Grille liste={POP} titre="Marques populaires" />
            <div className="pf-marques__actions">
              <Button variant="secondary" aria-expanded={toutes} aria-controls="pf-toutes-marques" onClick={() => setToutes(!toutes)}>
                {toutes ? "Masquer la liste" : "Toutes les marques ›"}
              </Button>
              <button type="button" className="pf-text-link" onClick={onSaisieManuelle}>Saisir mon véhicule à la main</button>
            </div>
            {toutes && (
              <div id="pf-toutes-marques" className="pf-marques">
                <h3 className="pf-marques__sous-titre">Toutes les marques</h3>
                <Grille liste={TOUS} titre="Toutes les marques" />
              </div>
            )}
          </>
        )}
        <Credits />
      </section>
    );

  // 2 à 4 · Modèle, année, moteur
  return (
    <section className="pf-marques" aria-labelledby="pf-marques-titre">
      <div className="pf-marques__fil">
        {marque.logo ? (
          <img className="pf-marque__logo pf-marque__logo--petit" src={marque.logo} alt="" />
        ) : (
          <span className="pf-marque__sigle pf-marque__sigle--petit" aria-hidden="true">{marque.sigle}</span>
        )}
        <h2 className="pf-marques__titre" id="pf-marques-titre">{marque.nom}</h2>
        <Button variant="secondary" onClick={() => setMarque(null)}>Changer de marque</Button>
      </div>

      {marque.modeles.length === 0 ? (
        <div className="pf-marques__vide" role="status">
          <p>Aucun modèle {marque.nom} n’est encore référencé dans cette démonstration.</p>
          <button type="button" className="pf-text-link" onClick={onSaisieManuelle}>Saisir mon véhicule à la main</button>
        </div>
      ) : (
        <>
          <fieldset className="pf-marques__etape">
            <legend>1. Année</legend>
            <div className="pf-marques__options">
              {anneesMarque(marque).map((a) => (
                <Button
                  key={a}
                  variant="marque"
                  aria-pressed={annee === a}
                  className={annee === a ? "pf-btn--choisi-marque" : ""}
                  onClick={() => choisirAnnee(a)}
                >
                  {a}
                </Button>
              ))}
            </div>
            <p className="pf-marques__aide">L’année figure sur la carte grise. Les modèles de cette année s’affichent ensuite.</p>
          </fieldset>

          {annee && (
            <fieldset className="pf-marques__etape">
              <legend>{`2. Modèle · ${marque.nom} ${annee}`}</legend>
              <div className="pf-marques__options pf-marques__options--modeles">
                {modelesDeLAnnee.map((mo) => (
                  <button
                    key={mo.id}
                    type="button"
                    className="pf-modele"
                    aria-pressed={modele?.id === mo.id}
                    onClick={() => choisirModele(mo)}
                  >
                    {mo.photo && <img className="pf-modele__photo" src={mo.photo} alt="" loading="lazy" />}
                    <span className="pf-modele__nom">{libelleModele(mo)}</span>
                    <span className="pf-modele__detail">{`${mo.annees[0]}–${mo.annees[mo.annees.length - 1]}`}</span>
                    <span className={`pf-modele__pieces${mo.lien ? " pf-modele__pieces--oui" : ""}`}>
                      {mo.lien ? (mo.exemples ? "Exemples de pièces" : `${mo.pieces} pièces à confirmer`) : "Pas encore de pièce"}
                    </span>
                  </button>
                ))}
              </div>
              {modelesDeLAnnee.some((mo) => mo.photo) && (
                <p className="pf-marques__note">Photos d’illustration : la version exacte peut différer.</p>
              )}
            </fieldset>
          )}

          {modele && annee && (
            <fieldset className="pf-marques__etape">
              <legend>{cfg.etapeMoteur}</legend>
              <div className="pf-marques__options">
                {[...modele.moteurs, INCONNU].map((m) => (
                  <Button
                    key={m}
                    variant="marque"
                    aria-pressed={moteur === m}
                    className={moteur === m ? "pf-btn--choisi-marque" : ""}
                    onClick={() => {
                      setMoteur(m);
                      setEnregistre(false);
                    }}
                  >
                    {m}
                  </Button>
                ))}
              </div>
              <p className="pf-marques__aide">{cfg.aideMoteur}</p>
            </fieldset>
          )}

          {modele && annee && moteur && (
            <div className="pf-marques__resultat" aria-live="polite">
              <p className="pf-marques__vehicule">{`${marque.nom} ${modele.nom} · ${annee} · ${vehicule.motorisation}`}</p>
              {modele.lien ? (
                <p className="pf-marques__aide">
                  {modele.exemples
                    ? "Exemples de pièces pour ce modèle. La compatibilité reste à confirmer auprès du vendeur."
                    : "Les pièces affichées restent « À confirmer » tant que le lien avec votre véhicule n’est pas vérifié."}
                </p>
              ) : (
                <p className="pf-marques__aide">
                  Aucune pièce n’est encore référencée pour ce véhicule. Nous n’affichons pas de pièce au hasard.
                </p>
              )}
              {moteur === INCONNU && (
                <p className="pf-marques__aide">{cfg.sansMoteur}</p>
              )}
              {enregistre ? (
                <p className="pf-succes" role="status">VÉHICULE ENREGISTRÉ</p>
              ) : (
                <Button className="pf-pleine-largeur" onClick={valider}>
                  {modele.lien ? "Voir les pièces pour ce véhicule" : "Enregistrer ce véhicule"}
                </Button>
              )}
            </div>
          )}
          {type === "moto" && modele && annee && moteur && <PiecesMoto />}
        </>
      )}
      <Credits />
    </section>
  );
}

/** Sources des logos et photos (licences libres de Wikimedia Commons). */
function Credits() {
  return (
    <details className="pf-marques__credits">
      <summary>Crédits des logos et photos</summary>
      <p>
        Images issues de Wikimedia Commons, sauf les emblèmes Peugeot et Citroën fournis par l’équipe du projet. Les logos sont des marques déposées de leurs constructeurs, affichés
        seulement pour identifier le véhicule.
      </p>
      <ul lang="fr">
        {Object.entries(CREDITS_PHOTOS).map(([id, c]) => (
          <li key={id}>
            <a href={c.source} target="_blank" rel="noreferrer">{`Photo ${id}`}</a>
            {` · ${c.auteur} · ${c.licence}`}
          </li>
        ))}
        {Object.entries(CREDITS_MOTO).map(([id, c]) => (
          <li key={`moto-${id}`}>
            <a href={c.source} target="_blank" rel="noreferrer">{`${c.type} ${id}`}</a>
            {c.auteur ? ` · ${c.auteur} · ${c.licence}` : ` · ${c.licence}`}
          </li>
        ))}
        {Object.entries(CREDITS_LOGOS).map(([id, c]) => (
          <li key={id}>
            {c.source ? <a href={c.source} target="_blank" rel="noreferrer">{`Logo ${id}`}</a> : `Logo ${id}`}
            {` · ${c.licence}`}
          </li>
        ))}
      </ul>
    </details>
  );
}

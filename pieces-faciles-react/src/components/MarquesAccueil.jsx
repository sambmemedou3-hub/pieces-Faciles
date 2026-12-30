import { useState } from "react";
import { navigate } from "../router.js";
import { TOUTES, libelleModele, anneesMarque } from "../data/marques.js";
import { TOUTES_MOTO } from "../data/motos.js";
import PiecesMoto from "./PiecesMoto.jsx";

export const CLE_PRESELECTION = "pf-preselection-vehicule";

/**
 * Accueil · recherche par véhicule : tous les logos sont visibles d'emblée.
 * Un clic sur une marque affiche ses années et ses modèles (photo de la génération) ;
 * une année filtre les modèles vendus cette année-là. Un clic sur un modèle ouvre
 * « Choisissez votre véhicule » avec la marque, le modèle et l'année déjà choisis.
 */
export default function MarquesAccueil() {
  const [type, setType] = useState("voiture");
  const [marque, setMarque] = useState(null);
  const [annee, setAnnee] = useState("");
  const choisirMarque = (m) => {
    setMarque(marque?.id === m.id ? null : m);
    setAnnee("");
  };
  const modeles = marque ? marque.modeles.filter((mo) => !annee || mo.annees.includes(annee)) : [];
  const liste = type === "moto" ? TOUTES_MOTO : TOUTES;

  const ouvrirModele = (mo) => {
    try {
      sessionStorage.setItem(CLE_PRESELECTION, JSON.stringify({ type, marque: marque.id, modele: mo.id, annee }));
    } catch {
      // stockage indisponible : la page s'ouvre sur la liste des marques
    }
    navigate("/enregistrer-vehicule");
  };

  return (
    <section className="pf-marques-accueil" aria-labelledby="pf-marques-accueil-titre">
      <h3 className="pf-h3" id="pf-marques-accueil-titre">Trouver par véhicule</h3>
      <p className="pf-marques-accueil__aide">Touchez la marque de votre véhicule, puis son année : les modèles de cette année s’affichent.</p>
      <div className="pf-marques-accueil__types" role="group" aria-label="Type de véhicule">
        {[
          ["voiture", "Voitures"],
          ["moto", "Motos"],
        ].map(([id, libelle]) => (
          <button
            key={id}
            type="button"
            className="pf-chip"
            aria-pressed={type === id}
            onClick={() => {
              setType(id);
              setMarque(null);
              setAnnee("");
            }}
          >
            {libelle}
          </button>
        ))}
      </div>

      <ul className="pf-marques-accueil__logos" aria-label="Marques">
        {liste.map((m) => (
          <li key={m.id}>
            <button
              type="button"
              className="pf-marque-mini"
              aria-pressed={marque?.id === m.id}
              aria-controls="pf-marques-accueil-modeles"
              onClick={() => choisirMarque(m)}
            >
              {m.logo ? (
                <img className="pf-marque-mini__logo" src={m.logo} alt="" loading="lazy" />
              ) : (
                <span className="pf-marque__sigle pf-marque__sigle--petit" aria-hidden="true">{m.sigle}</span>
              )}
              <span className="pf-marque-mini__nom">{m.nom}</span>
            </button>
          </li>
        ))}
      </ul>

      <div id="pf-marques-accueil-modeles" aria-live="polite">
        {marque && (
          <div className="pf-marques-accueil__modeles">
            <p className="pf-marques-accueil__titre-modeles">{annee ? `Modèles ${marque.nom} · ${annee}` : `Modèles ${marque.nom}`}</p>
            {marque.modeles.length ? (
              <>
                <div className="pf-marques-accueil__annees" role="group" aria-label="Année du véhicule">
                  <button type="button" className="pf-chip" aria-pressed={!annee} onClick={() => setAnnee("")}>
                    Toutes les années
                  </button>
                  {anneesMarque(marque).map((a) => (
                    <button key={a} type="button" className="pf-chip" aria-pressed={annee === a} onClick={() => setAnnee(a)}>
                      {a}
                    </button>
                  ))}
                </div>
                <div className="pf-marques__options pf-marques__options--modeles">
                  {modeles.map((mo) => (
                      <button key={mo.id} type="button" className="pf-modele" onClick={() => ouvrirModele(mo)}>
                        {mo.photo && <img className="pf-modele__photo" src={mo.photo} alt="" loading="lazy" />}
                        <span className="pf-modele__nom">{libelleModele(mo)}</span>
                        <span className="pf-modele__detail">{`${mo.annees[0]}–${mo.annees[mo.annees.length - 1]}`}</span>
                        <span className={`pf-modele__pieces${mo.lien ? " pf-modele__pieces--oui" : ""}`}>
                          {mo.lien ? (mo.exemples ? "Exemples de pièces" : `${mo.pieces} pièces à confirmer`) : "Pas encore de pièce"}
                        </span>
                      </button>
                  ))}
                </div>
                <p className="pf-marques__note">Photos d’illustration : le modèle exact (version, année) peut différer.</p>
              </>
            ) : (
              <p className="pf-marques-accueil__vide">
                {`Pas encore de modèle ${marque.nom} dans la démo. `}
                <a href="#/enregistrer-vehicule">Saisir mon véhicule à la main</a>
              </p>
            )}
          </div>
        )}
      </div>
      {type === "moto" && <PiecesMoto compact />}
    </section>
  );
}

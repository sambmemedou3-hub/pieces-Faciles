import { useRef, useState } from "react";
import Button from "../components/Button.jsx";
import Fenetre, { FenetreBoutique } from "../components/Fenetre.jsx";
import { erreurTelephone, formaterTelephone } from "./CreerBoutique.jsx";
import { VENDEUR } from "../data/catalogue.js";
import LocalisationBoutique from "../components/LocalisationBoutique.jsx";
import { navigate } from "../router.js";
import { majSession, useSession } from "../session.js";
import { PIECES } from "../data/catalogue.js";

const ANNONCES = [PIECES.plaquettes, PIECES["filtre-huile"]];

export default function EspaceVendeur() {
  const { boutique, stocks, demande0241 } = useSession();
  const b = { nom: "Auto Pièces Dakar", adresse: "", partage: false, ...boutique };
  const annoncesRef = useRef(null);
  const [vitrine, setVitrine] = useState(false);
  // Modification du numéro public : null (fermée) | { valeur, erreur }
  const [numero, setNumero] = useState(null);
  const [numeroMaj, setNumeroMaj] = useState(false);
  const telephone = b.telephone || VENDEUR.telephoneAffiche;
  const enStock = Object.values(stocks).reduce((s, n) => s + (n || 0), 0);

  const enregistrerNumero = (e) => {
    e.preventDefault();
    const erreur = erreurTelephone(numero.valeur);
    if (erreur) return setNumero({ ...numero, erreur });
    majSession({ boutique: { ...b, telephone: formaterTelephone(numero.valeur) } });
    setNumero(null);
    setNumeroMaj(true);
  };

  const ajuster = (id, delta) =>
    majSession({ stocks: { ...stocks, [id]: Math.max(0, (stocks[id] ?? 0) + delta) } });

  const majLocalisation = ({ adresse, partage }) =>
    majSession({ boutique: { ...b, adresse, partage } });

  const apercu = () => {
    majSession({ apercuAcheteur: true });
    navigate("/pieces");
  };

  const actives = ANNONCES.filter((p) => (stocks[p.id] ?? 0) > 0).length;

  return (
    <main className="pf-vendeur-page">
      <div className="pf-vendeur-page__entete">
        <div className="pf-vendeur-page__titre">
          <p className="pf-surtitre-vendeur">ESPACE VENDEUR</p>
          <h1 className="pf-h2">Bonjour, {b.nom}</h1>
          <p className="pf-body pf-muted">Pilotez vos annonces et répondez aux demandes, simplement.</p>
        </div>
        <Button as="a" href="#/ajouter-annonce" style={{ width: 240 }}>Ajouter une annonce</Button>
      </div>

      <div className="pf-vendeur-page__gestion">
        <nav className="pf-carte-vendeur pf-vendeur-nav" aria-label="Navigation vendeur">
          <h2 className="pf-carte-piece__nom">Votre boutique</h2>
          <p className="pf-body pf-muted">
            {b.nom}
            {b.adresse && (
              <>
                <br />
                {b.adresse}
              </>
            )}
          </p>
          <p className="pf-vendeur-nav__verifie">●&nbsp;&nbsp;Boutique vérifiée</p>
          <div className="pf-boutique-acces">
            <Button variant="marque" aria-haspopup="dialog" onClick={() => setVitrine(true)}>
              Voir ma vitrine
            </Button>
            <p className="pf-boutique-acces__stats">
              {`${enStock} pièce${enStock > 1 ? "s" : ""} disponible${enStock > 1 ? "s" : ""}`} · 128 vues (démo, 30 j)
            </p>
            <Button
              variant="marque"
              aria-haspopup="dialog"
              onClick={() => {
                setNumeroMaj(false);
                setNumero({ valeur: "", erreur: "" });
              }}
            >
              Modifier le numéro
            </Button>
            {numeroMaj && (
              <p className="pf-boutique-acces__maj" role="status">
                Numéro public mis à jour.
              </p>
            )}
            <p className="pf-caption pf-muted">{telephone}</p>
          </div>
          <Button onClick={() => annoncesRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })}>
            Mes annonces
          </Button>
          <Button as="a" href="#/ajouter-annonce" variant="secondary">Ajouter une annonce</Button>
          <Button as="a" href="#/demandes" variant="secondary">Demandes clients</Button>
          <Button as="a" href="#/vente-assistee/appel" variant="secondary">Vendre par téléphone</Button>
          <p className="pf-caption pf-muted">
            Les modifications de stock sont partagées avec le parcours acheteur.
          </p>
        </nav>

        <div className="pf-tableau-bord">
          <div className="pf-indicateurs">
            <div className="pf-carte-vendeur pf-indicateur">
              <p className="pf-indicateur__libelle">Annonces actives</p>
              <p className="pf-indicateur__valeur">
                {`${actives} annonce${actives > 1 ? "s" : ""} active${actives > 1 ? "s" : ""}`}
              </p>
            </div>
            <div className="pf-carte-vendeur pf-indicateur">
              <p className="pf-indicateur__libelle">Demandes à traiter</p>
              <p className="pf-indicateur__valeur">Nouvelles · {demande0241 === "attente" ? 1 : 0}</p>
            </div>
          </div>

          <section ref={annoncesRef} className="pf-carte-vendeur pf-annonces">
            <h2 className="pf-carte-piece__nom">Mes annonces</h2>
            <p className="pf-body pf-muted">
              {ANNONCES.length} annonces au catalogue · Ajustez le stock avec − et +. À zéro, la pièce
              devient indisponible.
            </p>
            <div className="pf-annonces__entete" aria-hidden="true">
              <span>PIÈCE ET RÉFÉRENCE</span>
              <span>PRIX UNITAIRE</span>
              <span>STOCK</span>
              <span>ACTION</span>
            </div>
            {ANNONCES.map((p) => {
              const stock = stocks[p.id] ?? 0;
              return (
                <div key={p.id} className="pf-annonce">
                  <div className="pf-annonce__piece">
                    <img src={p.photo} alt="" />
                    <div className="pf-annonce__description">
                      <p className="pf-annonce__nom">{p.nom}</p>
                      <p className="pf-caption pf-muted">Réf. {p.ref} · {p.etat}</p>
                      <span className={`pf-annonce__badge${stock ? "" : " pf-annonce__badge--vide"}`}>
                        {stock ? "En stock" : "Indisponible"}
                      </span>
                    </div>
                  </div>
                  <p className="pf-annonce__prix" data-label="PRIX UNITAIRE">{p.prix}</p>
                  <div className="pf-stepper" data-label="STOCK">
                    <button type="button" className="pf-btn pf-btn--secondary" aria-label={`Retirer une unité de ${p.nom}`} disabled={!stock} onClick={() => ajuster(p.id, -1)}>
                      −
                    </button>
                    <output aria-live="polite">{stock}</output>
                    <button type="button" className="pf-btn pf-btn--secondary" aria-label={`Ajouter une unité de ${p.nom}`} onClick={() => ajuster(p.id, 1)}>
                      +
                    </button>
                  </div>
                  <Button as="a" href="#/ajouter-annonce" variant="secondary" className="pf-annonce__action">
                    Modifier
                  </Button>
                </div>
              );
            })}
          </section>

          <section className="pf-carte-vendeur pf-carte-vendeur--douce pf-conseil-vendeur">
            <h2 className="pf-carte-piece__nom">Le bon stock, au bon moment</h2>
            <p className="pf-body">
              La confirmation d’une demande diminue le stock une seule fois, de la quantité demandée.
              Un refus ne modifie pas votre stock. Aucun paiement n’est encaissé ici.
            </p>
            <Button as="a" href="#/demandes" variant="secondary" style={{ width: 260 }}>
              Consulter les demandes
            </Button>
          </section>
        </div>

        <LocalisationBoutique
          variante="panneau"
          adresse={b.adresse}
          partage={b.partage}
          onChange={majLocalisation}
          onApercu={apercu}
        />
      </div>

      <FenetreBoutique ouvert={vitrine} onFermer={() => setVitrine(false)} />

      <Fenetre ouvert={numero !== null} compacte titre="Modifier le numéro" onFermer={() => setNumero(null)} avecFermer={false}>
        {numero && (
          <form className="pf-champ-boutique" onSubmit={enregistrerNumero} noValidate>
            <label htmlFor="pf-nouveau-tel">Téléphone de la boutique *</label>
            <input
              id="pf-nouveau-tel"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              placeholder="+221 77 300 17 12"
              value={numero.valeur}
              aria-invalid={numero.erreur ? "true" : undefined}
              aria-describedby="pf-nouveau-tel-aide"
              onChange={(e) => setNumero({ valeur: e.target.value, erreur: "" })}
            />
            <p id="pf-nouveau-tel-aide" className="pf-caption pf-muted">
              Ce numéro sera visible sur votre boutique pour que les acheteurs puissent vous appeler.
            </p>
            {numero.erreur && (
              <p className="pf-champ-erreur" role="alert">
                {numero.erreur}
              </p>
            )}
            <div className="pf-rangee-boutons">
              <Button type="submit">Enregistrer</Button>
              <Button variant="secondary" onClick={() => setNumero(null)}>
                Annuler
              </Button>
            </div>
          </form>
        )}
      </Fenetre>
    </main>
  );
}

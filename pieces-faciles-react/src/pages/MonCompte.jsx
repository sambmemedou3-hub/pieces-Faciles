import { useRef, useState } from "react";
import Button from "../components/Button.jsx";
import ThemeToggle from "../components/ThemeToggle.jsx";
import TableauCommandes from "../components/TableauCommandes.jsx";
import { navigate } from "../router.js";
import { majSession, useSession } from "../session.js";
import { COMMANDES, commandesSelonEtat } from "../data/compte.js";
import Paiement from "../components/Paiement.jsx";
import AlerteMessage from "../components/AlerteMessage.jsx";

const RUBRIQUES = [
  { id: "commandes", nom: "Mes commandes" },
  { id: "paiements", nom: "Historique des paiements" },
  { id: "notifications", nom: "Notifications" },
  { id: "langue", nom: "Langue et aide" },
  { id: "services", nom: "Véhicule et espace vendeur" },
];

export default function MonCompte() {
  const session = useSession();
  const { langue, vehicule } = session;
  const [active, setActive] = useState("commandes");
  const [etapePaiement, setEtapePaiement] = useState(null); // null : fenêtre de paiement fermée
  const refs = { commandes: useRef(null), notifications: useRef(null), langue: useRef(null), services: useRef(null) };

  const ouvrir = (id) => {
    setActive(id);
    if (id === "paiements") return navigate("/historique");
    refs[id]?.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <main className="pf-compte">
      <nav className="pf-compte-nav" aria-label="Mon compte">
        <p className="pf-compte-nav__titre">MON COMPTE</p>
        {RUBRIQUES.map((r) => (
          <button
            key={r.id}
            type="button"
            className={`pf-compte-nav__lien${active === r.id ? " pf-compte-nav__lien--actif" : ""}`}
            aria-current={active === r.id ? "true" : undefined}
            onClick={() => ouvrir(r.id)}
          >
            {r.nom}
          </button>
        ))}
      </nav>

      <div className="pf-compte__contenu">
        <div className="pf-compte__entete">
          <div className="pf-compte__presentation">
            <p className="pf-surtitre-compte">ESPACE PERSONNEL</p>
            <h1 className="pf-compte__titre">Espace client</h1>
            <p className="pf-compte__texte">
              Retrouvez vos commandes, vos livraisons et vos préférences.
            </p>
          </div>
          <div className="pf-apparence">
            <div>
              <p className="pf-apparence__titre">Apparence</p>
              <p className="pf-apparence__texte">Clair / Sombre</p>
            </div>
            <ThemeToggle />
          </div>
        </div>

        <section ref={refs.commandes} className="pf-compte__section">
          <div className="pf-compte__section-titre">
            <h2 className="pf-compte__h2">Mes commandes</h2>
            <Button variant="secondary" className="pf-btn--neutre" onClick={() => navigate("/historique")}>
              Voir l’historique
            </Button>
          </div>
          <TableauCommandes
            lignes={commandesSelonEtat(COMMANDES, session)}
            colonnes={["COMMANDE", "DATE", "MONTANT", "STATUT", "ACTION"]}
            densite="compte"
            onAction={(l) => (l.etapePaiement ? setEtapePaiement(l.etapePaiement) : l.lien && navigate(l.lien))}
          />
          <Paiement
            ouvert={etapePaiement !== null}
            etapeInitiale={etapePaiement || "recapitulatif"}
            onFermer={() => setEtapePaiement(null)}
          />
          <p className="pf-note-discrete">Commandes de démonstration : aucune transaction réelle.</p>
        </section>

        <section ref={refs.notifications} className="pf-panneau-compte pf-panneau-compte--notifications" aria-labelledby="pf-compte-notifications">
          <div>
            <h2 id="pf-compte-notifications" className="pf-apparence__titre">Notifications</h2>
            <p className="pf-caption pf-muted">
              Réponses des vendeurs, suivi des commandes et retours en stock : par SMS ou sur WhatsApp, au numéro de votre choix.
            </p>
          </div>
          <AlerteMessage
            objet="pour vos commandes et les réponses des vendeurs"
            canalInitial={session.canalAlerte || "sms"}
            onEnregistre={(canal) => majSession({ canalAlerte: canal })}
          />
        </section>

        <section ref={refs.langue} className="pf-panneau-compte">
          <div>
            <h2 className="pf-apparence__titre">Langue et aide</h2>
            <p className="pf-langue-actuelle">
              <span>Langue préférée :</span> <strong>{langue}</strong>
            </p>
          </div>
          <div className="pf-rangee-boutons">
            {["Français", "Wolof"].map((l) => (
              <Button
                key={l}
                variant="secondary"
                className={`pf-btn--neutre${langue === l ? " pf-btn--choisi" : ""}`}
                aria-pressed={langue === l}
                onClick={() => majSession({ langue: l })}
              >
                {l}
              </Button>
            ))}
            <Button
              as="a"
              href="#/aide-wolof"
              variant={langue === "Wolof" ? "primary" : "secondary"}
              className={langue === "Wolof" ? "" : "pf-btn--neutre"}
            >
              Ouvrir l’aide en wolof
            </Button>
          </div>
          {langue === "Wolof" && (
            <p className="pf-caption pf-muted" role="status">
              Wolof enregistré comme langue préférée. Tout le site s’affiche en wolof ; les noms des pièces et les références restent en français.
            </p>
          )}
        </section>

        <section ref={refs.services} className="pf-panneau-compte pf-panneau-compte--services">
          <h2 className="pf-services__titre">Véhicule et espace vendeur</h2>
          {vehicule && (
            <p className="pf-note-discrete">
              Véhicule enregistré : {vehicule.marque} {vehicule.modele} · {vehicule.annee}
              {vehicule.motorisation ? ` · ${vehicule.motorisation}` : ""}
            </p>
          )}
          <div className="pf-rangee-boutons">
            <Button variant="secondary" style={{ width: 246 }} onClick={() => navigate("/enregistrer-vehicule")}>
              Enregistrer un véhicule
            </Button>
            <Button as="a" href="#/espace-vendeur" variant="secondary" style={{ width: 190 }}>
              Espace vendeur
            </Button>
            <Button as="a" href="#/creer-boutique" variant="secondary" style={{ width: 200 }}>
              Créer ma boutique
            </Button>
          </div>
        </section>
      </div>
    </main>
  );
}

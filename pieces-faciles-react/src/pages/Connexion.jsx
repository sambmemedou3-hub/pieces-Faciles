import Button from "../components/Button.jsx";
import { navigate } from "../router.js";
import { majSession } from "../session.js";

export default function Connexion() {
  // Connexion simulée : on marque l'utilisateur connecté puis on ouvre son espace.
  const seConnecter = () => {
    majSession({ connecte: true });
    navigate("/compte");
  };

  return (
    <main className="pf-connexion">
      <section className="pf-panneau pf-connexion__panneau" aria-labelledby="titre-connexion">
        <div className="pf-panneau__intro">
          <p className="pf-surtitre-compte">ESPACE PERSONNEL</p>
          <h1 id="titre-connexion" className="pf-connexion__titre">Créer un compte</h1>
          <p className="pf-connexion__texte">
            Créez un compte ou connectez-vous pour consulter votre historique de
            commandes et de paiements.
          </p>
        </div>

        <div className="pf-connexion__actions">
          <Button className="pf-pleine-largeur" onClick={seConnecter}>
            Continuer avec Google
          </Button>
          <div className="pf-separateur-ou">
            <span />
            <p>ou</p>
            <span />
          </div>
          <Button as="a" href="#/connexion/telephone" variant="secondary" className="pf-pleine-largeur pf-btn--neutre">
            Continuer avec le téléphone
          </Button>
        </div>

        <p className="pf-note-demo">Démonstration : connexion Google et SMS simulés.</p>
      </section>
    </main>
  );
}

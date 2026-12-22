import Button from "../components/Button.jsx";
import { useSession } from "../session.js";

export default function BoutiqueEnregistree() {
  const { boutique } = useSession();
  const b = boutique || { nom: "Auto Pièces Dakar", adresse: "Pikine, Dakar" };

  return (
    <main className="pf-vendeur-page">
      <div className="pf-vendeur-page__titre">
        <p className="pf-surtitre-vendeur">ESPACE VENDEUR / CRÉATION DE BOUTIQUE</p>
        <h1 className="pf-h2">Votre boutique est enregistrée</h1>
        <p className="pf-body pf-muted">Vous pouvez maintenant ajouter votre première annonce.</p>
      </div>

      <div className="pf-vendeur-page__colonnes">
        <section className="pf-carte-vendeur pf-carte-vendeur--large" aria-label="Récapitulatif de la boutique">
          <p className="pf-surtitre-vendeur">VOTRE BOUTIQUE</p>
          <h2 className="pf-carte-piece__nom">{b.nom}</h2>
          <p className="pf-body pf-muted">
            {b.adresse || "Adresse non renseignée"}
            {b.adresse && (b.partage ? " · partagée dans la recherche" : " · non partagée")}
          </p>
          <p className="pf-caption pf-muted">Paiements acceptés en boutique : espèces et Mobile Money.</p>
          <div className="pf-rangee-boutons">
            <Button as="a" href="#/ajouter-annonce" style={{ width: 280 }}>Ajouter ma première annonce</Button>
            <Button as="a" href="#/espace-vendeur" variant="secondary" style={{ width: 244 }}>
              Voir mon espace vendeur
            </Button>
          </div>
        </section>

        <aside className="pf-carte-vendeur pf-carte-vendeur--douce">
          <p className="pf-surtitre-vendeur">ÉTAPE 2 SUR 2</p>
          <h2 className="pf-carte-piece__nom">À préparer pour votre annonce</h2>
          <p className="pf-body pf-muted">
            Des photos de la pièce, sa référence et les véhicules compatibles.
          </p>
          <p className="pf-body pf-muted">Le prix unitaire et la quantité disponible.</p>
        </aside>
      </div>
    </main>
  );
}

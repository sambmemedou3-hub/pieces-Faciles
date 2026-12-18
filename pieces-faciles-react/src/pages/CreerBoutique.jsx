import { useState } from "react";
import Button from "../components/Button.jsx";
import { navigate } from "../router.js";
import { majSession } from "../session.js";

const EXEMPLE = { nom: "Auto Pièces Dakar", adresse: "Pikine, Dakar" };

export default function CreerBoutique() {
  const [valeurs, setValeurs] = useState({ nom: "", adresse: "" });

  const enregistrer = (e) => {
    e.preventDefault();
    // Champs vides : on reprend la boutique de démonstration indiquée en exemple.
    majSession({
      boutique: {
        nom: valeurs.nom.trim() || EXEMPLE.nom,
        adresse: valeurs.adresse.trim() || EXEMPLE.adresse,
      },
    });
    navigate("/boutique-enregistree");
  };

  const champ = (id, label) => (
    <label className="pf-champ-boutique">
      <span>{label}</span>
      <input
        type="text"
        placeholder={EXEMPLE[id]}
        value={valeurs[id]}
        onChange={(e) => setValeurs({ ...valeurs, [id]: e.target.value })}
      />
    </label>
  );

  return (
    <main className="pf-vendeur-page">
      <div className="pf-vendeur-page__titre">
        <p className="pf-surtitre-vendeur">ESPACE VENDEUR / CRÉATION DE BOUTIQUE</p>
        <h1 className="pf-h2">Créer ma boutique</h1>
        <p className="pf-body pf-muted">
          Les acheteurs pourront découvrir vos pièces et vous envoyer une demande.
        </p>
      </div>

      <div className="pf-vendeur-page__colonnes">
        <form className="pf-carte-vendeur pf-carte-vendeur--large" onSubmit={enregistrer}>
          <h2 className="pf-carte-piece__nom">Informations de la boutique</h2>
          {champ("nom", "Nom de la boutique *")}
          {champ("adresse", "Adresse *")}
          <div className="pf-carte-vendeur__groupe">
            <h3 className="pf-carte-piece__nom">Paiements acceptés en boutique</h3>
            <p className="pf-body pf-muted">Espèces et Mobile Money</p>
            <p className="pf-caption pf-muted">Le paiement se fait directement avec le vendeur.</p>
          </div>
          <p className="pf-caption pf-muted">* Champs obligatoires</p>
          <div className="pf-rangee-boutons">
            <Button type="submit" style={{ width: 268 }}>Enregistrer ma boutique</Button>
            <Button as="a" href="#/" variant="secondary" style={{ width: 144 }}>Annuler</Button>
          </div>
        </form>

        <aside className="pf-carte-vendeur pf-carte-vendeur--douce">
          <p className="pf-surtitre-vendeur">ÉTAPE 1 SUR 2</p>
          <h2 className="pf-carte-piece__nom">Votre boutique, puis vos annonces</h2>
          <p className="pf-body pf-muted">
            Enregistrez le nom et l’adresse de votre boutique. Vous pourrez ensuite
            ajouter votre première pièce au catalogue.
          </p>
          <p className="pf-caption pf-muted">
            Les informations affichées sont des exemples de démonstration.
          </p>
        </aside>
      </div>
    </main>
  );
}

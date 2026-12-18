import Button from "./Button.jsx";

/** Navigation des pages vendeur : l'onglet courant est en bouton primaire. */
const ONGLETS = [
  { id: "annonces", libelle: "Mes annonces", lien: "#/espace-vendeur", largeur: 220 },
  { id: "ajouter", libelle: "Ajouter une annonce", lien: "#/ajouter-annonce", largeur: 260 },
  { id: "demandes", libelle: "Demandes clients", lien: "#/demandes", largeur: 220 },
];

export default function NavVendeur({ actif }) {
  return (
    <nav className="pf-nav-vendeur" aria-label="Espace vendeur">
      {ONGLETS.map((o) => (
        <Button
          key={o.id}
          as="a"
          href={o.lien}
          variant={o.id === actif ? "primary" : "secondary"}
          aria-current={o.id === actif ? "page" : undefined}
          style={{ width: o.largeur }}
        >
          {o.libelle}
        </Button>
      ))}
    </nav>
  );
}

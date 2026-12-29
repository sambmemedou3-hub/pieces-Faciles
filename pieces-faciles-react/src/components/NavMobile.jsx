import { navigate } from "../router.js";
import { useSession } from "../session.js";
import accueil from "../assets/onglet-accueil.svg";
import recherche from "../assets/onglet-recherche.svg";
import historique from "../assets/onglet-historique.svg";
import compte from "../assets/onglet-compte.svg";
import boutique from "../assets/onglet-boutique.svg";
import annonces from "../assets/onglet-annonces.svg";
import demandes from "../assets/onglet-demandes.svg";

// Pages du parcours vendeur : la barre affiche alors les onglets de la boutique.
const VENDEUR = ["espace-vendeur", "creer-boutique", "boutique-enregistree", "ajouter-annonce", "demandes", "demande", "vente-assistee"];

/** Barre d'onglets en bas d'écran, visible uniquement sur mobile (maquettes App). */
// Libellés des onglets sur la page « Aide en wolof » (maquette App en wolof)
const EN_WOLOF = { Accueil: "Dalal", Recherche: "Wut", Historique: "Li weesu", Compte: "Sama konto" };

export default function NavMobile({ racine, wolof = false }) {
  const { connecte } = useSession();
  const pageCompte = connecte ? "/compte" : "/connexion";
  const vendeur = VENDEUR.includes(racine);

  const onglets = vendeur
    ? [
        { nom: "Boutique", icone: boutique, vers: "/espace-vendeur", pages: ["espace-vendeur", "creer-boutique", "boutique-enregistree", "vente-assistee"] },
        { nom: "Annonces", icone: annonces, vers: "/ajouter-annonce", pages: ["ajouter-annonce"] },
        { nom: "Demandes", icone: demandes, vers: "/demandes", pages: ["demandes", "demande"] },
        { nom: "Historique", icone: historique, vers: "/historique", pages: ["historique"], petit: true },
        { nom: "Compte", icone: compte, vers: pageCompte, pages: ["compte", "connexion"] },
      ]
    : [
        { nom: "Accueil", icone: accueil, vers: "/", pages: [""] },
        { nom: "Recherche", icone: recherche, vers: "/pieces", pages: ["pieces", "piece", "vehicule", "commander"] },
        { nom: "Historique", icone: historique, vers: "/historique", pages: ["historique"], petit: true },
        { nom: "Compte", icone: compte, vers: pageCompte, pages: ["compte", "connexion"] },
      ];

  return (
    <nav className="pf-nav-mobile" aria-label="Navigation principale">
      {onglets.map((o) => {
        const actif = o.pages.includes(racine || "");
        return (
          <button
            key={o.nom}
            type="button"
            className={`pf-nav-mobile__onglet${actif ? " pf-nav-mobile__onglet--actif" : ""}${o.petit ? " pf-nav-mobile__onglet--petit" : ""}`}
            aria-current={actif ? "page" : undefined}
            onClick={() => navigate(o.vers)}
          >
            <span className="pf-nav-mobile__icone" style={{ "--icone": `url("${o.icone}")` }} aria-hidden="true" />
            {(wolof && EN_WOLOF[o.nom]) || o.nom}
          </button>
        );
      })}
    </nav>
  );
}

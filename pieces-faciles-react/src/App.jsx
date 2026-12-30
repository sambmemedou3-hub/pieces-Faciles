import { useEffect, useState } from "react";
import { useSession } from "./session.js";
import { useRoute, navigate } from "./router.js";
import Header from "./components/Header.jsx";
import SimpleHeader from "./components/SimpleHeader.jsx";
import Footer from "./components/Footer.jsx";
import NavMobile from "./components/NavMobile.jsx";
import BarreLangue from "./components/BarreLangue.jsx";
import Accueil from "./pages/Accueil.jsx";
import PiecesCompatibles from "./pages/PiecesCompatibles.jsx";
import DetailPiece from "./pages/DetailPiece.jsx";
import PieceIndisponible from "./pages/PieceIndisponible.jsx";
import RechercheVehicule from "./pages/RechercheVehicule.jsx";
import Connexion from "./pages/Connexion.jsx";
import MonCompte from "./pages/MonCompte.jsx";
import EnregistrerVehicule from "./pages/EnregistrerVehicule.jsx";
import VehiculeEnregistre from "./pages/VehiculeEnregistre.jsx";
import Historique from "./pages/Historique.jsx";
import CreerBoutique from "./pages/CreerBoutique.jsx";
import BoutiqueEnregistree from "./pages/BoutiqueEnregistree.jsx";
import EspaceVendeur from "./pages/EspaceVendeur.jsx";
import Commander from "./pages/Commander.jsx";
import AjouterAnnonce from "./pages/AjouterAnnonce.jsx";
import DemandesClients from "./pages/DemandesClients.jsx";
import DetailDemande from "./pages/DetailDemande.jsx";
import ConnexionTelephone from "./pages/ConnexionTelephone.jsx";
import AideWolof from "./pages/AideWolof.jsx";
import Admin, { AdminAcces } from "./pages/Admin.jsx";
import Dimbali from "./components/Dimbali.jsx";
import ArticleCatalogue from "./pages/ArticleCatalogue.jsx";
import VenteAssistee from "./pages/VenteAssistee.jsx";

export default function App() {
  const path = useRoute();
  // Section de l'accueil à atteindre (liens de navigation depuis une autre page)
  const [section, setSection] = useState(null);
  const { langue } = useSession();
  useEffect(() => {
    if (path !== "/") setSection(null);
  }, [path]);

  const allerSection = (key) => {
    setSection({ key, t: Date.now() });
    if (path !== "/") navigate("/");
  };

  const [, racine, param, param2] = path.split("/");

  // Console de gestion : mise en page propre (navigation latérale, sans en-tête ni pied du site)
  if (racine === "admin") {
    if (param === "acces") return <AdminAcces />;
    const vues = ["annonces", "dossier", "vendeurs", "globale", "toutes", "equipe", "parametres", "journal", "dimbali"];
    return <Admin vue={vues.includes(param) ? param : "ensemble"} id={param2} />;
  }

  // Pages du parcours compte / véhicule : en-tête réduit
  const retourConnexion = { href: "#/connexion", libelle: "Retour à la connexion" };
  const parcours = {
    connexion: param
      ? [<ConnexionTelephone key={param} etape={param === "code" ? "code" : "numero"} />, "compte", retourConnexion]
      : [<Connexion />, "compte"],
    compte: [<MonCompte />, "compte"],
    "enregistrer-vehicule": [<EnregistrerVehicule />, "vehicule"],
    "vehicule-enregistre": [<VehiculeEnregistre />, "vehicule"],
  }[racine];

  let page;
  if (parcours) page = parcours[0];
  else if (racine === "pieces") page = <PiecesCompatibles key={path} famille={param} />;
  else if (racine === "piece") page = <DetailPiece id={param} />;
  else if (racine === "piece-indisponible") page = <PieceIndisponible key={param} id={param} />;
  else if (racine === "vehicule") page = <RechercheVehicule id={param} />;
  else if (racine === "historique") page = <Historique />;
  else if (racine === "creer-boutique") page = <CreerBoutique />;
  else if (racine === "boutique-enregistree") page = <BoutiqueEnregistree />;
  else if (racine === "espace-vendeur") page = <EspaceVendeur />;
  else if (racine === "commander") page = <Commander key={path} id={param} />;
  else if (racine === "ajouter-annonce") page = <AjouterAnnonce />;
  else if (racine === "demandes") page = <DemandesClients />;
  else if (racine === "demande") page = <DetailDemande />;
  else if (racine === "aide-wolof") page = <AideWolof />;
  else if (racine === "article") page = <ArticleCatalogue key={param} id={param} />;
  else if (racine === "vente-assistee") page = <VenteAssistee key={param} etape={param} />;
  else page = <Accueil section={section} />;

  return (
    <div className="pf-page">
      {parcours ? (
        <SimpleHeader variante={parcours[1]} retour={parcours[2]} />
      ) : (
        <Header onNavigate={allerSection} actif={racine === "historique" ? "historique" : null} wolof={racine === "aide-wolof"} boutonTheme={!racine} />
      )}
      {langue === "Wolof" && racine && racine !== "aide-wolof" ? (
        <BarreLangue />
      ) : (
        ["pieces", "piece", "piece-indisponible", "vehicule", "commander", "historique"].includes(racine) && <BarreLangue mobileSeulement />
      )}
      {page}
      <Footer onNavigate={allerSection} wolof={racine === "aide-wolof"} />
      <NavMobile racine={racine} wolof={racine === "aide-wolof"} />
      <Dimbali racine={racine} param={param} />
    </div>
  );
}

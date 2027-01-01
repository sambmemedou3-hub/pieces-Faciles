import { useEffect, useRef, useState } from "react";
import Button from "../components/Button.jsx";
import Fenetre from "../components/Fenetre.jsx";
import AdminDimbali from "./AdminDimbali.jsx";
import logo from "../assets/logo.png";
import searchIcon from "../assets/search.svg";
import { navigate } from "../router.js";
import { majSession, useSession } from "../session.js";
import {
  ACCES_ROLE_SUP,
  ADMIN_DEFAUT,
  BOUTIQUE_ADMIN,
  CATALOGUE,
  DOSSIERS,
  MATRICE,
  MOTIFS,
  PARAMETRES,
  ROLES,
  VENDEUR_DOSSIER,
  VENTES_MOIS,
  VENTES_PIECES,
} from "../data/admin.js";

const INFO_DEMO = "Cette console est une démonstration.";
const ACCES_RESERVE = {
  titre: "Accès réservé",
  texte: "Cette action nécessite le rôle Super admin. Aucun changement appliqué.",
};
// Vues réservées au Super admin
const VUES_SUPER = ["globale", "toutes", "equipe", "parametres", "journal"];

/** État de la console (session de démonstration), complété par les valeurs par défaut. */
function useAdmin() {
  const session = useSession();
  return { ...ADMIN_DEFAUT, ...(session.admin || {}) };
}

/** Enregistre une action réussie : mise à jour d'état + compteur + dernière description. */
function journaliser(admin, maj, texte) {
  majSession({
    admin: {
      ...admin,
      ...maj,
      evenements: admin.evenements + 1,
      journal: [...admin.journal, { texte, role: ROLES[admin.role] }],
    },
  });
}

/* ───────────── Choix du rôle (accès de démonstration) ───────────── */

// Code équipe de la démonstration, affiché sur la page (aucun vrai secret)
export const CODE_EQUIPE_DEMO = "PF-EQUIPE-2027";

/** Déconnecte l'équipe et revient à l'écran de connexion de la console. */
export function deconnecterEquipe(admin) {
  majSession({ admin: { ...admin, connecte: false, identifiant: "" } });
  navigate("/admin/acces");
}

function ConnexionEquipe({ admin }) {
  const [identifiant, setIdentifiant] = useState("");
  const [code, setCode] = useState("");
  const [erreurs, setErreurs] = useState({});

  const valider = (e) => {
    e.preventDefault();
    const err = {};
    if (!identifiant.trim()) err.identifiant = "Saisissez votre identifiant équipe.";
    if (!code.trim()) err.code = "Saisissez le code équipe.";
    else if (code.trim().toUpperCase() !== CODE_EQUIPE_DEMO) err.code = "Code équipe incorrect. Utilisez le code de démonstration indiqué.";
    setErreurs(err);
    if (Object.keys(err).length) return;
    majSession({ admin: { ...admin, connecte: true, identifiant: identifiant.trim() } });
  };

  return (
    <form className="pf-acces__connexion" onSubmit={valider} noValidate aria-labelledby="pf-acces-connexion">
      <h2 id="pf-acces-connexion" className="pf-label pf-admin__valeur">
        Connexion de l’équipe
      </h2>
      <label className="pf-champ-boutique">
        <span>Identifiant équipe</span>
        <input
          type="text"
          autoComplete="username"
          placeholder="Prénom ou adresse de l’équipe"
          value={identifiant}
          aria-invalid={!!erreurs.identifiant}
          aria-describedby={erreurs.identifiant ? "pf-err-identifiant" : undefined}
          onChange={(e) => {
            setIdentifiant(e.target.value);
            setErreurs((x) => ({ ...x, identifiant: "" }));
          }}
        />
      </label>
      {erreurs.identifiant && (
        <p id="pf-err-identifiant" className="pf-connexion__erreur" role="alert">
          {erreurs.identifiant}
        </p>
      )}
      <label className="pf-champ-boutique">
        <span>Code équipe</span>
        <input
          type="password"
          autoComplete="current-password"
          placeholder="Code reçu par l’équipe"
          value={code}
          aria-invalid={!!erreurs.code}
          aria-describedby={erreurs.code ? "pf-err-code" : "pf-code-demo"}
          onChange={(e) => {
            setCode(e.target.value);
            setErreurs((x) => ({ ...x, code: "" }));
          }}
        />
      </label>
      {erreurs.code && (
        <p id="pf-err-code" className="pf-connexion__erreur" role="alert">
          {erreurs.code}
        </p>
      )}
      <p id="pf-code-demo" className="pf-caption pf-acces__code-demo">
        Code de démonstration : <strong>{CODE_EQUIPE_DEMO}</strong>
      </p>
      <Button type="submit" className="pf-pleine-largeur">
        Se connecter
      </Button>
    </form>
  );
}

export function AdminAcces() {
  const admin = useAdmin();
  const entrer = (role) => {
    majSession({ admin: { ...admin, role } });
    navigate(role === "super" ? "/admin/globale" : "/admin");
  };

  return (
    <div className="pf-acces">
      <header className="pf-acces__entete">
        <a href="#/" aria-label="Pièces Faciles · voir le site">
          <img src={logo} alt="Pièces Faciles" width="160" height="64" />
        </a>
        <p className="pf-label pf-acces__contexte">CONSOLE DE GESTION • DÉMONSTRATION</p>
      </header>

      <main className="pf-acces__contenu">
        <div className="pf-acces__intro">
          <h1 className="pf-h2">Une gestion claire, des responsabilités distinctes.</h1>
          <p className="pf-body pf-muted">
            {admin.connecte
              ? "Choisissez le rôle à présenter pour explorer les opérations, les permissions et leurs confirmations."
              : "Espace réservé à l’équipe Pièces Faciles. Connectez-vous pour choisir votre rôle."}
          </p>
        </div>

        {!admin.connecte ? (
          <ConnexionEquipe admin={admin} />
        ) : (
        <>
        <div className="pf-acces__connecte">
          <p className="pf-body">
            Connecté : <strong>{admin.identifiant}</strong>
          </p>
          <Button variant="secondary" onClick={() => deconnecterEquipe(admin)}>
            Se déconnecter
          </Button>
        </div>

        <div className="pf-acces__roles">
          {[
            {
              role: "admin",
              surtitre: "OPÉRATIONS QUOTIDIENNES",
              points: [
                "Modérer les annonces et demander des corrections",
                "Vérifier les dossiers des vendeurs",
                "Suivre les décisions de modération",
              ],
            },
            {
              role: "super",
              surtitre: "GOUVERNANCE DE LA PLATEFORME",
              points: [
                "Accéder à toutes les fonctions de modération",
                "Gérer l’équipe et les permissions",
                "Configurer la plateforme et consulter le journal",
              ],
            },
          ].map((r) => (
            <section key={r.role} className={`pf-acces__role pf-acces__role--${r.role}`} aria-labelledby={`pf-role-${r.role}`}>
              <p className="pf-caption pf-acces__surtitre">{r.surtitre}</p>
              <h2 id={`pf-role-${r.role}`} className="pf-h2 pf-admin__valeur">
                {ROLES[r.role]}
              </h2>
              <ul className="pf-acces__points">
                {r.points.map((p) => (
                  <li key={p} className="pf-body">
                    {p}
                  </li>
                ))}
              </ul>
              <Button className="pf-pleine-largeur" onClick={() => entrer(r.role)}>
                Entrer dans l’espace {ROLES[r.role]}
              </Button>
            </section>
          ))}
        </div>
        </>
        )}

        <section className="pf-acces__limites" aria-labelledby="pf-acces-limites">
          <h2 id="pf-acces-limites" className="pf-label pf-admin__valeur">
            Connexion et rôles simulés, pas une authentification réelle
          </h2>
          <p className="pf-body pf-muted">
            Le code de démonstration est public et ne protège rien : il montre seulement l’étape de connexion. En production, une connexion sécurisée et des contrôles
            côté serveur sont indispensables.
          </p>
        </section>
      </main>
    </div>
  );
}

/* ───────────── Console ───────────── */

/**
 * Console de gestion (démonstration).
 *   vue : ensemble | annonces | dossier | vendeurs | equipe | parametres | journal ; id : dossier ouvert
 */
export default function Admin({ vue = "ensemble", id }) {
  const admin = useAdmin();
  const estSuper = admin.role === "super";
  const [info, setInfoBrut] = useState(null); // { titre, texte } de la fenêtre « Information »
  const [roles, setRoles] = useState(false);
  const zone = useRef(null);

  // Console protégée : sans connexion équipe, retour à l'écran de connexion
  useEffect(() => {
    if (!admin.connecte) navigate("/admin/acces");
  }, [admin.connecte]);

  const setInfo = (v) => setInfoBrut(typeof v === "string" ? { titre: "Information", texte: v } : v);

  // Nouvelle vue : on remonte en haut de la zone de contenu
  useEffect(() => {
    zone.current?.scrollTo?.(0, 0);
    window.scrollTo(0, 0);
    // Petit écran : les onglets défilent ; on amène l'onglet actif dans la zone visible
    const bande = document.querySelector(".pf-admin__onglets");
    const actif = bande?.querySelector(".pf-admin__nav-lien--actif");
    if (bande && actif && bande.scrollWidth > bande.clientWidth) {
      bande.scrollLeft = actif.offsetLeft - (bande.clientWidth - actif.offsetWidth) / 2;
    }
  }, [vue, id]);

  const enregistrer = (dossierId, statut, libelle) =>
    journaliser(admin, { statuts: { ...admin.statuts, [dossierId]: statut } }, libelle);

  const lienNav = (cle, libelle, cible) => {
    const actif = vue === cle || (cle === "annonces" && (vue === "dossier" || vue === "toutes"));
    return (
      <a
        href={cible ? `#${cible}` : undefined}
        role={cible ? undefined : "button"}
        tabIndex={0}
        className={`pf-admin__nav-lien${actif ? " pf-admin__nav-lien--actif" : ""}`}
        aria-current={actif ? "page" : undefined}
        onClick={(e) => {
          if (actif) {
            e.preventDefault();
            zone.current?.scrollTo?.({ top: 0, behavior: "smooth" });
            window.scrollTo({ top: 0, behavior: "smooth" });
          } else if (!cible) {
            e.preventDefault();
            setInfo(INFO_DEMO);
          }
        }}
        onKeyDown={(e) => {
          if (!cible && (e.key === "Enter" || e.key === " ")) {
            e.preventDefault();
            setInfo(INFO_DEMO);
          }
        }}
      >
        {libelle}
      </a>
    );
  };

  let contenu;
  if (VUES_SUPER.includes(vue) && !estSuper) contenu = <AccesReserve />;
  else if (vue === "annonces") contenu = <Moderation admin={admin} />;
  else if (vue === "dossier")
    contenu = <Dossier key={id} id={DOSSIERS[id] ? id : "ANN2043"} admin={admin} enregistrer={enregistrer} setInfo={setInfo} />;
  else if (vue === "vendeurs") contenu = <Vendeurs admin={admin} setInfo={setInfo} />;
  else if (vue === "globale") contenu = <VueGlobale admin={admin} />;
  else if (vue === "toutes") contenu = <Catalogue />;
  else if (vue === "equipe") contenu = <Equipe admin={admin} setInfo={setInfo} voirRoles={() => setRoles(true)} />;
  else if (vue === "parametres") contenu = <Parametres admin={admin} />;
  else if (vue === "journal") contenu = <Journal admin={admin} />;
  else if (vue === "dimbali") contenu = <AdminDimbali />;
  else contenu = <VueEnsemble admin={admin} setInfo={setInfo} />;

  if (!admin.connecte) return null;

  return (
    <div className="pf-admin">
      <aside className="pf-admin__nav" aria-label="Navigation administration">
        <div className="pf-admin__nav-haut">
          <a href="#/" className="pf-admin__logo" aria-label="Pièces Faciles · voir le site">
            <img src={logo} alt="Pièces Faciles" width="128" height="48" />
          </a>
          <p className="pf-label pf-muted">Console de gestion</p>
          <div className="pf-admin__onglets">
          <nav className="pf-admin__nav-liste" aria-label="Modération">
            <p className="pf-caption pf-muted pf-admin__nav-titre">MODÉRATION</p>
            {lienNav("ensemble", "Vue d’ensemble", "/admin")}
            {lienNav("annonces", "Annonces", estSuper ? "/admin/toutes" : "/admin/annonces")}
            {lienNav("vendeurs", "Vendeurs", "/admin/vendeurs")}
            {lienNav("dimbali", "Dimbali · qualité", "/admin/dimbali")}
          </nav>
          {estSuper && (
            <nav className="pf-admin__nav-liste" aria-label="Super admin">
              <p className="pf-caption pf-muted pf-admin__nav-titre">SUPER ADMIN</p>
              {lienNav("globale", "Vue globale", "/admin/globale")}
              {lienNav("equipe", "Équipe et accès", "/admin/equipe")}
              {lienNav("parametres", "Paramètres", "/admin/parametres")}
              {lienNav("journal", "Journal d’audit", "/admin/journal")}
            </nav>
          )}
          </div>
        </div>

        <div className={`pf-admin__session${estSuper ? " pf-admin__session--super" : ""}`}>
          {estSuper ? (
            <>
              <Button variant="secondary" className="pf-pleine-largeur" aria-haspopup="dialog" onClick={() => setRoles(true)}>
                Voir les rôles
              </Button>
              <Button as="a" href="#/" variant="secondary" className="pf-pleine-largeur">
                Voir le site
              </Button>
              <p className="pf-caption pf-muted pf-admin__note">
                Permissions simulées.
                <br />
                Aucun accès réel.
              </p>
              <Button variant="secondary" className="pf-pleine-largeur" onClick={() => deconnecterEquipe(admin)}>
                Déconnexion
              </Button>
            </>
          ) : (
            <>
              <p className="pf-caption pf-admin__compteur">
                <span className="pf-muted">Événements session</span>
                <span className="pf-admin__compteur-valeur">{admin.evenements}</span>
              </p>
              <Button variant="secondary" className="pf-pleine-largeur" onClick={() => deconnecterEquipe(admin)}>
                Déconnexion
              </Button>
              <Button as="a" href="#/" variant="secondary" className="pf-pleine-largeur">
                Voir le site
              </Button>
              <p className="pf-caption pf-muted pf-admin__note">
                Permissions simulées.
                <br />
                Aucun accès réel.
              </p>
            </>
          )}
        </div>
      </aside>

      <div className="pf-admin__principal">
        <header className="pf-admin__entete">
          <p className="pf-label pf-muted pf-admin__chemin">Pièces Faciles / Administration</p>
          <p className="pf-label pf-admin__role">{ROLES[admin.role]}</p>
        </header>

        <main ref={zone} className="pf-admin__zone">
          {contenu}
        </main>
      </div>

      <Fenetre ouvert={!!info} compacte ton="marque" titre={info?.titre || "Information"} onFermer={() => setInfoBrut(null)}>
        <p className="pf-body pf-muted">{info?.texte}</p>
      </Fenetre>

      <Fenetre ouvert={roles} titre="Voir les rôles" onFermer={() => setRoles(false)}>
        <p className="pf-body pf-muted">
          Les permissions sont attribuées à chaque membre. Consulter les rôles ne modifie pas votre session.
        </p>
        <p className="pf-caption pf-muted">Admin — Modération et vérification des vendeurs.</p>
        <p className="pf-caption pf-muted">Modérateur — Modération des annonces uniquement.</p>
        <p className="pf-caption pf-muted">Super admin — Accès globaux : équipe, paramètres et audit.</p>
      </Fenetre>
    </div>
  );
}

function AccesReserve() {
  return (
    <div className="pf-admin__contenu">
      <h1 className="pf-h2">Accès réservé au Super admin</h1>
      <p className="pf-body pf-muted">
        Cette section nécessite le rôle Super admin. Choisissez ce rôle pour la consulter.
      </p>
      <Button as="a" href="#/admin/acces" className="pf-admin__btn-examiner">
        Changer de rôle
      </Button>
    </div>
  );
}

/* ───────────── Vue d'ensemble ───────────── */

function VueEnsemble({ admin, setInfo }) {
  const [comparer, setComparer] = useState(false);
  const aTraiter = Object.values(admin.statuts).filter((s) => s === "attente").length;
  const signalementOuvert = admin.statuts.ANN2043 === "attente";
  const decision2043 = admin.statuts.ANN2043;
  const vendeurAVerifier = admin.vendeur === "Vendeur vérifié" ? 0 : 1;

  return (
    <div className="pf-admin__contenu pf-admin__contenu--serre">
      <h1 className="pf-h2">Vue d’ensemble</h1>
      <p className="pf-body pf-muted">Suivez les ventes réalisées sur le site et les dossiers à traiter.</p>

      <div className="pf-admin__indicateurs">
        {[
          ["Articles vendus", "24", "Janvier – juin · Démo"],
          ["Ventes réalisées", "26", "Cumul toutes périodes · Démo"],
          ["Annonces publiées", "2", "2 en ligne · 0 masquée"],
          ["Vendeurs inscrits", "2", `${2 - vendeurAVerifier} vérifié${vendeurAVerifier ? "" : "s"} · ${vendeurAVerifier} à vérifier`],
        ].map(([titre, valeur, note]) => (
          <div key={titre} className="pf-admin__indicateur">
            <p className="pf-body">{titre}</p>
            <p className="pf-h2 pf-admin__valeur">{valeur}</p>
            <p className="pf-caption pf-muted">{note}</p>
          </div>
        ))}
      </div>

      <span className="pf-badge pf-badge--brand pf-label pf-admin__badge">Données de démonstration</span>

      <div className="pf-admin__cartes-3">
        <div className="pf-admin__carte">
          <p className="pf-label pf-muted">Annonces à traiter</p>
          <p className="pf-h2 pf-admin__valeur">{aTraiter}</p>
          <p className="pf-body">Modifications de fiches existantes</p>
          <Button as="a" href="#/admin/annonces" variant="secondary" className="pf-admin__btn-carte">
            Consulter
          </Button>
        </div>
        <div className="pf-admin__carte">
          <p className="pf-label pf-muted">Vendeur à vérifier</p>
          <p className="pf-h2 pf-admin__valeur">{vendeurAVerifier}</p>
          <p className="pf-body">Nouveau dossier de boutique</p>
          <Button as="a" href="#/admin/vendeurs" variant="secondary" className="pf-admin__btn-carte">
            Consulter
          </Button>
        </div>
        <div className="pf-admin__carte">
          <p className="pf-label pf-muted">Signalement</p>
          <p className="pf-h2 pf-admin__valeur">{signalementOuvert ? 1 : 0}</p>
          <p className="pf-body">{signalementOuvert ? "Lié à ANN2043" : "Signalement clôturé"}</p>
          <Button as="a" href="#/admin/dossier/ANN2043" variant="secondary" className="pf-admin__btn-carte">
            Consulter
          </Button>
        </div>
      </div>

      <GraphiquesVentes />

      <section className="pf-admin__carte pf-admin__carte--large" aria-labelledby="pf-admin-priorite">
        <h2 id="pf-admin-priorite" className="pf-admin__titre-carte">À traiter en priorité</h2>
        <p className="pf-body">ANN2043 · Plaquettes avant — signalement de référence à contrôler</p>
        <p className="pf-body">{BOUTIQUE_ADMIN} · Modification proposée, stock public inchangé : 3</p>
        <span className="pf-badge pf-badge--brand pf-label pf-admin__badge">
          {signalementOuvert
            ? "Signalement ouvert · dossier ANN2043"
            : decision2043 === "Correction demandée"
              ? "Signalement clôturé · correction demandée sur ANN2043"
              : "Signalement clôturé · décision sur ANN2043"}
        </span>
        <Button as="a" href="#/admin/dossier/ANN2043" className="pf-admin__btn-examiner">
          Examiner ANN2043
        </Button>
      </section>

      <section className="pf-admin__perimetre" aria-labelledby="pf-admin-perimetre">
        <h2 id="pf-admin-perimetre" className="pf-admin__titre-carte">Votre périmètre</h2>
        <p className="pf-body">
          Modérez les modifications d’annonces et vérifiez les dossiers vendeurs. Les droits d’accès et paramètres
          globaux restent réservés au Super admin.
        </p>
        <p className="pf-body pf-muted">
          Cette maquette simule des décisions : aucune publication ni vérification réelle.
        </p>
      </section>

      <Button variant="secondary" className="pf-pleine-largeur" aria-haspopup="dialog" onClick={() => setComparer(true)}>
        Comparer les trimestres
      </Button>

      <FenetreComparer ouvert={comparer} onFermer={() => setComparer(false)} />
    </div>
  );
}

function FenetreComparer({ ouvert, onFermer }) {
  return (
    <Fenetre ouvert={ouvert} compacte titre="Comparer les périodes" onFermer={onFermer}>
      <p className="pf-body">Articles vendus · Données de démonstration</p>
      <p className="pf-body">1er trimestre · Janvier à mars</p>
      <p className="pf-h2">9 articles</p>
      <span className="pf-admin__trimestre" style={{ width: "60%" }} aria-hidden="true" />
      <p className="pf-body">2e trimestre · Avril à juin</p>
      <p className="pf-h2">15 articles</p>
      <span className="pf-admin__trimestre" style={{ width: "100%" }} aria-hidden="true" />
      <p className="pf-caption">
        Total semestre : 24 articles. Ventes réalisées : 26 au cumul, toutes périodes (simulation).
      </p>
    </Fenetre>
  );
}

/** Histogramme mensuel + répartition par pièce (partagés par les vues d'ensemble). */
function GraphiquesVentes() {
  const maxMois = Math.max(...VENTES_MOIS.map((m) => m.n));
  const totalPieces = VENTES_PIECES.reduce((t, p) => t + p.n, 0);
  return (
    <div className="pf-admin__ventes">
      <section className="pf-admin__carte pf-admin__carte--mois" aria-labelledby="pf-admin-mois">
        <h2 id="pf-admin-mois" className="pf-admin__titre-carte">24 articles vendus sur le site</h2>
        <p className="pf-body">Janvier – juin · Données de démonstration</p>
        <ul className="pf-admin__histogramme" aria-label="Articles vendus par mois">
          {VENTES_MOIS.map((m) => (
            <li key={m.mois} aria-label={`${m.mois} : ${m.n} articles`}>
              <span className="pf-body" aria-hidden="true">{m.n}</span>
              <span className="pf-admin__barre" style={{ height: `${(m.n / maxMois) * 114}px` }} aria-hidden="true" />
              <span className="pf-body" aria-hidden="true">{m.mois}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="pf-admin__carte pf-admin__carte--pieces" aria-labelledby="pf-admin-pieces">
        <h2 id="pf-admin-pieces" className="pf-admin__titre-carte">Ventes par pièce</h2>
        <p className="pf-body">{totalPieces} articles · Même période</p>
        {VENTES_PIECES.map((p) => (
          <div key={p.nom} className="pf-admin__repartition">
            <p className="pf-body">
              {p.nom} · {p.n} articles
            </p>
            <span className="pf-admin__jauge" aria-hidden="true">
              <span style={{ width: `${(p.n / totalPieces) * 100}%` }} />
            </span>
          </div>
        ))}
      </section>
    </div>
  );
}

/* ───────────── Super admin · Vue globale ───────────── */

function VueGlobale({ admin }) {
  const [comparer, setComparer] = useState(false);
  const vendeurAVerifier = admin.vendeur === "Vendeur vérifié" ? 0 : 1;
  const operateurActif = admin.operateur !== "supprime";

  const modules = [
    {
      titre: "Équipe démo",
      valeur: operateurActif ? "2 comptes" : "1 compte",
      texte: operateurActif ? "1 propriétaire protégé et 1 administrateur fictif." : "1 propriétaire protégé · accès opérateur supprimé.",
      cible: "#/admin/equipe",
    },
    { titre: "Dossiers démo", valeur: "2 parcours", texte: "Modération et vérification des vendeurs.", cible: "#/admin" },
    { titre: "Configuration", valeur: "3 réglages", texte: "Validation, inscriptions et maintenance simulée.", cible: "#/admin/parametres" },
  ];

  return (
    <div className="pf-admin__contenu pf-admin__contenu--serre">
      <h1 className="pf-h2">Vue globale</h1>
      <p className="pf-body pf-muted">
        Environnement de démonstration · Ces données illustrent les modules, pas l’activité réelle de la plateforme.
      </p>

      <div className="pf-admin__indicateurs">
        {[
          ["Articles vendus", "24", "Janvier – juin · Démo"],
          ["Ventes réalisées", "26", "Cumul toutes périodes · Démo"],
          ["Annonces publiées", String(CATALOGUE.length), "2 en ligne · 0 masquée"],
          ["Vendeurs inscrits", "2", `${2 - vendeurAVerifier} vérifié${vendeurAVerifier ? "" : "s"} · ${vendeurAVerifier} à vérifier`],
        ].map(([titre, valeur, note]) => (
          <div key={titre} className="pf-admin__indicateur">
            <p className="pf-body">{titre}</p>
            <p className="pf-h2 pf-admin__valeur">{valeur}</p>
            <p className="pf-caption pf-muted">{note}</p>
          </div>
        ))}
      </div>

      <GraphiquesVentes />

      <div className="pf-admin__modules">
        {modules.map((m) => (
          <section key={m.titre} className="pf-admin__carte pf-admin__module" aria-label={m.titre}>
            <p className="pf-label pf-muted">{m.titre}</p>
            <p className="pf-h2 pf-admin__valeur">{m.valeur}</p>
            <p className="pf-body pf-muted">{m.texte}</p>
            <Button as="a" href={m.cible} variant="secondary" className="pf-pleine-largeur">
              Ouvrir le module
            </Button>
          </section>
        ))}
      </div>

      <section className="pf-admin__carte pf-admin__carte--large pf-admin__pilotage" aria-labelledby="pf-admin-pilotage">
        <h2 id="pf-admin-pilotage" className="pf-admin__titre-carte">Pilotage et suivi</h2>
        <nav className="pf-admin__pilotage-liens" aria-label="Navigation des modules">
          <Button as="a" href="#/admin/equipe" variant="secondary">Équipe et accès</Button>
          <Button as="a" href="#/admin/parametres" variant="secondary">Paramètres</Button>
          <Button as="a" href="#/admin/journal" variant="secondary">Journal de démo</Button>
          <Button as="a" href="#/admin/annonces" variant="secondary">Modération</Button>
        </nav>
      </section>

      <Button as="a" href="#/admin/toutes" variant="secondary" className="pf-pleine-largeur">
        Toutes les annonces · Sans restriction
      </Button>
      <Button variant="secondary" className="pf-pleine-largeur" aria-haspopup="dialog" onClick={() => setComparer(true)}>
        Comparer les trimestres
      </Button>

      <FenetreComparer ouvert={comparer} onFermer={() => setComparer(false)} />
    </div>
  );
}

/* ───────────── Super admin · Toutes les annonces ───────────── */

function Catalogue() {
  const [requete, setRequete] = useState("");
  const [filtre, setFiltre] = useState("toutes"); // toutes | En ligne | En attente | Masquée
  const compter = (s) => CATALOGUE.filter((a) => a.statut === s).length;
  const q = requete.trim().toLowerCase();
  const liste = CATALOGUE.filter(
    (a) =>
      (filtre === "toutes" || a.statut === filtre) &&
      (!q || [a.nom, a.ref, a.vendeur, a.id].some((t) => t.toLowerCase().includes(q)))
  );
  const vendeursAvecAnnonces = new Set(CATALOGUE.map((a) => a.vendeur)).size;

  return (
    <div className="pf-admin__contenu">
      <h1 className="pf-h2">Toutes les annonces</h1>
      <p className="pf-body pf-muted">Catalogue complet · Tous les vendeurs et tous les statuts. Données de démonstration.</p>

      <label className="pf-champ-boutique pf-admin__recherche">
        <span>Rechercher une annonce</span>
        <span className="pf-admin__recherche-zone">
          <img src={searchIcon} alt="" width="24" height="24" />
          <input
            type="search"
            value={requete}
            onChange={(e) => setRequete(e.target.value)}
            placeholder="Pièce, référence ou vendeur…"
          />
        </span>
      </label>

      <div className="pf-admin__filtres pf-admin__filtres--statuts" role="group" aria-label="Statuts des annonces">
        {[
          ["toutes", `Toutes · ${CATALOGUE.length}`],
          ["En ligne", `En ligne · ${compter("En ligne")}`],
          ["En attente", `En attente · ${compter("En attente")}`],
          ["Masquée", `Masquées · ${compter("Masquée")}`],
        ].map(([cle, libelle]) => (
          <Button
            key={cle}
            variant={filtre === cle ? "primary" : "secondary"}
            aria-pressed={filtre === cle}
            onClick={() => setFiltre(cle)}
          >
            {libelle}
          </Button>
        ))}
      </div>

      <section className="pf-admin__carte pf-admin__carte--large" aria-labelledby="pf-admin-catalogue">
        <h2 id="pf-admin-catalogue" className="pf-admin__titre-carte">
          {CATALOGUE.length} annonces au total · 2 vendeurs référencés, {vendeursAvecAnnonces} vendeur avec annonces
        </h2>
        <div className="pf-admin__catalogue" role="table" aria-labelledby="pf-admin-catalogue">
          <div className="pf-admin__catalogue-entete" role="row">
            <span role="columnheader">PIÈCE / RÉFÉRENCE</span>
            <span role="columnheader">VENDEUR</span>
            <span role="columnheader">PRIX</span>
            <span role="columnheader">STOCK</span>
            <span role="columnheader">PUBLICATION</span>
          </div>
          {liste.map((a) => (
            <div key={a.id} className="pf-admin__catalogue-ligne" role="row">
              <span role="cell" className="pf-admin__compte">
                <span>{a.nom}</span>
                <span className="pf-muted">{a.ref}</span>
              </span>
              <span role="cell" className="pf-admin__compte">
                <span>{a.vendeur}</span>
                <span className="pf-muted">{a.lieu}</span>
              </span>
              <span role="cell" data-libelle="Prix">{a.prix}</span>
              <span role="cell" data-libelle="Stock">{a.stock}</span>
              <span role="cell" data-libelle="Publication">
                <span className={`pf-badge-etat ${a.statut === "En ligne" ? "pf-badge-etat--valide" : a.statut === "En attente" ? "pf-badge-etat--attention" : "pf-badge-etat--neutre"}`}>
                  {a.statut}
                </span>
              </span>
            </div>
          ))}
          {liste.length === 0 && (
            <p className="pf-body pf-muted pf-admin__catalogue-vide" role="row">
              <span role="cell">Aucune annonce ne correspond à cette recherche ou à ce statut.</span>
            </p>
          )}
        </div>
      </section>

      <p className="pf-caption pf-muted">
        Les 2 annonces publiques sont affichées, même lorsqu’une modification est en cours de vérification. Les demandes
        de modification restent dans la modération.
      </p>
    </div>
  );
}

/* ───────────── Modération des annonces ───────────── */

function Moderation({ admin }) {
  const [filtre, setFiltre] = useState("attente"); // attente | traitees
  const ids = Object.keys(DOSSIERS);
  const aTraiter = ids.filter((i) => admin.statuts[i] === "attente");
  const traitees = ids.filter((i) => admin.statuts[i] !== "attente");
  const liste = filtre === "attente" ? aTraiter : traitees;

  return (
    <div className="pf-admin__contenu">
      <h1 className="pf-h2">Modération des annonces</h1>
      <p className="pf-body pf-muted">
        Deux dossiers de modification — les produits du catalogue public restent inchangés.
      </p>
      <span className="pf-badge pf-badge--brand pf-label pf-admin__badge">Données de démonstration</span>

      <div className="pf-admin__filtres" role="group" aria-label="Filtrer les dossiers">
        <Button
          variant={filtre === "attente" ? "primary" : "secondary"}
          aria-pressed={filtre === "attente"}
          onClick={() => setFiltre("attente")}
        >
          À traiter
        </Button>
        <Button
          variant={filtre === "traitees" ? "primary" : "secondary"}
          aria-pressed={filtre === "traitees"}
          onClick={() => setFiltre("traitees")}
        >
          Traitées
        </Button>
        <p className="pf-admin__nombre">
          <span className="pf-caption pf-muted">{filtre === "attente" ? "Dossiers à traiter :" : "Dossiers traités :"}</span>
          <span className="pf-label pf-muted">{liste.length}</span>
        </p>
      </div>

      <section className="pf-admin__file" aria-labelledby="pf-admin-file">
        <h2 id="pf-admin-file" className="pf-admin__titre-carte">
          {filtre === "attente" ? "File de modération" : "Dossiers traités"}
        </h2>
        {liste.length === 0 && (
          <p className="pf-body pf-muted">
            {filtre === "attente" ? "Aucun dossier à traiter." : "Aucun dossier traité pour le moment."}
          </p>
        )}
        {liste.map((i) => {
          const d = DOSSIERS[i];
          const statut = admin.statuts[i];
          return (
            <article key={i} className="pf-admin__carte pf-admin__ligne">
              <img className="pf-admin__vignette" src={d.photo} alt="" />
              <div className="pf-admin__resume">
                <h3 className="pf-admin__titre-carte">
                  {d.id} · {d.nom}
                </h3>
                <p className="pf-body">
                  {d.prix} · Réf. {d.ref} · {d.vehiculeCourt}
                </p>
                <p className="pf-body pf-muted">{BOUTIQUE_ADMIN} — modification de démonstration</p>
                <span className="pf-badge pf-badge--brand pf-label pf-admin__badge">
                  {statut === "attente" ? "À traiter" : statut}
                </span>
              </div>
              <Button as="a" href={`#/admin/dossier/${i}`} variant="secondary" className="pf-admin__btn-ouvrir">
                Ouvrir {i}
              </Button>
            </article>
          );
        })}
      </section>

      <p className="pf-body pf-muted">
        La modération ne change ni les prix, ni les stocks publics (3 plaquettes / 1 filtre).
      </p>
    </div>
  );
}

/* ───────────── Détail du dossier ───────────── */

const POINTS = [
  ["photo", "Photo vérifiée"],
  ["reference", "Référence vérifiée"],
  ["compatibilite", "Compatibilité vérifiée"],
];

function Dossier({ id, admin, enregistrer, setInfo }) {
  const d = DOSSIERS[id];
  const statut = admin.statuts[id];
  const enAttente = statut === "attente";
  const [coches, setCoches] = useState({ photo: false, reference: false, compatibilite: false });
  const [fenetre, setFenetre] = useState(null); // null | "valider" | "corriger"
  const [motif, setMotif] = useState("");
  const toutCoche = POINTS.every(([k]) => coches[k]);

  const dejaTraite = "Ce dossier a déjà été traité. Une décision ne peut pas être comptée deux fois.";

  const valider = () => {
    if (!enAttente) return setInfo(dejaTraite);
    if (!toutCoche)
      return setInfo(
        "Vérifiez les trois points de la checklist. Seul un Admin ou Super admin peut décider d’un dossier encore à traiter."
      );
    setFenetre("valider");
  };

  const corriger = () => {
    if (!enAttente) return setInfo(dejaTraite);
    setMotif("");
    setFenetre("corriger");
  };

  const confirmerValidation = () => {
    enregistrer(id, "Validée", `Modification validée · ${id} · AutoPièces Dakar · modification de démonstration`);
    setFenetre(null);
  };

  const confirmerCorrection = () => {
    if (!motif) {
      setFenetre(null);
      setInfo("Choisissez d’abord un motif de correction obligatoire.");
      return;
    }
    enregistrer(id, "Correction demandée", `Correction demandée · ${id} · motif : ${motif}`);
    setFenetre(null);
  };

  return (
    <div className="pf-admin__contenu">
      <h1 className="pf-h2">Détail du dossier</h1>
      <p className="pf-body pf-muted">Contrôlez la modification proposée avant de prendre une décision.</p>
      <span className="pf-badge pf-badge--brand pf-label pf-admin__badge">Données de démonstration</span>

      <nav className="pf-admin__selection" aria-label="Sélection du dossier">
        {Object.keys(DOSSIERS).map((i) => (
          <Button
            key={i}
            as="a"
            href={`#/admin/dossier/${i}`}
            variant={i === id ? "primary" : "secondary"}
            aria-current={i === id ? "page" : undefined}
          >
            Dossier {i}
          </Button>
        ))}
        <Button as="a" href="#/admin/annonces" variant="secondary">
          Retour à la liste
        </Button>
      </nav>

      <article className="pf-admin__carte pf-admin__proposition">
        <img className="pf-admin__apercu" src={d.photo} alt={`Aperçu · ${d.nom}`} />
        <div className="pf-admin__donnees">
          <h2 className="pf-admin__titre-carte">
            {d.id} · {d.nom}
          </h2>
          <p className="pf-admin__titre-carte pf-admin__prix">
            {d.prix} · Réf. {d.ref}
          </p>
          <p className="pf-body">Compatibilité : {d.compatibilite}</p>
          <p className="pf-body">Boutique : {BOUTIQUE_ADMIN} · Déjà vérifiée</p>
          <span className="pf-badge pf-badge--brand pf-label pf-admin__badge" role="status">
            {enAttente ? "À traiter" : statut}
          </span>
          <p className="pf-body pf-muted">{d.signalement}</p>
        </div>
      </article>

      <section className="pf-admin__carte pf-admin__carte--large" aria-labelledby="pf-admin-checklist">
        <h2 id="pf-admin-checklist" className="pf-admin__titre-carte">Checklist avant validation</h2>
        <p className="pf-body">Confirmez les trois points. La décision reste une simulation.</p>
        <div className="pf-controle-meca">
          <p className="pf-controle-meca__titre">Contrôle par le mécanicien partenaire</p>
          <p>
            Réf. {d.ref} ↔ Toyota Corolla déclarée. Année exacte, motorisation et preuve catalogue OE à compléter.
          </p>
          <p>
            Vérifier le numéro OE du véhicule dans le catalogue constructeur. Si la référence est un équivalent,
            contrôler son rattachement au numéro OE.
          </p>
          <span className="pf-badge-etat pf-badge-etat--attention">Compatibilité à confirmer</span>
          <p>État actuel : contrôle incomplet. Ne pas afficher cette pièce parmi les résultats compatibles.</p>
          <span className="pf-badge-etat pf-badge-etat--valide">Compatibilité vérifiée</span>
          <p>
            Aperçu du badge réservé à une correspondance exacte validée par le mécanicien partenaire : référence (ou
            équivalent rattaché au numéro OE) et véhicule complet.
          </p>
        </div>
        <div className="pf-admin__points">
          {POINTS.map(([k, libelle]) => (
            <Button
              key={k}
              variant="secondary"
              aria-pressed={coches[k]}
              className={coches[k] ? "pf-btn--choisi" : ""}
              onClick={() => setCoches((c) => ({ ...c, [k]: !c[k] }))}
            >
              {coches[k] ? "✓" : "○"} {libelle}
            </Button>
          ))}
        </div>
      </section>

      <div className="pf-admin__decision">
        <Button aria-haspopup="dialog" onClick={valider}>
          Valider la modification
        </Button>
        <Button variant="secondary" aria-haspopup="dialog" onClick={corriger}>
          Demander une correction
        </Button>
      </div>

      <p className="pf-body pf-muted">
        Le stock public ne sera pas modifié. Une décision déjà prise ne peut pas être comptée deux fois.
      </p>

      <Fenetre
        ouvert={fenetre === "valider"}
        titre="Valider cette modification ?"
        avecFermer={false}
        onFermer={() => setFenetre(null)}
      >
        <p className="pf-body">
          La décision sera enregistrée dans le journal de démonstration. Le catalogue et les stocks publics ne
          changent pas.
        </p>
        <Button className="pf-pleine-largeur" onClick={confirmerValidation}>
          Confirmer la validation
        </Button>
        <Button variant="secondary" className="pf-pleine-largeur" onClick={() => setFenetre(null)}>
          Annuler
        </Button>
      </Fenetre>

      <Fenetre
        ouvert={fenetre === "corriger"}
        titre="Demander une correction"
        avecFermer={false}
        onFermer={() => setFenetre(null)}
      >
        <p className="pf-body">Choisissez un motif obligatoire, puis confirmez l’envoi simulé au vendeur.</p>
        <p className="pf-label pf-admin__motif" role="status">
          {motif || "Aucun motif sélectionné"}
        </p>
        {MOTIFS.map((m) => (
          <Button
            key={m}
            variant="secondary"
            aria-pressed={motif === m}
            className={`pf-pleine-largeur${motif === m ? " pf-btn--choisi" : ""}`}
            onClick={() => setMotif(m)}
          >
            {m}
          </Button>
        ))}
        <Button className="pf-pleine-largeur" onClick={confirmerCorrection}>
          Confirmer la correction
        </Button>
        <Button variant="secondary" className="pf-pleine-largeur" onClick={() => setFenetre(null)}>
          Annuler
        </Button>
      </Fenetre>
    </div>
  );
}

/* ───────────── Vérification des vendeurs ───────────── */

function Vendeurs({ admin, setInfo }) {
  const [filtre, setFiltre] = useState("tous"); // tous | attente | verifies
  const [fenetre, setFenetre] = useState(null); // null | apercu | valider | completer
  const v = VENDEUR_DOSSIER;
  const statut = admin.vendeur;
  const verifie = statut === "Vendeur vérifié";

  const lignes = [
    { nom: "AutoPièces Dakar", lieu: "Pikine, Dakar", statut: "Vendeur vérifié", verifie: true },
    {
      nom: v.nom,
      lieu: `${v.ville} · ${v.ref}`,
      statut: verifie ? "Vendeur vérifié" : statut === "attente" ? "À vérifier · Dossier ci-dessous" : "À compléter · Dossier ci-dessous",
      verifie,
    },
  ];
  const nbVerifies = lignes.filter((l) => l.verifie).length;
  const visibles = lignes.filter((l) => filtre === "tous" || (filtre === "verifies" ? l.verifie : !l.verifie));

  const decider = (suite) => {
    if (statut !== "attente") {
      setInfo({
        titre: "Action non disponible",
        texte: "Ce dossier a déjà reçu une décision, ou votre rôle ne permet pas cette action.",
      });
      return;
    }
    setFenetre(suite);
  };

  const confirmer = (nouveau, texte) => {
    journaliser(admin, { vendeur: nouveau }, texte);
    setFenetre(null);
  };

  return (
    <div className="pf-admin__contenu pf-admin__contenu--serre">
      <h1 className="pf-h2">Vérification des vendeurs</h1>
      <p className="pf-body pf-muted">Tous les vendeurs et leurs statuts de vérification · Données de démonstration.</p>

      <section className="pf-admin__carte pf-admin__carte--large pf-admin__carte--dense" aria-labelledby="pf-admin-vendeurs">
        <h2 id="pf-admin-vendeurs" className="pf-admin__titre-carte">Tous les vendeurs · 2</h2>
        <div className="pf-admin__filtres pf-admin__filtres--serres" role="group" aria-label="Filtrer les vendeurs">
          {[
            ["tous", `Tous · ${lignes.length}`],
            ["attente", `À vérifier · ${lignes.length - nbVerifies}`],
            ["verifies", `Vérifiés · ${nbVerifies}`],
          ].map(([cle, libelle]) => (
            <Button
              key={cle}
              variant={filtre === cle ? "primary" : "secondary"}
              aria-pressed={filtre === cle}
              onClick={() => setFiltre(cle)}
            >
              {libelle}
            </Button>
          ))}
        </div>
        <ul className="pf-admin__vendeurs">
          <li className="pf-admin__vendeur pf-admin__vendeur--entete" aria-hidden="true">
            <span>Vendeur</span>
            <span>Localisation</span>
            <span>Statut</span>
          </li>
          {visibles.map((l) => (
            <li key={l.nom} className="pf-admin__vendeur">
              <span className="pf-label">{l.nom}</span>
              <span className="pf-muted">{l.lieu}</span>
              <span>
                <span className={`pf-badge-etat ${l.verifie ? "pf-badge-etat--valide" : "pf-badge-etat--attention"}`}>{l.statut}</span>
              </span>
            </li>
          ))}
          {visibles.length === 0 && <li className="pf-body pf-muted">Aucun vendeur dans ce filtre.</li>}
        </ul>
      </section>

      <section className="pf-admin__carte pf-admin__carte--large pf-admin__carte--dense" aria-labelledby="pf-admin-horizon">
        <h2 id="pf-admin-horizon" className="pf-admin__titre-carte">
          {v.nom} · {v.ville}
        </h2>
        <span className={`pf-badge-etat ${verifie ? "pf-badge-etat--valide" : "pf-badge-etat--attention"}`} role="status">
          {statut === "attente" ? "À vérifier" : statut}
        </span>
        <p className="pf-body pf-muted">
          {statut === "attente" ? "Dossier reçu · en attente de décision" : "Décision enregistrée · dossier de démonstration"}
        </p>

        <div className="pf-controle-meca">
          <p className="pf-controle-meca__titre">Boutique {v.nom}</p>
          <span className={`pf-badge-etat ${verifie ? "pf-badge-etat--valide" : "pf-badge-etat--neutre"}`}>
            {verifie ? "Publiée" : "Non publiée"}
          </span>
          <p>{v.ville} · Vente de pièces automobiles</p>
          <p>
            {verifie
              ? "Catalogue public : aucune annonce publiée pour le moment."
              : "Catalogue public : aucune annonce affichée. La boutique reste privée tant que le dossier vendeur n’est pas approuvé."}
          </p>
        </div>

        <div className="pf-admin__infos-dossier">
          <div className="pf-admin__infos-boutique">
            <h3 className="pf-admin__titre-carte">Informations de démonstration</h3>
            <dl className="pf-admin__fiche">
              <div><dt>Activité</dt><dd>Vente de pièces automobiles</dd></div>
              <div><dt>Localisation</dt><dd>{v.ville}</dd></div>
              <div><dt>Dossier boutique</dt><dd>{v.ref}</dd></div>
            </dl>
            <p className="pf-caption pf-muted">Aucun numéro personnel ni courriel réel.</p>
          </div>
          <div className="pf-admin__justificatif">
            <h3 className="pf-admin__titre-carte">Justificatif de démonstration</h3>
            <p className="pf-body">Aucun document réel n’est joint à cette maquette.</p>
            <Button variant="secondary" className="pf-admin__btn-carte" aria-haspopup="dialog" onClick={() => setFenetre("apercu")}>
              Voir l’aperçu
            </Button>
          </div>
        </div>

        <h3 className="pf-admin__titre-carte">Décision sur le dossier</h3>
        <p className="pf-body">
          Validez le dossier fictif ou demandez un complément. La boutique publique AutoPièces Dakar reste déjà vérifiée.
        </p>
        <div className="pf-admin__decision pf-admin__decision--vendeur">
          <Button aria-haspopup="dialog" onClick={() => decider("valider")}>
            Valider le vendeur
          </Button>
          <Button variant="secondary" aria-haspopup="dialog" onClick={() => decider("completer")}>
            Dossier à compléter
          </Button>
        </div>
      </section>

      <section className="pf-admin__perimetre" aria-labelledby="pf-admin-simulation">
        <h2 id="pf-admin-simulation" className="pf-admin__titre-carte">Pas de vérification réelle</h2>
        <p className="pf-body">
          Aucune identité, pièce justificative ou donnée personnelle n’est collectée. Les actions produisent seulement un
          statut et un événement de démonstration.
        </p>
      </section>

      <Fenetre ouvert={fenetre === "apercu"} titre="Justificatif de démonstration" avecFermer={false} onFermer={() => setFenetre(null)}>
        <p className="pf-body">
          Les vrais documents ne sont pas joints. Cet aperçu ne représente aucune identité ni pièce officielle.
        </p>
        <Button variant="secondary" className="pf-pleine-largeur" onClick={() => setFenetre(null)}>
          Fermer l’aperçu
        </Button>
      </Fenetre>

      <Fenetre ouvert={fenetre === "valider"} titre={`Valider ${v.nom} ?`} avecFermer={false} onFermer={() => setFenetre(null)}>
        <p className="pf-body">
          Confirmez la décision sur le dossier fictif {v.ref}. Aucun document ni contrôle réel n’est effectué.
        </p>
        <Button className="pf-pleine-largeur" onClick={() => confirmer("Vendeur vérifié", `Vendeur validé · ${v.nom} · ${v.ref}`)}>
          Confirmer le vendeur
        </Button>
        <Button variant="secondary" className="pf-pleine-largeur" onClick={() => setFenetre(null)}>
          Annuler
        </Button>
      </Fenetre>

      <Fenetre ouvert={fenetre === "completer"} titre="Demander un complément ?" avecFermer={false} onFermer={() => setFenetre(null)}>
        <p className="pf-body">
          Motif : justificatif à compléter. Le dossier fictif passera au statut « À compléter ». Aucun message réel ne sera
          envoyé.
        </p>
        <Button
          className="pf-pleine-largeur"
          onClick={() => confirmer("À compléter", `Complément demandé · ${v.nom} · motif : justificatif à compléter`)}
        >
          Confirmer le complément
        </Button>
        <Button variant="secondary" className="pf-pleine-largeur" onClick={() => setFenetre(null)}>
          Annuler
        </Button>
      </Fenetre>
    </div>
  );
}

/* ───────────── Super admin · Équipe et accès ───────────── */

function Equipe({ admin, setInfo, voirRoles }) {
  const [fenetre, setFenetre] = useState(null); // null | matrice | supprimer | gerer
  const [nouveauRole, setNouveauRole] = useState("");
  const matrice = fenetre === "matrice";
  const setMatrice = (v) => setFenetre(v ? "matrice" : null);
  const operateurActif = admin.operateur !== "supprime";

  const supprimer = () => {
    journaliser(admin, { operateur: "supprime" }, "Accès supprimé · Opérateur démo · annonces conservées");
    setFenetre(null);
  };

  const gerer = () => {
    if (!operateurActif) {
      setInfo({
        titre: "Aucun accès à gérer",
        texte: "L’accès de l’Opérateur démo a été supprimé. Seul le propriétaire protégé reste dans l’équipe.",
      });
      return;
    }
    setNouveauRole("");
    setFenetre("gerer");
  };

  const ajouterRole = () => {
    const nom = nouveauRole.trim() || "Responsable vendeurs";
    journaliser(admin, { roleOperateur: `Admin · ${nom}` }, `Rôle ajouté · Opérateur démo · ${nom}`);
    setFenetre(null);
  };

  return (
    <div className="pf-admin__contenu">
      <h1 className="pf-h2">Équipe et accès</h1>
      <p className="pf-body pf-muted" role="status">
        {operateurActif
          ? "Tous les administrateurs de la plateforme. Consultez leurs rôles ou supprimez un accès, après confirmation."
          : "Accès de l’Opérateur démo supprimé. Le propriétaire reste protégé. Les annonces sont conservées. Démonstration."}
      </p>

      <section className="pf-admin__carte pf-admin__carte--large" aria-labelledby="pf-admin-equipe">
        <h2 id="pf-admin-equipe" className="pf-admin__titre-carte">Liste des administrateurs</h2>
        <div className="pf-admin__tableau" role="table" aria-labelledby="pf-admin-equipe">
          <div className="pf-admin__tableau-entete" role="row">
            <span role="columnheader">Compte</span>
            <span role="columnheader">Rôle</span>
            <span role="columnheader">Statut</span>
            <span role="columnheader">Actions</span>
          </div>
          <div className="pf-admin__tableau-ligne" role="row">
            <span role="cell" className="pf-admin__compte">
              <span className="pf-label">Propriétaire démo · Vous</span>
              <span className="pf-caption pf-muted">Compte actuel protégé</span>
            </span>
            <span role="cell" className="pf-label pf-admin__valeur">Super admin</span>
            <span role="cell"><span className="pf-badge-etat pf-badge-etat--valide">Actif · Protégé</span></span>
            <span role="cell">
              <Button
                variant="secondary"
                className="pf-admin__btn-action"
                aria-haspopup="dialog"
                onClick={() =>
                  setInfo({
                    titre: "Propriétaire protégé",
                    texte:
                      "Le propriétaire actuel ne peut ni être suspendu ni perdre son rôle. Au moins un Super admin est toujours conservé.",
                  })
                }
              >
                Pourquoi protégé ?
              </Button>
            </span>
          </div>
          {operateurActif && (
            <div className="pf-admin__tableau-ligne" role="row">
              <span role="cell" className="pf-admin__compte">
                <span className="pf-label">Opérateur démo</span>
                <span className="pf-caption pf-muted">Compte fictif · Aucun email personnel</span>
              </span>
              <span role="cell" className="pf-label pf-admin__valeur">{admin.roleOperateur}</span>
              <span role="cell"><span className="pf-badge-etat pf-badge-etat--valide">Actif</span></span>
              <span role="cell" className="pf-admin__actions-ligne">
                <Button variant="secondary" className="pf-admin__btn-action" aria-haspopup="dialog" onClick={voirRoles}>
                  Voir les rôles
                </Button>
                <Button variant="secondary" className="pf-admin__btn-action" aria-haspopup="dialog" onClick={() => setFenetre("supprimer")}>
                  Supprimer
                </Button>
              </span>
            </div>
          )}
        </div>
      </section>

      <section className="pf-admin__carte pf-admin__carte--large" aria-labelledby="pf-admin-matrice">
        <h2 id="pf-admin-matrice" className="pf-admin__titre-carte">Matrice des permissions</h2>
        <p className="pf-body pf-muted">Trois rôles distincts : Modérateur, Admin et Super admin.</p>
        <div className="pf-admin__decision pf-admin__decision--vendeur">
          <Button aria-haspopup="dialog" onClick={gerer}>
            Gérer les rôles et les accès
          </Button>
          <Button variant="secondary" aria-haspopup="dialog" onClick={() => setMatrice(true)}>
            Afficher la matrice complète
          </Button>
        </div>
      </section>

      <p className="pf-caption pf-muted">
        Le propriétaire actuel est protégé. Une suppression retire uniquement l’accès d’administration, pas les annonces.
      </p>

      <Fenetre ouvert={matrice} compacte large titre="Matrice des permissions" onFermer={() => setMatrice(false)}>
        <div className="pf-admin__matrice-defile">
          <table className="pf-admin__matrice">
            <thead>
              <tr>
                <th scope="col">Périmètre</th>
                <th scope="col">Modérateur</th>
                <th scope="col">Admin</th>
                <th scope="col" className="pf-admin__valeur">Super admin</th>
              </tr>
            </thead>
            <tbody>
              {MATRICE.map(([perimetre, moderateur, adm]) => (
                <tr key={perimetre}>
                  <th scope="row">{perimetre}</th>
                  <td>{moderateur ? "Autorisé" : "Non autorisé"}</td>
                  <td>{adm ? "Autorisé" : "Non autorisé"}</td>
                  <td className="pf-admin__valeur">Autorisé</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Fenetre>

      <Fenetre ouvert={fenetre === "supprimer"} titre="Supprimer cet accès ?" avecFermer={false} onFermer={() => setFenetre(null)}>
        <p className="pf-body pf-muted">
          Opérateur démo perdra son accès administrateur. Ses annonces seront conservées. Le propriétaire actuel ne peut
          pas être supprimé.
        </p>
        <p className="pf-admin__titre-carte pf-admin__valeur">Simulation : aucun compte réel n’est supprimé.</p>
        <Button className="pf-pleine-largeur" onClick={supprimer}>
          Supprimer l’accès
        </Button>
        <Button variant="secondary" className="pf-pleine-largeur" onClick={() => setFenetre(null)}>
          Annuler
        </Button>
      </Fenetre>

      <Fenetre
        ouvert={fenetre === "gerer"}
        surtitre="SUPER ADMIN"
        titre="Gérer les rôles"
        avecFermer={false}
        onFermer={() => setFenetre(null)}
      >
        <p className="pf-caption pf-muted">Données de démonstration · Aucun accès réel</p>
        <p className="pf-admin__titre-carte">Opérateur démo</p>
        <p className="pf-body">Rôle actuel : {admin.roleOperateur}</p>
        <div className="pf-admin__role-sup">
          <p className="pf-admin__titre-carte">Ajouter un rôle</p>
          <label className="pf-champ-boutique">
            <span>Nom du rôle supplémentaire</span>
            <input
              type="text"
              value={nouveauRole}
              onChange={(e) => setNouveauRole(e.target.value)}
              placeholder="Responsable vendeurs"
            />
          </label>
          <p className="pf-body">Accès inclus</p>
          <ul className="pf-admin__acces-inclus pf-body">
            {ACCES_ROLE_SUP.map((a) => (
              <li key={a}>✓ {a}</li>
            ))}
          </ul>
          <p className="pf-body pf-muted">
            Non autorisés : équipe et accès, suppression d’administrateurs, paramètres globaux.
          </p>
        </div>
        <p className="pf-body pf-muted">
          Le rôle Admin est conservé. Les responsabilités du rôle supplémentaire s’ajoutent à ses accès.
        </p>
        <Button className="pf-pleine-largeur" onClick={ajouterRole}>
          Ajouter le rôle supplémentaire
        </Button>
        <Button variant="secondary" className="pf-pleine-largeur" onClick={() => setFenetre(null)}>
          Annuler
        </Button>
      </Fenetre>
    </div>
  );
}

/* ───────────── Super admin · Paramètres globaux ───────────── */

function Parametres({ admin }) {
  const [brouillon, setBrouillon] = useState(admin.parametres);
  const [etat, setEtat] = useState("Configuration enregistrée · Démo");
  const [confirmer, setConfirmer] = useState(false);
  const libelle = (p, valeurs) => (valeurs[p.cle] ? p.oui : p.non);

  const changer = (cle, valeur) => {
    setBrouillon((b) => ({ ...b, [cle]: valeur }));
    setEtat("Brouillon modifié · Non enregistré");
  };

  const enregistrer = () => {
    journaliser(admin, { parametres: brouillon }, "Paramètres globaux enregistrés · configuration de démonstration");
    setEtat("Configuration enregistrée · Démo");
    setConfirmer(false);
  };

  return (
    <div className="pf-admin__contenu">
      <h1 className="pf-h2">Paramètres globaux</h1>
      <p className="pf-body pf-muted">
        Préparez vos changements, puis confirmez leur enregistrement. Annuler restaure les valeurs enregistrées.
      </p>

      <div className="pf-admin__perimetre pf-admin__perimetre--serre pf-admin__valeur" role="status">
        <p className="pf-admin__titre-carte pf-admin__valeur">Démo · Aucun effet sur le site public</p>
        <p className="pf-body">{etat}</p>
      </div>

      <section className="pf-admin__carte pf-admin__carte--large" aria-labelledby="pf-admin-brouillon">
        <h2 id="pf-admin-brouillon" className="pf-admin__titre-carte">Brouillon</h2>
        {PARAMETRES.map((p) => (
          <div key={p.cle} className="pf-admin__reglage" role="group" aria-labelledby={`pf-reglage-${p.cle}`}>
            <div className="pf-admin__reglage-texte">
              <p id={`pf-reglage-${p.cle}`} className="pf-label">{p.nom}</p>
              <p className="pf-caption pf-muted">{p.aide}</p>
            </div>
            <p className="pf-label pf-admin__valeur pf-admin__reglage-etat">{libelle(p, brouillon)}</p>
            <button
              type="button"
              role="switch"
              aria-checked={brouillon[p.cle]}
              aria-labelledby={`pf-reglage-${p.cle}`}
              className="pf-interrupteur"
              onClick={() => changer(p.cle, !brouillon[p.cle])}
            >
              <span className="pf-interrupteur__curseur" aria-hidden="true" />
            </button>
          </div>
        ))}
        <p className="pf-caption pf-muted">Aucun brouillon n’est publié ni ajouté au journal.</p>
      </section>

      <div className="pf-admin__decision pf-admin__decision--parametres">
        <Button aria-haspopup="dialog" onClick={() => setConfirmer(true)}>
          Enregistrer les changements
        </Button>
        <Button
          variant="secondary"
          onClick={() => {
            setBrouillon(admin.parametres);
            setEtat("Brouillon restauré · Valeurs enregistrées");
          }}
        >
          Annuler les modifications
        </Button>
      </div>

      <section className="pf-admin__carte pf-admin__carte--large" aria-labelledby="pf-admin-enregistrees">
        <h2 id="pf-admin-enregistrees" className="pf-admin__titre-carte">Valeurs enregistrées</h2>
        <dl className="pf-admin__valeurs">
          {PARAMETRES.map((p) => (
            <div key={p.cle}>
              <dt className="pf-label">{p.nom}</dt>
              <dd className="pf-body pf-admin__valeur">{libelle(p, admin.parametres)}</dd>
            </div>
          ))}
        </dl>
      </section>

      <Fenetre ouvert={confirmer} titre="Enregistrer les paramètres ?" avecFermer={false} onFermer={() => setConfirmer(false)}>
        <p className="pf-body pf-muted">
          Démo uniquement. La maintenance ne bloque pas le site public. Les valeurs ne sont enregistrées qu’après
          confirmation.
        </p>
        <dl className="pf-admin__valeurs pf-admin__valeurs--fenetre">
          {PARAMETRES.map((p) => (
            <div key={p.cle}>
              <dt className="pf-label">{p.nom}</dt>
              <dd className="pf-body pf-admin__valeur">{libelle(p, brouillon)}</dd>
            </div>
          ))}
        </dl>
        <Button className="pf-pleine-largeur" onClick={enregistrer}>
          Confirmer l’enregistrement
        </Button>
        <Button variant="secondary" className="pf-pleine-largeur" onClick={() => setConfirmer(false)}>
          Retour aux réglages
        </Button>
      </Fenetre>
    </div>
  );
}

/* ───────────── Super admin · Journal d'audit ───────────── */

function Journal({ admin }) {
  const [vue, setVue] = useState("session"); // session | exemples
  const [detail, setDetail] = useState(false);
  const derniere = admin.journal[admin.journal.length - 1];
  // Compatibilité avec d'anciennes entrées enregistrées en simple texte
  const texte = typeof derniere === "string" ? derniere : derniere?.texte;
  const role = typeof derniere === "string" ? "Admin" : derniere?.role;

  return (
    <div className="pf-admin__contenu">
      <h1 className="pf-h2">Journal de démonstration</h1>
      <p className="pf-body pf-muted">
        Les actions de modération et les décisions sur les accès alimentent ce journal de démonstration.
      </p>

      <p className="pf-admin__compteur-journal" role="status">
        <span className="pf-admin__titre-carte pf-admin__valeur">Actions réussies · Session en cours</span>
        <span className="pf-h2 pf-admin__valeur">{admin.evenements}</span>
      </p>

      <div className="pf-admin__selection pf-admin__selection--journal" role="group" aria-label="Périmètre du journal">
        <Button
          variant={vue === "session" ? "primary" : "secondary"}
          aria-pressed={vue === "session"}
          onClick={() => setVue("session")}
        >
          Session en cours
        </Button>
        <Button
          variant={vue === "exemples" ? "primary" : "secondary"}
          aria-pressed={vue === "exemples"}
          onClick={() => setVue("exemples")}
        >
          Exemples pédagogiques
        </Button>
      </div>

      {vue === "session" ? (
        <section className="pf-admin__carte pf-admin__carte--large" aria-label="Session partagée">
          {texte ? (
            <div className="pf-admin__derniere">
              <h2 className="pf-admin__titre-carte">Dernière action de la session</h2>
              <p className="pf-body">{texte}</p>
              <p className="pf-label">
                Rôle au moment de l’action : <span className="pf-admin__valeur">{role}</span>
              </p>
              <button type="button" className="pf-btn pf-btn--secondary pf-admin__btn-detail" aria-haspopup="dialog" onClick={() => setDetail(true)}>
                Voir le détail
              </button>
            </div>
          ) : (
            <div className="pf-admin__vide">
              <h2 className="pf-admin__titre-carte">Aucune action dans cette session</h2>
              <p className="pf-body pf-muted">
                Confirmez une modération, une vérification, un changement d’accès ou des paramètres pour alimenter ce
                journal.
              </p>
            </div>
          )}
          <p className="pf-caption pf-muted">
            Session de prototype : compteur cumulatif, dernière description seulement. Pas d’historique complet ni
            d’horaires de production.
          </p>
        </section>
      ) : (
        <section className="pf-admin__carte pf-admin__carte--large" aria-labelledby="pf-admin-exemples">
          <h2 id="pf-admin-exemples" className="pf-admin__titre-carte">Exemples pédagogiques · Non comptabilisés</h2>
          <ul className="pf-admin__exemples pf-body">
            <li>Admin → annonce refusée avec motif</li>
            <li>Super admin → rôle de l’opérateur changé</li>
            <li>Super admin → paramètres enregistrés</li>
          </ul>
          <p className="pf-caption pf-muted">
            Ces exemples ne sont ni des événements réels ni des actions exécutées dans cette session.
          </p>
        </section>
      )}

      <p className="pf-caption pf-muted">
        Données et permissions simulées. Aucun fichier réel téléchargé ; aucun export n’est proposé dans cette
        démonstration.
      </p>

      <Fenetre ouvert={detail} titre="Détail de la session" onFermer={() => setDetail(false)}>
        <p className="pf-body pf-muted">
          Dernière action partagée entre Admin et Super admin. Le changement de rôle ne réinitialise pas le journal.
        </p>
        <p className="pf-label">Description</p>
        <p className="pf-body pf-admin__valeur">{texte || "Aucune action dans cette session."}</p>
        <p className="pf-label">Rôle au moment de l’action</p>
        <p className="pf-body pf-admin__valeur">{role || "—"}</p>
        <p className="pf-label">Total des actions réussies</p>
        <p className="pf-h2 pf-admin__valeur">{admin.evenements}</p>
        <p className="pf-caption pf-muted">
          Aucun horodatage de production. Seuls la dernière description et le compteur sont conservés.
        </p>
      </Fenetre>
    </div>
  );
}

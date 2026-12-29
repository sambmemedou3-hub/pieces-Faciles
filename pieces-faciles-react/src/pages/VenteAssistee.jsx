import { useState } from "react";
import Button from "../components/Button.jsx";
import Fenetre from "../components/Fenetre.jsx";
import { navigate } from "../router.js";
import logo from "../assets/logo.png";
import photoPlaquettes from "../assets/plaquettes.png";
import "../styles/vente-assistee.css";

/**
 * Vente assistée (maquettes 01 à 09) : le vendeur appelle un agent, l'agent remplit le dossier,
 * l'équipe du point relais photographie la pièce, puis le vendeur relit l'annonce.
 * Tout est simulé : aucun appel, transfert, photo ni accord réel.
 */
const DOSSIER = {
  code: "REL-0248",
  piece: "Plaquettes de frein avant",
  court: "Plaquettes avant",
  etat: "Neuves · 1 jeu",
  prix: "18 500 F CFA",
  relais: "Pikine · Dakar",
};
const MOTIFS = ["Titre", "Prix", "Photos"];
const CLE_MOTIF = "pf-vente-assistee-motif";

const lireMotif = () => {
  try {
    return sessionStorage.getItem(CLE_MOTIF) || "";
  } catch {
    return "";
  }
};
const ecrireMotif = (m) => {
  try {
    sessionStorage.setItem(CLE_MOTIF, m);
  } catch {
    // stockage indisponible : le motif reste affiché sur l'écran en cours
  }
};
const aller = (etape) => {
  navigate(`/vente-assistee/${etape}`);
  window.scrollTo({ top: 0 });
};

function Etapes({ items }) {
  return (
    <ol className="pf-va__etapes">
      {items.map(([titre, texte], i) => (
        <li key={titre} className="pf-va__etape">
          <span className="pf-va__repere" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
          <span className="pf-va__etape-texte">
            <strong>{titre}</strong>
            <span>{texte}</span>
          </span>
        </li>
      ))}
    </ol>
  );
}

function Pastille({ children }) {
  return <span className="pf-va__pastille">{children}</span>;
}

function Encart({ titre, children, marque }) {
  return (
    <div className={`pf-va__carte${marque ? " pf-va__carte--douce" : ""}`}>
      {titre && <p className={marque ? "pf-va__encart-titre pf-va__encart-titre--marque" : "pf-va__encart-titre"}>{titre}</p>}
      {children}
    </div>
  );
}

/**
 * Onde au clic (maquette « États de l’onde au clic ») : un cercle part du centre du bouton
 * et s’étend jusqu’à le couvrir. Blanc sur les boutons pleins, violet sur les boutons à contour.
 */
function lancerOnde(e) {
  if (e.type === "keydown" && e.key !== "Enter" && e.key !== " ") return;
  const bouton = e.target.closest?.(".pf-btn");
  if (!bouton || bouton.disabled || !e.currentTarget.contains(bouton)) return;
  const { width, height } = bouton.getBoundingClientRect();
  const onde = document.createElement("span");
  onde.className = "pf-onde";
  onde.setAttribute("aria-hidden", "true");
  const diametre = Math.hypot(width, height) + 12;
  onde.style.width = onde.style.height = `${diametre}px`;
  bouton.querySelector(".pf-onde")?.remove();
  bouton.appendChild(onde);
  onde.addEventListener("animationend", () => onde.remove(), { once: true });
}

function Ecran({ role, espace = "Vente assistée", surtitre, titre, intro, children, pied, large }) {
  return (
    <main className={`pf-va${large ? " pf-va--large" : ""}`} onPointerDown={lancerOnde} onKeyDown={lancerOnde}>
      <div className="pf-va__barre">
        {large && <img src={logo} alt="Pièces Faciles" className="pf-va__logo" />}
        <p className={large ? "pf-va__fil" : "pf-va__espace"}>{large ? "Pièces Faciles / Vente assistée" : espace}</p>
        {large ? <Pastille>{role}</Pastille> : <p className="pf-va__role">{role}</p>}
      </div>
      <div className="pf-va__contenu">
        <div className="pf-va__entete">
          <p className="pf-va__surtitre">{surtitre}</p>
          <h1 className="pf-va__titre">{titre}</h1>
          {intro && <p className="pf-va__intro">{intro}</p>}
        </div>
        {children}
      </div>
      <div className="pf-va__pied">{pied}</div>
    </main>
  );
}

export default function VenteAssistee({ etape = "appel" }) {
  const [motif, setMotif] = useState(lireMotif);
  const [contact, setContact] = useState(false);

  if (etape === "depot")
    return (
      <>
        <Ecran
          role="VENDEUR"
          surtitre="02 / 04  ·  DÉPÔT"
          titre="Apportez votre pièce"
          intro="Votre dossier a été préparé par l’agent. Présentez ce code à l’équipe du point relais."
          pied={
            <>
              <Button className="pf-va__action" onClick={() => aller("photos")}>Simuler l’arrivée au relais</Button>
              <Button variant="secondary" className="pf-va__action pf-va__action--second" aria-haspopup="dialog" onClick={() => setContact(true)}>
                Contacter l’agent
              </Button>
              <p className="pf-va__precision">Si vous devez modifier le point relais ou le créneau.</p>
            </>
          }
        >
          <div className="pf-va__carte pf-va__carte--douce pf-va__code">
            <p className="pf-va__etiquette">CODE DU DOSSIER</p>
            <p className="pf-va__code-valeur">{DOSSIER.code}</p>
            <p className="pf-va__texte-fort">{`${DOSSIER.piece} · ${DOSSIER.prix}`}</p>
          </div>
          <div className="pf-va__carte">
            <div className="pf-va__champ">
              <span>Point relais</span>
              <strong>{DOSSIER.relais}</strong>
            </div>
            <p className="pf-va__texte">Utilisez l’adresse et le créneau communiqués par l’agent pendant l’appel.</p>
            <hr className="pf-va__separateur" />
            <Pastille>En attente des photos</Pastille>
            <p className="pf-va__texte">Apportez seulement la pièce et le code. L’équipe prendra les photos sur place.</p>
          </div>
          <Encart titre="Annonce non publiée">
            <p className="pf-va__note">Les photos complètent le dossier, sans valider la compatibilité.</p>
          </Encart>
        </Ecran>
        <Fenetre ouvert={contact} avecFermer={false} titre="Contacter l’agent" onFermer={() => setContact(false)}>
          <p className="pf-body">
            {`L’agent peut modifier le point relais ou le créneau de dépôt du dossier ${DOSSIER.code}.`}
          </p>
          <p className="pf-caption pf-muted">Maquette de démonstration · aucun appel réel.</p>
          <Button className="pf-pleine-largeur" onClick={() => setContact(false)}>J’ai compris</Button>
        </Fenetre>
      </>
    );

  if (etape === "agent")
    return (
      <Ecran
        large
        role="AGENT TÉLÉPHONE"
        surtitre="01 / 04  ·  SAISIE PENDANT L’APPEL"
        titre="Créer le dossier vendeur"
        intro="Posez les questions, notez les réponses, puis relisez le résumé au vendeur."
        pied={
          <div className="pf-va__pied-agent">
            <div>
              <p className="pf-va__texte-fort">Relisez le dossier au vendeur avant de l’enregistrer.</p>
              <p className="pf-va__precision pf-va__precision--gauche">Données fictives · aucun transfert réel dans cette maquette.</p>
            </div>
            <Button className="pf-va__action pf-va__action--auto" onClick={() => aller("depot")}>
              Enregistrer et transmettre au relais
            </Button>
          </div>
        }
      >
        <div className="pf-va__colonnes">
          <section className="pf-va__carte" aria-labelledby="pf-va-guide">
            <h2 className="pf-va__sous-titre" id="pf-va-guide">Guide d’appel</h2>
            <Etapes
              items={[
                ["« Quelle pièce voulez-vous vendre ? »", "Demandez le nom, l’état et la quantité."],
                ["« Quel prix demandez-vous ? »", "Laissez le vendeur dicter son prix."],
                ["« Voyez-vous une référence ? »", "Si le vendeur ne sait pas, ne devinez pas."],
                ["« Quel point relais vous convient ? »", "Confirmez l’adresse et le créneau avec le vendeur."],
              ]}
            />
            <div className="pf-va__carte pf-va__carte--douce pf-va__carte--compacte">
              <p className="pf-va__encart-titre pf-va__encart-titre--marque">Notes sur la pièce uniquement</p>
              <p className="pf-va__note">Ne notez ni numéro de téléphone ni données de carte grise dans les notes du dossier.</p>
            </div>
          </section>
          <section className="pf-va__carte" aria-labelledby="pf-va-dossier">
            <div className="pf-va__ligne">
              <h2 className="pf-va__sous-titre" id="pf-va-dossier">Informations dictées</h2>
              <Pastille>{DOSSIER.code}</Pastille>
            </div>
            <dl className="pf-va__grille">
              {[
                ["Pièce", DOSSIER.piece],
                ["État / quantité", DOSSIER.etat],
                ["Prix annoncé", DOSSIER.prix],
                ["Référence OE", "Non communiquée"],
                ["Point relais", DOSSIER.relais],
                ["Photos", "À prendre au relais"],
              ].map(([k, v]) => (
                <div key={k} className="pf-va__champ pf-va__champ--case">
                  <dt>{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
            <div className="pf-va__carte pf-va__carte--douce pf-va__carte--compacte">
              <p className="pf-va__encart-titre pf-va__encart-titre--marque">Compatibilité non vérifiée</p>
              <p className="pf-va__note">Ne renseignez aucun véhicule compatible sans motorisation exacte et preuve validée.</p>
            </div>
            <hr className="pf-va__separateur" />
            <p className="pf-va__texte-fort">À dire avant de raccrocher</p>
            <p className="pf-va__texte">{`« Notez ${DOSSIER.code}. Apportez votre pièce au point relais : l’équipe y prendra les photos. »`}</p>
          </section>
        </div>
      </Ecran>
    );

  if (etape === "photos")
    return (
      <Ecran
        espace="Point relais"
        role="ÉQUIPE"
        surtitre="03 / 04  ·  PHOTOS"
        titre="Photographier la pièce"
        intro="Retrouvez le dossier avec le code du vendeur, puis vérifiez que la pièce correspond à sa description."
        pied={
          <>
            <Button className="pf-va__action" onClick={() => aller("controle-photos")}>Simuler la prise des photos</Button>
            <p className="pf-va__precision">Action réservée à l’équipe du point relais.</p>
          </>
        }
      >
        <div className="pf-va__carte">
          <div className="pf-va__ligne">
            <p className="pf-va__sous-titre">{DOSSIER.code}</p>
            <Pastille>0 / 2 photos</Pastille>
          </div>
          <p className="pf-va__texte-fort pf-va__texte-fort--grand">{DOSSIER.piece}</p>
          <p className="pf-va__texte">{`${DOSSIER.etat} · ${DOSSIER.prix}`}</p>
        </div>
        <section className="pf-va__carte" aria-labelledby="pf-va-vues">
          <h2 className="pf-va__sous-titre pf-va__sous-titre--petit" id="pf-va-vues">Vues à prendre</h2>
          <Etapes
            items={[
              ["Vue d’ensemble", "Cadrez le jeu entier sur un fond uni."],
              ["Vue de détail", "Photographiez l’état et le marquage s’il est lisible. Sinon, indiquez qu’il ne l’est pas."],
            ]}
          />
        </section>
        <Encart marque titre="Photographiez seulement la pièce">
          <p className="pf-va__note">Ne cadrez ni personne, ni carte grise, ni autre document.</p>
        </Encart>
      </Ecran>
    );

  if (etape === "controle-photos")
    return (
      <Ecran
        espace="Point relais"
        role="ÉQUIPE"
        surtitre="03 / 04  ·  CONTRÔLE DES PHOTOS"
        titre="Relire les photos"
        intro={`Vérifiez que les deux vues du dossier ${DOSSIER.code} sont nettes avant de les confirmer.`}
        pied={
          <>
            <Button className="pf-va__action" onClick={() => aller("relecture")}>Confirmer les photos</Button>
            <p className="pf-va__precision">La confirmation clôt uniquement l’étape photo.</p>
          </>
        }
      >
        <div className="pf-va__carte">
          <div className="pf-va__ligne">
            <p className="pf-va__texte-fort pf-va__texte-fort--grand">{DOSSIER.court}</p>
            <Pastille>2 / 2 photos</Pastille>
          </div>
          <img className="pf-va__photo" src={photoPlaquettes} alt="Plaquettes de frein avant, vue d’ensemble" />
          <p className="pf-va__precision pf-va__precision--gauche">Vue d’ensemble · aperçu de démonstration</p>
          <hr className="pf-va__separateur" />
          <p className="pf-va__texte-fort">Vue de détail ajoutée · référence illisible</p>
        </div>
        <Encart marque titre="Dossier prêt pour relecture">
          <p className="pf-va__texte">La pièce n’est pas encore publiée. Les photos ne valident ni la référence ni la compatibilité.</p>
        </Encart>
      </Ecran>
    );

  if (etape === "relecture")
    return (
      <Ecran
        role="VENDEUR"
        surtitre="04 / 04  ·  RELECTURE"
        titre="Relisez votre annonce"
        intro="Les photos prises au point relais sont prêtes. Vérifiez le titre, le prix et les photos avant de donner votre accord."
        pied={
          <>
            <Button className="pf-va__action" onClick={() => aller("accord")}>Donner mon accord</Button>
            <Button variant="secondary" className="pf-va__action pf-va__action--second" onClick={() => aller("correction")}>
              Demander une correction
            </Button>
          </>
        }
      >
        <div className="pf-va__carte">
          <div className="pf-va__ligne">
            <p className="pf-va__code-petit">{DOSSIER.code}</p>
            <Pastille>Non publiée</Pastille>
          </div>
          <p className="pf-va__sous-titre">{DOSSIER.piece}</p>
          <p className="pf-va__prix">{DOSSIER.prix}</p>
          <p className="pf-va__texte">{DOSSIER.etat}</p>
          <div className="pf-va__photos">
            <figure>
              <img src={photoPlaquettes} alt="Vue d’ensemble des plaquettes" />
              <figcaption>Vue d’ensemble</figcaption>
            </figure>
            <figure>
              <span className="pf-va__recadrage">
                <img src={photoPlaquettes} alt="Détail des plaquettes" />
              </span>
              <figcaption>Détail</figcaption>
            </figure>
          </div>
          <p className="pf-va__precision pf-va__precision--gauche">Le détail est un recadrage de l’image de démonstration.</p>
        </div>
        <Encart marque titre="Compatibilité non vérifiée">
          <p className="pf-va__texte">Votre accord porte seulement sur le contenu de l’annonce. Il ne la publie pas.</p>
        </Encart>
      </Ecran>
    );

  if (etape === "correction")
    return (
      <Ecran
        role="VENDEUR"
        surtitre="04 / 04  ·  CORRECTION"
        titre="Que faut-il corriger ?"
        intro={`Choisissez ce que l’agent doit revoir dans le dossier ${DOSSIER.code}. Vous pourrez préciser la demande par téléphone.`}
        pied={
          <>
            <Button
              className="pf-va__action"
              disabled={!motif}
              onClick={() => {
                ecrireMotif(motif);
                aller("correction-envoyee");
              }}
            >
              Envoyer la demande
            </Button>
            <Button variant="secondary" className="pf-va__action pf-va__action--second" onClick={() => aller("relecture")}>
              Retour à l’annonce
            </Button>
          </>
        }
      >
        <fieldset className="pf-va__carte pf-va__motifs">
          <legend className="pf-va__texte-fort pf-va__texte-fort--grand">Élément à revoir</legend>
          <div className="pf-va__choix">
            {MOTIFS.map((m) => (
              <Button
                key={m}
                variant="marque"
                aria-pressed={motif === m}
                className={motif === m ? "pf-btn--choisi-marque" : ""}
                onClick={() => setMotif(m)}
              >
                {m}
              </Button>
            ))}
          </div>
        </fieldset>
        <div className="pf-va__carte pf-va__carte--douce" aria-live="polite">
          <p className="pf-va__encart-titre pf-va__encart-titre--marque pf-va__encart-titre--petit">Motif sélectionné</p>
          <p className="pf-va__valeur">{motif || "Aucun motif choisi"}</p>
          <p className="pf-va__texte">L’annonce reste non publiée pendant la correction.</p>
        </div>
      </Ecran>
    );

  if (etape === "accord")
    return (
      <Ecran
        role="VENDEUR"
        surtitre={`${DOSSIER.code}  ·  RELECTURE TERMINÉE`}
        titre="Accord enregistré"
        intro="Vous avez donné votre accord sur le titre, le prix et les photos de l’annonce."
        pied={
          <>
            <Button variant="secondary" className="pf-va__action pf-va__action--second" onClick={() => aller("appel")}>
              Rejouer la démonstration
            </Button>
            <p className="pf-va__precision">Aucun accord réel n’a été transmis.</p>
          </>
        }
      >
        <div className="pf-va__carte pf-va__carte--douce">
          <Pastille>Non publiée</Pastille>
          <p className="pf-va__texte-fort pf-va__texte-fort--grand">La publication est une étape distincte.</p>
          <p className="pf-va__texte">La compatibilité de la pièce n’est pas vérifiée.</p>
        </div>
      </Ecran>
    );

  if (etape === "correction-envoyee")
    return (
      <Ecran
        role="VENDEUR"
        surtitre={`${DOSSIER.code}  ·  CORRECTION DEMANDÉE`}
        titre="Demande enregistrée"
        intro="Le dossier reste non publié. L’agent pourra revoir le motif avec vous avant de vous soumettre l’annonce à nouveau."
        pied={
          <>
            <Button variant="secondary" className="pf-va__action pf-va__action--second" onClick={() => aller("appel")}>
              Rejouer la démonstration
            </Button>
            <p className="pf-va__precision">Aucune demande réelle n’a été envoyée.</p>
          </>
        }
      >
        <div className="pf-va__carte pf-va__carte--douce">
          <p className="pf-va__encart-titre pf-va__encart-titre--marque pf-va__encart-titre--petit">Élément à corriger</p>
          <p className="pf-va__valeur">{motif || "À préciser avec l’agent"}</p>
          <Pastille>Non publiée</Pastille>
        </div>
      </Ecran>
    );

  // 01 · Appeler un agent
  return (
    <Ecran
      role="VENDEUR"
      surtitre="01 / 04  ·  APPEL"
      titre="Vendre par téléphone"
      intro="Un agent humain vous pose les questions. Décrivez votre pièce à l’oral : l’agent remplit le dossier pour vous."
      pied={
        <>
          <Button className="pf-va__action" onClick={() => aller("agent")}>Appeler un agent</Button>
          <p className="pf-va__precision">Maquette de démonstration · aucun appel réel</p>
        </>
      }
    >
      <div className="pf-va__carte">
        <Etapes
          items={[
            ["Appelez un agent", "Dites quelle pièce vous vendez, son état et votre prix."],
            ["Recevez votre code", "L’agent vous indique le point relais et vous donne un code de dossier à noter."],
            ["Apportez la pièce", "L’équipe du point relais prend les photos. Vous n’avez rien à photographier."],
          ]}
        />
      </div>
      <Encart marque titre="Si vous l’avez sous la main">
        <p className="pf-va__texte">Gardez la référence inscrite sur la pièce à portée de main. Vous pouvez appeler sans la connaître.</p>
      </Encart>
    </Ecran>
  );
}

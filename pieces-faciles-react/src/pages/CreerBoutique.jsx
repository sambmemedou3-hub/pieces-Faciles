import { useState } from "react";
import Button from "../components/Button.jsx";
import LocalisationBoutique from "../components/LocalisationBoutique.jsx";
import { navigate } from "../router.js";
import { LogosMobileMoney } from "../components/LogoPortefeuille.jsx";
import { majSession } from "../session.js";

const EXEMPLE_NOM = "Auto Pièces Dakar";
const EXEMPLE_TEL = "+221 77 300 17 12";

/** Numéro sénégalais : 9 chiffres (indicatif +221 facultatif). Renvoie le message d'erreur ou "". */
export function erreurTelephone(valeur) {
  const chiffres = valeur.replace(/\D/g, "").replace(/^221(?=\d{9}$)/, "");
  if (!chiffres) return "Saisissez le numéro de téléphone de votre boutique.";
  if (chiffres.length < 9) return "Numéro trop court : saisissez les 9 chiffres, par exemple 77 300 17 12.";
  if (chiffres.length > 9) return "Numéro trop long : saisissez les 9 chiffres, par exemple 77 300 17 12.";
  return "";
}

/** Format d'affichage : +221 77 300 17 12 */
export function formaterTelephone(valeur) {
  const c = valeur.replace(/\D/g, "").replace(/^221(?=\d{9}$)/, "");
  return `+221 ${c.slice(0, 2)} ${c.slice(2, 5)} ${c.slice(5, 7)} ${c.slice(7, 9)}`;
}

export default function CreerBoutique() {
  const [nom, setNom] = useState("");
  const [telephone, setTelephone] = useState("");
  const [erreurTel, setErreurTel] = useState("");
  const [localisation, setLocalisation] = useState({ adresse: "", partage: false });

  const enregistrer = (e) => {
    e.preventDefault();
    // Le téléphone public est obligatoire : les acheteurs doivent pouvoir appeler la boutique.
    const erreur = erreurTelephone(telephone);
    setErreurTel(erreur);
    if (erreur) {
      document.getElementById("pf-tel-boutique")?.focus();
      return;
    }
    // Nom vide : on reprend la boutique de démonstration indiquée en exemple.
    // L’adresse reste facultative et n’est partagée que si le vendeur l’a choisi.
    const adresse = localisation.adresse.trim();
    majSession({
      boutique: {
        nom: nom.trim() || EXEMPLE_NOM,
        telephone: formaterTelephone(telephone),
        adresse,
        partage: Boolean(adresse) && localisation.partage,
      },
    });
    navigate("/boutique-enregistree");
  };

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
          <div className="pf-champs-duo">
            <label className="pf-champ-boutique">
              <span>Nom de la boutique *</span>
              <input
                type="text"
                placeholder={EXEMPLE_NOM}
                value={nom}
                onChange={(e) => setNom(e.target.value)}
              />
            </label>
            <div className="pf-champ-boutique">
              <label htmlFor="pf-tel-boutique">Téléphone de la boutique *</label>
              <input
                id="pf-tel-boutique"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                placeholder={EXEMPLE_TEL}
                value={telephone}
                aria-invalid={erreurTel ? "true" : undefined}
                aria-describedby="pf-tel-aide pf-tel-erreur"
                onChange={(e) => {
                  setTelephone(e.target.value);
                  if (erreurTel) setErreurTel(erreurTelephone(e.target.value));
                }}
              />
              <p id="pf-tel-aide" className="pf-caption pf-muted">
                Ce numéro sera visible sur votre boutique pour que les acheteurs puissent vous appeler.
              </p>
              {erreurTel && (
                <p id="pf-tel-erreur" className="pf-champ-erreur" role="alert">
                  {erreurTel}
                </p>
              )}
            </div>
          </div>
          <LocalisationBoutique
            adresse={localisation.adresse}
            partage={localisation.partage}
            onChange={setLocalisation}
          />
          <div className="pf-carte-vendeur__groupe">
            <h3 className="pf-carte-piece__nom">Paiements acceptés en boutique</h3>
            <p className="pf-body pf-muted pf-paiements-acceptes">
              Espèces et Mobile Money <LogosMobileMoney taille={24} ecart={8} />
            </p>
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
            Enregistrez le nom de votre boutique. Vous pourrez ensuite ajouter votre première pièce
            au catalogue. Le partage de votre adresse reste facultatif.
          </p>
          <p className="pf-caption pf-muted">
            Les informations affichées sont des exemples de démonstration.
          </p>
        </aside>
      </div>
    </main>
  );
}

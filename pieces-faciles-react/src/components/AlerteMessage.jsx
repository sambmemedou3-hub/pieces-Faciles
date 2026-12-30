import { useId, useState } from "react";
import Button from "./Button.jsx";

/**
 * Recevoir une alerte par SMS (message simple) ou sur WhatsApp, avec son numéro.
 *
 * Le SMS fonctionne sur tous les téléphones, même sans connexion internet ;
 * WhatsApp reste proposé pour ceux qui le préfèrent.
 * Démonstration : aucun message n'est envoyé et le numéro n'est pas conservé
 * (seul le canal choisi est remonté à onEnregistre).
 *
 * Props :
 *  - objet : ce que l'on annonce, ex. « si cette pièce revient en stock »
 *  - canalInitial : "sms" | "whatsapp"
 *  - onEnregistre(canal) : appelé après confirmation
 */
const CANAUX = {
  sms: { nom: "SMS", action: "M’alerter par SMS", aide: "Message simple : fonctionne sur tous les téléphones, même sans internet." },
  whatsapp: { nom: "WhatsApp", action: "M’alerter sur WhatsApp", aide: "Message sur WhatsApp : nécessite l’application et une connexion internet." },
};

/** Numéro avec indicatif : « + » facultatif, 8 à 15 chiffres (espaces, points et tirets acceptés). */
const chiffres = (v) => v.replace(/\D/g, "");
const numeroValide = (v) => /^\+?[\d\s.-]+$/.test(v.trim()) && chiffres(v).length >= 8 && chiffres(v).length <= 15;
/** Affichage masqué : seuls les 4 derniers chiffres restent visibles. */
const masquer = (v) => {
  const c = chiffres(v);
  return `${v.trim().startsWith("+") ? "+" : ""}${"•".repeat(Math.max(0, c.length - 4))}${c.slice(-4)}`;
};

export default function AlerteMessage({ objet, canalInitial = "sms", onEnregistre }) {
  const id = useId();
  const [canal, setCanal] = useState(canalInitial);
  const [numero, setNumero] = useState("");
  const [accord, setAccord] = useState(false);
  const [erreur, setErreur] = useState("");
  const [confirme, setConfirme] = useState(null); // { canal, numero masqué }

  const valider = (e) => {
    e.preventDefault();
    if (!numeroValide(numero)) return setErreur("Saisissez l’indicatif du pays puis votre numéro (8 à 15 chiffres).");
    if (!accord) return setErreur(`Cochez la case pour accepter de recevoir cette alerte par ${CANAUX[canal].nom}.`);
    setErreur("");
    setConfirme({ canal, numero: masquer(numero) });
    setNumero(""); // le numéro n'est pas conservé
    setAccord(false);
    onEnregistre?.(canal);
  };

  if (confirme) {
    return (
      <div className="pf-alerte-message pf-alerte-message--ok" role="status">
        <p className="pf-alerte-message__titre">Alerte enregistrée</p>
        <p className="pf-body">
          {`Vous recevrez ${confirme.canal === "sms" ? "un SMS" : "un message WhatsApp"} au ${confirme.numero} ${objet}.`}
        </p>
        <p className="pf-caption pf-muted">Démonstration : aucun message n’est envoyé et le numéro n’est pas conservé.</p>
        <Button variant="secondary" onClick={() => setConfirme(null)}>
          Modifier l’alerte
        </Button>
      </div>
    );
  }

  return (
    <form className="pf-alerte-message" onSubmit={valider} noValidate>
      <fieldset className="pf-alerte-message__canaux">
        <legend className="pf-alerte-message__legende">Recevoir l’alerte par</legend>
        <div className="pf-alerte-message__choix">
          {Object.entries(CANAUX).map(([cle, c]) => (
            <Button
              key={cle}
              type="button"
              variant={canal === cle ? "primary" : "secondary"}
              aria-pressed={canal === cle}
              onClick={() => {
                setCanal(cle);
                setErreur("");
              }}
            >
              {c.nom}
            </Button>
          ))}
        </div>
        <p className="pf-caption pf-muted">{CANAUX[canal].aide}</p>
      </fieldset>

      <label className="pf-champ-boutique">
        <span>Numéro de téléphone</span>
        <input
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          placeholder="Indicatif + numéro"
          value={numero}
          aria-invalid={!!erreur && !numeroValide(numero)}
          aria-describedby={`${id}-aide${erreur ? ` ${id}-erreur` : ""}`}
          onChange={(e) => {
            setNumero(e.target.value);
            setErreur("");
          }}
        />
        <span id={`${id}-aide`} className="pf-caption pf-muted">
          Saisissez l’indicatif du pays, puis votre numéro.
        </span>
      </label>

      <label className="pf-case">
        <input type="checkbox" checked={accord} onChange={(e) => setAccord(e.target.checked)} />
        <span>{`Recevoir cette alerte par ${CANAUX[canal].nom}`}</span>
      </label>

      {erreur && (
        <p id={`${id}-erreur`} className="pf-champ-erreur" role="alert">
          {erreur}
        </p>
      )}

      <Button type="submit" className="pf-pleine-largeur">
        {CANAUX[canal].action}
      </Button>
    </form>
  );
}

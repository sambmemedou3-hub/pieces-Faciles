import { useMemo, useState } from "react";
import Button from "../components/Button.jsx";
import { effacerJournal, indicateurs } from "../dimbali/journal.js";
import { lancerTests, TESTS } from "../dimbali/tests.js";
import { FAQ, GLOSSAIRE, TABLE_COMPAT } from "../dimbali/sources.js";

const RAISONS = {
  "sans-reponse": "Pas de réponse dans les sources",
  "a-confirmer": "Compatibilité à confirmer",
  "avis-negatif": "Après un avis « Non »",
  demande: "Demande de l’utilisateur",
};
const val = (v, suffixe = "") => (v === null || v === undefined ? "—" : `${v}${suffixe}`);

/** Console › Dimbali · qualité : ce qui compte pour l'assistant. */
export default function AdminDimbali() {
  const [version, setVersion] = useState(0); // relance du calcul après effacement ou nouveaux tests
  const m = useMemo(() => indicateurs(), [version]);
  const tests = useMemo(() => lancerTests(), [version]);
  const lignesVerifiees = TABLE_COMPAT.filter((l) => l.statut === "verifiee" && !l.fictif).length;

  return (
    <div className="pf-admin__contenu">
      <h1 className="pf-h2">Dimbali · qualité</h1>
      <p className="pf-body pf-muted">
        Dimbali répond uniquement à partir de la table référence ↔ véhicule, du glossaire et de la FAQ. Les chiffres
        ci-dessous viennent des conversations de ce navigateur (démonstration).
      </p>

      <div className="pf-admin__indicateurs">
        {[
          ["Résolues sans humain", val(m.resoluesSansHumain, " %"), `${m.questions} question${m.questions > 1 ? "s" : ""}`],
          ["Transferts vers un humain", val(m.tauxTransfert, " %"), `${m.transferts} transfert${m.transferts > 1 ? "s" : ""}`],
          ["Erreurs de compatibilité signalées", String(m.erreursCompat), "Objectif : zéro"],
          ["Temps de réponse moyen", val(m.tempsTexte, " ms"), `Texte · voix : ${val(m.tempsVoix, " ms")}`],
        ].map(([titre, valeur, note]) => (
          <div key={titre} className="pf-admin__indicateur">
            <p className="pf-body">{titre}</p>
            <p className="pf-h2 pf-admin__valeur">{valeur}</p>
            <p className="pf-caption pf-muted">{note}</p>
          </div>
        ))}
      </div>

      <section className="pf-admin__carte pf-admin__carte--large" aria-labelledby="pf-dimbali-tests">
        <h2 id="pf-dimbali-tests" className="pf-admin__titre-carte">Tests de non-régression</h2>
        <p className={`pf-body ${tests.faussesCompat || tests.echecs.length ? "pf-admin__alerte" : "pf-admin__ok"}`} role="status">
          {tests.reussis}/{tests.total} réussis · {tests.faussesCompat} compatibilité affirmée à tort
        </p>
        <p className="pf-caption pf-muted">
          {TESTS.filter((t) => t.langue === "Wolof").length} questions en wolof,{" "}
          {TESTS.filter((t) => t.langue !== "Wolof").length} en français, écrites comme les utilisateurs les tapent. À relancer
          à chaque modification : ici ou avec <code>npm run test:dimbali</code>.
        </p>
        {tests.echecs.map((e) => (
          <p key={e.q} className="pf-caption pf-admin__alerte">
            « {e.q} » → {e.problemes.join(" ; ")}
          </p>
        ))}
        <Button variant="secondary" onClick={() => setVersion((v) => v + 1)}>Relancer les tests</Button>
      </section>

      <div className="pf-admin__cartes-3">
        <section className="pf-admin__carte" aria-labelledby="pf-dimbali-sources">
          <h2 id="pf-dimbali-sources" className="pf-admin__titre-carte">Sources</h2>
          <p className="pf-body">Table référence ↔ véhicule : {TABLE_COMPAT.filter((l) => !l.fictif).length} lignes</p>
          <p className="pf-caption pf-muted">
            {lignesVerifiees} vérifiée{lignesVerifiees > 1 ? "s" : ""} par un mécanicien · les autres sont des déclarations
            vendeur, toujours présentées « à confirmer ».
          </p>
          <p className="pf-body">Glossaire : {GLOSSAIRE.length} termes · FAQ : {FAQ.length} entrées</p>
        </section>

        <section className="pf-admin__carte" aria-labelledby="pf-dimbali-transferts">
          <h2 id="pf-dimbali-transferts" className="pf-admin__titre-carte">Transferts : raisons</h2>
          {Object.keys(m.raisons).length ? (
            Object.entries(m.raisons).map(([r, n]) => (
              <p key={r} className="pf-body">
                {RAISONS[r] || r} : {n}
              </p>
            ))
          ) : (
            <p className="pf-body pf-muted">Aucun transfert pour le moment.</p>
          )}
        </section>

        <section className="pf-admin__carte" aria-labelledby="pf-dimbali-avis">
          <h2 id="pf-dimbali-avis" className="pf-admin__titre-carte">« Cette réponse m’a aidé ? »</h2>
          <p className="pf-body">Oui : {m.avisOui}</p>
          <p className="pf-body">Non : {m.avisNon}</p>
          <p className="pf-caption pf-muted">dont {m.erreursCompat} compatibilité fausse signalée</p>
        </section>
      </div>

      <section className="pf-admin__carte pf-admin__carte--large" aria-labelledby="pf-dimbali-semaines">
        <h2 id="pf-dimbali-semaines" className="pf-admin__titre-carte">Questions sans réponse, par semaine</h2>
        <p className="pf-caption pf-muted">
          Les plus fréquentes deviennent de nouvelles entrées du glossaire ou de la FAQ. Le texte n’est gardé qu’avec le
          consentement de l’utilisateur, numéros et carte grise masqués ({m.textesGardes} texte
          {m.textesGardes > 1 ? "s" : ""} gardé{m.textesGardes > 1 ? "s" : ""}, 90 jours maximum).
        </p>
        {m.parSemaine.length ? (
          m.parSemaine.map((s) => (
            <div key={s.semaine} className="pf-admin__semaine">
              <p className="pf-label">
                {s.semaine} · {s.total} sans réponse
              </p>
              {s.questions.length ? (
                <ul>
                  {s.questions.map(([q, n]) => (
                    <li key={q} className="pf-body">
                      « {q} » × {n}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="pf-caption pf-muted">Textes non gardés (pas de consentement).</p>
              )}
            </div>
          ))
        ) : (
          <p className="pf-body pf-muted">Aucune question sans réponse pour le moment.</p>
        )}
      </section>

      <section className="pf-admin__carte pf-admin__carte--large" aria-labelledby="pf-dimbali-glossaire">
        <h2 id="pf-dimbali-glossaire" className="pf-admin__titre-carte">Glossaire wolof · termes employés par Dimbali</h2>
        <p className="pf-caption pf-muted">
          À faire relire par un locuteur natif, idéalement un mécanicien. Tant qu’un terme n’est pas validé, il reste marqué
          « à valider ».
        </p>
        <table className="pf-admin__table-glossaire">
          <thead>
            <tr>
              <th scope="col">Français</th>
              <th scope="col">Wolof</th>
              <th scope="col">Statut</th>
            </tr>
          </thead>
          <tbody>
            {GLOSSAIRE.map((g) => (
              <tr key={g.id}>
                <td>{g.fr.terme}</td>
                <td lang="wo">{g.wo.terme}</td>
                <td>{g.statutWolof === "valide" ? "Validé" : "À valider"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="pf-admin__carte pf-admin__carte--large" aria-labelledby="pf-dimbali-vie-privee">
        <h2 id="pf-dimbali-vie-privee" className="pf-admin__titre-carte">Données et limites</h2>
        <p className="pf-body">
          Téléphones, VIN, immatriculations et numéros de carte grise sont masqués avant tout enregistrement. Sans
          consentement, seuls des compteurs anonymes sont tenus.
        </p>
        <p className="pf-caption pf-muted">
          Non testé dans cette démonstration : reconnaissance vocale réelle (voix variées, bruit de garage). Le micro de
          Dimbali est simulé.
        </p>
        <Button
          variant="secondary"
          onClick={() => {
            effacerJournal();
            setVersion((v) => v + 1);
          }}
        >
          Effacer le journal de ce navigateur
        </Button>
      </section>
    </div>
  );
}

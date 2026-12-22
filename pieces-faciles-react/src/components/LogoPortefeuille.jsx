import logoWave from "../assets/logo-wave.png";
import logoOrangeMoney from "../assets/logo-orange-money.png";

const LOGOS = { Wave: logoWave, "Orange Money": logoOrangeMoney };

/** Logo d'un portefeuille Mobile Money (Wave ou Orange Money), décoratif. */
export function LogoPortefeuille({ moyen, taille = 24 }) {
  const src = LOGOS[moyen];
  if (!src) return null;
  return (
    <img
      className="pf-logo-portefeuille"
      src={src}
      alt=""
      width={taille}
      height={taille}
      style={{ borderRadius: taille >= 24 ? 6 : 5 }}
    />
  );
}

/** Les deux logos côte à côte (Wave puis Orange Money). */
export function LogosMobileMoney({ taille = 24, ecart = 8, className = "" }) {
  return (
    <span className={`pf-logos-mobile-money ${className}`} style={{ gap: ecart }} aria-hidden="true">
      <LogoPortefeuille moyen="Wave" taille={taille} />
      <LogoPortefeuille moyen="Orange Money" taille={taille} />
    </span>
  );
}

/** Portefeuille choisi : logo 20 px et nom, comme dans les récapitulatifs de la maquette. */
export function PortefeuilleChoisi({ moyen, className = "" }) {
  return (
    <span className={`pf-portefeuille-choisi ${className}`}>
      <LogoPortefeuille moyen={moyen} taille={20} />
      <span>{moyen}</span>
    </span>
  );
}

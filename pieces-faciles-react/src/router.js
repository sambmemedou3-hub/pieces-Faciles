import { useEffect, useState } from "react";

/** Routage minimal par hash : #/, #/pieces, #/piece/plaquettes, #/vehicule/wrangler… */
const lire = () => window.location.hash.replace(/^#/, "") || "/";

export function useRoute() {
  const [path, setPath] = useState(lire);
  useEffect(() => {
    const onChange = () => {
      setPath(lire());
      window.scrollTo(0, 0);
    };
    window.addEventListener("hashchange", onChange);
    return () => window.removeEventListener("hashchange", onChange);
  }, []);
  return path;
}

export function navigate(path) {
  window.location.hash = path;
}

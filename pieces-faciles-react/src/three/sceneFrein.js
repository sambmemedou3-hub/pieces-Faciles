/**
 * Vue éclatée d'un frein à disque (Three.js), pilotée par le défilement de l'accueil.
 * Modèle illustratif simplifié : disque ventilé et percé, étrier, deux plaquettes
 * (même modèle que la visionneuse de la fiche pièce). Ce n'est pas le scan d'une pièce vendue.
 *
 * Rendu à la demande : une image seulement quand l'avancement change ou que la taille
 * change ; aucune boucle permanente. Pas d'ombres calculées (ombre de contact peinte),
 * densité de pixels plafonnée sur mobile. Tout est libéré par liberer().
 */
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { plaquette, textureGrain, ombreContact } from "./scenePiece.js";

const borne = (v) => Math.min(1, Math.max(0, v));
const adoucir = (t) => t * t * (3 - 2 * t);
const deg = (d) => (d * Math.PI) / 180;

/** Secteur d'anneau (rayons r1 < r2, angles en degrés), dans le plan XY. */
function secteur(r1, r2, a1, a2) {
  const s = new THREE.Shape();
  s.moveTo(r2 * Math.cos(deg(a1)), r2 * Math.sin(deg(a1)));
  s.absarc(0, 0, r2, deg(a1), deg(a2), false);
  s.lineTo(r1 * Math.cos(deg(a2)), r1 * Math.sin(deg(a2)));
  s.absarc(0, 0, r1, deg(a2), deg(a1), true);
  s.closePath();
  return s;
}

/** Stries concentriques de la piste de freinage, générées sans fichier. */
function textureStries() {
  const c = document.createElement("canvas");
  c.width = c.height = 512;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#8a8d94";
  ctx.fillRect(0, 0, 512, 512);
  for (let r = 1; r < 256; r += 1.3) {
    const g = 120 + Math.floor(Math.random() * 70);
    ctx.strokeStyle = `rgba(${g},${g},${g + 4},0.55)`;
    ctx.lineWidth = 1 + Math.random();
    ctx.beginPath();
    ctx.arc(256, 256, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  // Les UV d'une extrusion reprennent les coordonnées de la forme (-14 à 14)
  t.repeat.set(1 / 28, 1 / 28);
  t.offset.set(0.5, 0.5);
  return t;
}

function disque(mat) {
  const g = new THREE.Group();
  const R = 14;
  const piste = new THREE.Shape();
  piste.absarc(0, 0, R, 0, Math.PI * 2, false);
  const centre = new THREE.Path();
  centre.absarc(0, 0, 6.8, 0, Math.PI * 2, true);
  piste.holes.push(centre);
  // Perçages de refroidissement, sur trois rayons
  for (let i = 0; i < 30; i++) {
    const a = (i / 30) * Math.PI * 2;
    const r = [9.2, 10.8, 12.4][i % 3];
    const t = new THREE.Path();
    t.absarc(Math.cos(a) * r, Math.sin(a) * r, 0.34, 0, Math.PI * 2, true);
    piste.holes.push(t);
  }
  const geo = new THREE.ExtrudeGeometry(piste, { depth: 0.9, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.04, bevelSegments: 1, curveSegments: 72 });
  const face1 = new THREE.Mesh(geo, mat.disque);
  face1.position.z = 0.4;
  const face2 = new THREE.Mesh(geo, mat.disque);
  face2.position.z = -1.3;
  g.add(face1, face2);
  // Ailettes de ventilation entre les deux pistes
  const ailette = new THREE.BoxGeometry(6.6, 0.32, 0.82);
  for (let i = 0; i < 40; i++) {
    const a = (i / 40) * Math.PI * 2;
    const m = new THREE.Mesh(ailette, mat.fonte);
    m.position.set(Math.cos(a) * 10.4, Math.sin(a) * 10.4, 0);
    m.rotation.z = a;
    g.add(m);
  }
  // Bol (cloche) et sa face percée de 5 trous de fixation
  const bol = new THREE.Mesh(new THREE.CylinderGeometry(7, 7, 3.2, 72, 1, true), mat.bol);
  bol.rotation.x = Math.PI / 2;
  bol.position.z = 2.9;
  const face = new THREE.Shape();
  face.absarc(0, 0, 7, 0, Math.PI * 2, false);
  const moyeu = new THREE.Path();
  moyeu.absarc(0, 0, 3.2, 0, Math.PI * 2, true);
  face.holes.push(moyeu);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 + Math.PI / 2;
    const t = new THREE.Path();
    t.absarc(Math.cos(a) * 5, Math.sin(a) * 5, 0.75, 0, Math.PI * 2, true);
    face.holes.push(t);
  }
  const plat = new THREE.Mesh(
    new THREE.ExtrudeGeometry(face, { depth: 0.5, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.08, bevelSegments: 2, curveSegments: 48 }),
    mat.bol
  );
  plat.position.z = 4.0;
  g.add(bol, plat);
  // Goujons de roue (pièces du moyeu, à travers la cloche)
  const goujon = new THREE.CylinderGeometry(0.55, 0.55, 3.6, 20);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 + Math.PI / 2;
    const m = new THREE.Mesh(goujon, mat.chrome);
    m.rotation.x = Math.PI / 2;
    m.position.set(Math.cos(a) * 5, Math.sin(a) * 5, 6.1);
    g.add(m);
  }
  return g;
}

function etrier(mat) {
  const g = new THREE.Group();
  const biseau = { bevelEnabled: true, bevelThickness: 0.35, bevelSize: 0.35, bevelSegments: 4, curveSegments: 40 };
  const joue = new THREE.ExtrudeGeometry(secteur(8.6, 16.2, 50, 130), { depth: 1.8, ...biseau });
  const ext = new THREE.Mesh(joue, mat.peinture);
  ext.position.z = 3.5;
  const int = new THREE.Mesh(joue, mat.peinture);
  int.position.z = -5.3;
  const pont = new THREE.Mesh(new THREE.ExtrudeGeometry(secteur(14.7, 16.2, 58, 122), { depth: 10.6, ...biseau }), mat.peinture);
  pont.position.z = -5.3;
  g.add(ext, int, pont);
  // Pistons, côté intérieur
  const piston = new THREE.CylinderGeometry(1.9, 1.9, 0.6, 40);
  for (const x of [-3.6, 3.6]) {
    const m = new THREE.Mesh(piston, mat.chrome);
    m.rotation.x = Math.PI / 2;
    m.position.set(x, 11.6, -3.22);
    g.add(m);
  }
  // Vis de purge sur le dessus
  const purge = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 1.4, 16), mat.chrome);
  purge.position.set(-4.5, 16.4, -4.2);
  g.add(purge);
  return g;
}

/**
 * Monte la vue éclatée dans le canvas.
 * onEtiquettes([{ id, x, y }]) reçoit la position écran (px) de chaque pièce à chaque image.
 * Renvoie { regler(avancement 0→1), liberer() } ; lance une erreur sans WebGL.
 */
export function monterEclate(canvas, { onEtiquettes, onPerte } = {}) {
  const petit = window.matchMedia("(max-width: 640px)").matches;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, petit ? 1.5 : 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = env;
  const lumiere = new THREE.DirectionalLight(0xffffff, 1.8);
  lumiere.position.set(10, 22, 18);
  scene.add(lumiere, new THREE.HemisphereLight(0xffffff, 0x8888aa, 0.3));

  const stries = textureStries();
  const grain = textureGrain(512, 120, 118);
  grain.colorSpace = THREE.SRGBColorSpace;
  grain.repeat.set(0.9, 0.9);
  const mat = {
    disque: new THREE.MeshPhysicalMaterial({ color: 0xd4d7dd, map: stries, metalness: 0.85, roughness: 0.34 }),
    fonte: new THREE.MeshPhysicalMaterial({ color: 0x55585f, metalness: 0.7, roughness: 0.6 }),
    bol: new THREE.MeshPhysicalMaterial({ color: 0x2b2d33, metalness: 0.45, roughness: 0.55 }),
    chrome: new THREE.MeshPhysicalMaterial({ color: 0xc9ced6, metalness: 1, roughness: 0.18 }),
    // Étrier peint dans le violet de la marque
    peinture: new THREE.MeshPhysicalMaterial({ color: 0x3a2f9e, metalness: 0.25, roughness: 0.32, clearcoat: 1, clearcoatRoughness: 0.12 }),
    acier: new THREE.MeshPhysicalMaterial({ color: 0x3b3f46, metalness: 0.85, roughness: 0.42 }),
    shim: new THREE.MeshPhysicalMaterial({ color: 0x9aa0a8, metalness: 0.9, roughness: 0.3 }),
    friction: new THREE.MeshPhysicalMaterial({ color: 0x8c8c90, metalness: 0.05, roughness: 0.95, map: grain, bumpMap: grain, bumpScale: 1.2 }),
  };

  const ensemble = new THREE.Group();
  const leDisque = disque(mat);
  const lEtrier = etrier(mat);
  const padInt = plaquette(mat);
  const padExt = plaquette(mat);
  padExt.rotation.y = Math.PI; // garniture tournée vers le disque
  ensemble.add(leDisque, lEtrier, padInt, padExt);
  scene.add(ensemble);
  const ombre = ombreContact(34, 16);
  ombre.position.y = -14.6;
  scene.add(ombre);

  // Points d'ancrage des étiquettes, attachés à chaque pièce
  const ancre = (parent, x, y, z) => {
    const o = new THREE.Object3D();
    o.position.set(x, y, z);
    parent.add(o);
    return o;
  };
  const ancres = {
    etrier: ancre(lEtrier, 7.5, 13.5, 5.6),
    plaquettes: ancre(padExt, -5, 0.5, 0),
    disque: ancre(leDisque, -8.5, -9, 1.4),
  };

  const camera = new THREE.PerspectiveCamera(30, 1, 0.5, 400);
  let avancement = 0;
  const v = new THREE.Vector3();

  const poser = () => {
    const p = avancement;
    const e1 = adoucir(borne((p - 0.04) / 0.46)); // l'étrier se soulève
    const e2 = adoucir(borne((p - 0.3) / 0.5)); // les plaquettes s'écartent
    lEtrier.position.set(0, 9.5 * e1, 0);
    lEtrier.rotation.x = -0.12 * e1;
    padInt.position.set(0, 11.6 + 3.2 * e2, -2.95 - 6.2 * e2);
    padExt.position.set(0, 11.6 + 3.2 * e2, 2.95 + 6.2 * e2);
    leDisque.rotation.z = 0.6 * p;

    // Caméra : tourne doucement autour de l'ensemble pour montrer l'empilement
    const az = 0.5 + 0.55 * adoucir(p);
    const el = 0.22 + 0.12 * adoucir(p);
    const cible = new THREE.Vector3(0, 2 + 4.5 * e1, 0);
    const vfov = THREE.MathUtils.degToRad(camera.fov);
    const hauteur = 44 + 10 * e1;
    const largeur = 40;
    const d = Math.max(hauteur / (2 * Math.tan(vfov / 2)), largeur / (2 * Math.tan(vfov / 2) * camera.aspect));
    camera.position.set(cible.x + d * Math.sin(az) * Math.cos(el), cible.y + d * Math.sin(el), cible.z + d * Math.cos(az) * Math.cos(el));
    camera.lookAt(cible);
  };

  let image = 0;
  const dessiner = () => {
    image = 0;
    poser();
    renderer.render(scene, camera);
    if (onEtiquettes) {
      const l = canvas.clientWidth;
      const h = canvas.clientHeight;
      onEtiquettes(
        Object.entries(ancres).map(([id, o]) => {
          o.getWorldPosition(v).project(camera);
          return { id, x: ((v.x + 1) / 2) * l, y: ((1 - v.y) / 2) * h };
        })
      );
    }
  };
  const demander = () => {
    if (!image) image = requestAnimationFrame(dessiner);
  };

  const redimensionner = () => {
    const l = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!l || !h) return;
    renderer.setSize(l, h, false);
    camera.aspect = l / h;
    camera.fov = h > l ? 40 : 30;
    camera.updateProjectionMatrix();
    demander();
  };
  const observateur = new ResizeObserver(redimensionner);
  observateur.observe(canvas);
  const perte = (e) => {
    e.preventDefault();
    cancelAnimationFrame(image);
    onPerte?.();
  };
  canvas.addEventListener("webglcontextlost", perte);
  redimensionner();
  demander();

  return {
    regler(p) {
      const n = borne(p);
      if (Math.abs(n - avancement) < 0.001) return;
      avancement = n;
      demander();
    },
    liberer() {
      cancelAnimationFrame(image);
      observateur.disconnect();
      canvas.removeEventListener("webglcontextlost", perte);
      scene.traverse((o) => {
        if (o.geometry) o.geometry.dispose();
      });
      Object.values(mat).forEach((m) => m.dispose());
      [stries, grain].forEach((t) => t.dispose());
      ombre.material.map?.dispose();
      ombre.material.dispose();
      env.dispose();
      pmrem.dispose();
      renderer.dispose();
    },
  };
}

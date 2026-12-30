/**
 * Scène 3D d'une pièce de démonstration (Three.js), chargée seulement à l'ouverture
 * de la visionneuse. Les volumes sont des modèles illustratifs construits d'après les
 * photos du catalogue : ils ne remplacent pas un scan de la pièce réelle.
 *
 * Réglages (méthode AXESEN · configurateur 3D) : reflets d'une pièce lumineuse via
 * PMREMGenerator, tone mapping ACES, sortie sRGB, densité de pixels plafonnée sur
 * mobile, rendu à la demande (aucune boucle quand rien ne bouge), caméra bornée,
 * tout est libéré à la fermeture.
 */
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

const mobile = () => window.matchMedia("(max-width: 640px)").matches;

/** Texture de bruit (grain du matériau de friction, peinture), générée sans fichier. */
export function textureGrain(taille = 256, contraste = 60, base = 128) {
  const c = document.createElement("canvas");
  c.width = c.height = taille;
  const ctx = c.getContext("2d");
  const img = ctx.createImageData(taille, taille);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = base + (Math.random() - 0.5) * contraste;
    img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
    img.data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

/** Ombre de contact douce sous la pièce (dégradé radial). */
export function ombreContact(largeur, profondeur) {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const ctx = c.getContext("2d");
  const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 64);
  g.addColorStop(0, "rgba(0,0,0,0.55)");
  g.addColorStop(0.55, "rgba(0,0,0,0.18)");
  g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c);
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(largeur, profondeur),
    new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false })
  );
  m.rotation.x = -Math.PI / 2;
  m.position.y = 0.002;
  m.renderOrder = 1;
  return m;
}

/* ---------- Plaquettes de frein avant ---------- */

/** Contour de la plaque support : bords en arc et deux oreilles de fixation percées. */
function contourSupport() {
  const s = new THREE.Shape();
  const L = 6.4; // demi-longueur (cm)
  s.moveTo(-L + 0.6, -2.2);
  s.quadraticCurveTo(0, -2.9, L - 0.6, -2.2); // bord inférieur arrondi
  s.lineTo(L, -1.2);
  s.lineTo(L + 0.9, -0.9); // oreille droite
  s.quadraticCurveTo(L + 1.4, -0.4, L + 0.9, 0.2);
  s.lineTo(L, 0.4);
  s.lineTo(L - 0.5, 2.0);
  s.quadraticCurveTo(0, 2.7, -L + 0.5, 2.0); // bord supérieur arrondi
  s.lineTo(-L, 0.4);
  s.lineTo(-L - 0.9, 0.2); // oreille gauche
  s.quadraticCurveTo(-L - 1.4, -0.4, -L - 0.9, -0.9);
  s.lineTo(-L, -1.2);
  s.lineTo(-L + 0.6, -2.2);
  for (const x of [-L - 0.6, L + 0.6]) {
    const trou = new THREE.Path();
    trou.absarc(x, -0.35, 0.28, 0, Math.PI * 2, true);
    s.holes.push(trou);
  }
  return s;
}

/** Une moitié du matériau de friction (la rainure centrale sépare les deux moitiés). */
function contourGarniture(cote) {
  const s = new THREE.Shape();
  const x0 = cote < 0 ? -5.5 : 0.18;
  const x1 = cote < 0 ? -0.18 : 5.5;
  const chanfrein = 0.7;
  const yb = (x) => -1.4 - 0.0105 * x * x; // suit l'arc du support
  const yh = (x) => 2.1 - 0.012 * x * x;
  if (cote < 0) {
    s.moveTo(x0 + chanfrein, yb(x0));
    s.lineTo(x1, yb(x1));
    s.lineTo(x1, yh(x1));
    s.lineTo(x0 + chanfrein, yh(x0));
    s.lineTo(x0, yh(x0) - chanfrein);
    s.lineTo(x0, yb(x0) + chanfrein);
  } else {
    s.moveTo(x0, yb(x0));
    s.lineTo(x1 - chanfrein, yb(x1));
    s.lineTo(x1, yb(x1) + chanfrein);
    s.lineTo(x1, yh(x1) - chanfrein);
    s.lineTo(x1 - chanfrein, yh(x1));
    s.lineTo(x0, yh(x0));
  }
  s.closePath();
  return s;
}

export function plaquette(materiaux) {
  const g = new THREE.Group();
  const support = new THREE.Mesh(
    new THREE.ExtrudeGeometry(contourSupport(), {
      depth: 0.5, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.05, bevelSegments: 2, curveSegments: 24,
    }),
    materiaux.acier
  );
  g.add(support);
  // Tôle anti-bruit au dos, plus claire
  const shim = new THREE.Mesh(
    new THREE.ExtrudeGeometry(contourSupport(), {
      depth: 0.06, bevelEnabled: false, curveSegments: 24,
    }),
    materiaux.shim
  );
  shim.scale.set(0.82, 0.82, 1);
  shim.position.z = -0.08;
  g.add(shim);
  for (const cote of [-1, 1]) {
    const garniture = new THREE.Mesh(
      new THREE.ExtrudeGeometry(contourGarniture(cote), {
        depth: 1.0, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.06, bevelSegments: 2,
      }),
      materiaux.friction
    );
    garniture.position.z = 0.55;
    g.add(garniture);
  }
  g.traverse((o) => {
    if (o.isMesh) o.castShadow = true;
  });
  return g;
}

function scenePlaquettes() {
  const materiaux = {
    acier: new THREE.MeshPhysicalMaterial({ color: 0x3b3f46, metalness: 0.85, roughness: 0.42 }),
    shim: new THREE.MeshPhysicalMaterial({ color: 0x9aa0a8, metalness: 0.9, roughness: 0.3 }),
    friction: new THREE.MeshPhysicalMaterial({ color: 0x8c8c90, metalness: 0.05, roughness: 0.95 }),
  };
  // Grain fin du matériau fritté : teinte variable et relief, visibles de près
  const grain = textureGrain(512, 120, 118);
  grain.colorSpace = THREE.SRGBColorSpace;
  grain.repeat.set(0.9, 0.9);
  materiaux.friction.map = grain;
  materiaux.friction.bumpMap = grain;
  materiaux.friction.bumpScale = 1.2;

  const groupe = new THREE.Group();
  // Une plaquette posée à plat, l'autre appuyée contre elle (comme sur la photo)
  const a = plaquette(materiaux);
  a.rotation.x = -Math.PI / 2;
  a.position.set(-1.6, 0.08, 1.4);
  a.rotation.z = 0.12;
  const b = plaquette(materiaux);
  b.rotation.x = -0.32;
  b.rotation.y = -0.45;
  b.position.set(2.4, 3.05, -1.6);
  groupe.add(a, b);
  return { groupe, materiaux, textures: [grain], emprise: [17, 11], cible: new THREE.Vector3(0.4, 1.4, 0) };
}

/* ---------- Filtre à huile (cartouche vissée) ---------- */

function sceneFiltre() {
  const grain = textureGrain(128, 14, 128);
  const materiaux = {
    peinture: new THREE.MeshPhysicalMaterial({
      color: 0x1f2b45, metalness: 0.35, roughness: 0.38, clearcoat: 0.7, clearcoatRoughness: 0.18,
      bumpMap: grain, bumpScale: 0.05,
    }),
    acier: new THREE.MeshPhysicalMaterial({ color: 0xb9bec6, metalness: 0.95, roughness: 0.28 }),
    joint: new THREE.MeshPhysicalMaterial({ color: 0x151517, metalness: 0, roughness: 0.75 }),
  };
  const R = 3.9;
  const H = 8.4;
  // Corps : profil tourné, dôme arrondi en haut, sertissage en bas
  const profil = [
    new THREE.Vector2(0, H),
    new THREE.Vector2(R - 1.2, H),
    new THREE.Vector2(R - 0.45, H - 0.15),
    new THREE.Vector2(R - 0.08, H - 0.6),
    new THREE.Vector2(R, H - 1.2),
    new THREE.Vector2(R, 0.9),
    new THREE.Vector2(R + 0.12, 0.7),
    new THREE.Vector2(R + 0.12, 0.35),
    new THREE.Vector2(R - 0.15, 0.2),
  ];
  const corps = new THREE.Mesh(new THREE.LatheGeometry(profil, 96), materiaux.peinture);
  // Cannelures de prise en main près du sommet
  const cannelures = new THREE.Group();
  for (let i = 0; i < 36; i++) {
    const c = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.4, 0.12), materiaux.peinture);
    const a = (i / 36) * Math.PI * 2;
    c.position.set(Math.cos(a) * (R + 0.02), H - 2.2, Math.sin(a) * (R + 0.02));
    c.rotation.y = -a;
    cannelures.add(c);
  }
  // Plaque de base percée (6 trous d'arrivée, taraudage central)
  const base = new THREE.Shape();
  base.absarc(0, 0, R - 0.25, 0, Math.PI * 2, false);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const t = new THREE.Path();
    t.absarc(Math.cos(a) * 1.75, Math.sin(a) * 1.75, 0.42, 0, Math.PI * 2, true);
    base.holes.push(t);
  }
  const centre = new THREE.Path();
  centre.absarc(0, 0, 0.95, 0, Math.PI * 2, true);
  base.holes.push(centre);
  const plaque = new THREE.Mesh(
    new THREE.ExtrudeGeometry(base, { depth: 0.3, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.05, curveSegments: 48 }),
    materiaux.acier
  );
  plaque.rotation.x = Math.PI / 2;
  plaque.position.y = 0.25;
  const taraudage = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.05, 0.9, 48, 1, true), materiaux.acier);
  taraudage.position.y = 0.2;
  const joint = new THREE.Mesh(new THREE.TorusGeometry(3.0, 0.24, 20, 96), materiaux.joint);
  joint.rotation.x = Math.PI / 2;
  joint.position.y = -0.02;

  const filtre = new THREE.Group();
  filtre.add(corps, cannelures, plaque, taraudage, joint);
  filtre.traverse((o) => {
    if (o.isMesh) o.castShadow = true;
  });
  // Couché sur le flanc, la base tournée vers le visiteur (comme sur la photo)
  filtre.rotation.z = Math.PI / 2;
  filtre.rotation.y = -0.6;
  filtre.position.set(-3.4, R + 0.12, -2.0);
  const groupe = new THREE.Group();
  groupe.add(filtre);
  return { groupe, materiaux, textures: [grain], emprise: [13, 10], cible: new THREE.Vector3(0.2, 3.6, 0) };
}

const SCENES = { plaquettes: scenePlaquettes, "filtre-huile": sceneFiltre };

/** Pièces disposant d'un modèle 3D illustratif. */
export const PIECES_3D = Object.keys(SCENES);

/**
 * Monte la scène dans le canvas. Renvoie { tourner, recentrer, liberer } ou lance une
 * erreur si WebGL est indisponible (la page propose alors les photos).
 */
export function monterScene(canvas, pieceId, { sombre = false, mouvementReduit = false, onPerte } = {}) {
  const petit = mobile();
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, petit ? 1.5 : 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false; // décor fixe : ombre recalculée seulement au besoin

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = env;

  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 200);

  // Podium circulaire, comme sur les photos du catalogue
  const podium = new THREE.Mesh(
    new THREE.CylinderGeometry(11, 11, 0.8, 96),
    new THREE.MeshPhysicalMaterial({ color: sombre ? 0x222c42 : 0xe7e4f3, roughness: 0.55, metalness: 0, clearcoat: 0.3 })
  );
  podium.position.y = -0.4;
  podium.receiveShadow = true;
  scene.add(podium);

  const lumiere = new THREE.DirectionalLight(0xffffff, 2.2);
  lumiere.position.set(6, 14, 8);
  lumiere.castShadow = true;
  lumiere.shadow.mapSize.set(petit ? 1024 : 2048, petit ? 1024 : 2048);
  lumiere.shadow.camera.left = lumiere.shadow.camera.bottom = -12;
  lumiere.shadow.camera.right = lumiere.shadow.camera.top = 12;
  lumiere.shadow.radius = 4;
  lumiere.shadow.bias = -0.0005;
  scene.add(lumiere, new THREE.HemisphereLight(0xffffff, 0x8888aa, 0.25));

  const piece = (SCENES[pieceId] || SCENES.plaquettes)();
  // Pose la pièce au centre du podium, au contact du sol, quelle que soit sa construction
  const boite = new THREE.Box3().setFromObject(piece.groupe);
  const centreBoite = boite.getCenter(new THREE.Vector3());
  const taille = boite.getSize(new THREE.Vector3());
  piece.groupe.position.x -= centreBoite.x;
  piece.groupe.position.z -= centreBoite.z;
  piece.groupe.position.y -= boite.min.y;
  piece.cible = new THREE.Vector3(0, taille.y * 0.42, 0);
  scene.add(piece.groupe);
  const ombre = ombreContact(taille.x * 1.35, taille.z * 1.35);
  scene.add(ombre);

  const controles = new OrbitControls(camera, canvas);
  controles.target.copy(piece.cible);
  controles.enablePan = false;
  controles.enableDamping = true;
  controles.dampingFactor = 0.08;
  controles.minDistance = 14;
  controles.maxDistance = 42;
  controles.minPolarAngle = 0.25;
  controles.maxPolarAngle = 1.42; // jamais sous le podium
  controles.autoRotate = !mouvementReduit;
  controles.autoRotateSpeed = 1.2;

  const positionDepart = () => {
    const portrait = canvas.clientHeight > canvas.clientWidth;
    camera.fov = portrait ? 42 : 32; // champ élargi en portrait : la pièce reste entière
    camera.position.set(piece.cible.x + 14, piece.cible.y + 11, piece.cible.z + 19);
    camera.updateProjectionMatrix();
    controles.update();
  };

  // Rendu à la demande : une image quand quelque chose bouge
  let image = 0;
  let enMouvement = false;
  let premiere = true;
  // Une seule image programmée à la fois : pendant le rendu, l'événement « change »
  // émis par controles.update() ne doit pas en programmer une seconde (sinon le
  // nombre de rendus double à chaque image et la page se fige).
  let dansLeRendu = false;
  const demander = () => {
    if (!image && !dansLeRendu) image = requestAnimationFrame(dessiner);
  };
  const dessiner = () => {
    image = 0;
    if (premiere) {
      renderer.shadowMap.needsUpdate = true; // ombre portée calculée une fois : le décor ne bouge pas
      premiere = false;
    }
    dansLeRendu = true;
    const change = controles.update();
    dansLeRendu = false;
    renderer.render(scene, camera);
    if (change || controles.autoRotate || enMouvement) demander();
  };
  controles.addEventListener("start", () => {
    enMouvement = true;
    controles.autoRotate = false; // le visiteur prend la main
    demander();
  });
  controles.addEventListener("end", () => {
    enMouvement = false;
    demander();
  });
  controles.addEventListener("change", demander);

  const redimensionner = () => {
    const l = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!l || !h) return;
    renderer.setSize(l, h, false);
    camera.aspect = l / h;
    camera.fov = h > l ? 42 : 32;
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

  positionDepart();
  redimensionner();
  demander();

  return {
    /** Tourne autour de la pièce (clavier, boutons) : angles en radians. */
    tourner(azimut = 0, hauteur = 0) {
      controles.autoRotate = false;
      const decalage = camera.position.clone().sub(controles.target);
      const sph = new THREE.Spherical().setFromVector3(decalage);
      sph.theta += azimut;
      sph.phi = THREE.MathUtils.clamp(sph.phi + hauteur, controles.minPolarAngle, controles.maxPolarAngle);
      camera.position.copy(controles.target).add(new THREE.Vector3().setFromSpherical(sph));
      demander();
    },
    zoomer(facteur) {
      const decalage = camera.position.clone().sub(controles.target);
      const d = THREE.MathUtils.clamp(decalage.length() * facteur, controles.minDistance, controles.maxDistance);
      camera.position.copy(controles.target).add(decalage.setLength(d));
      demander();
    },
    recentrer() {
      positionDepart();
      demander();
    },
    liberer() {
      cancelAnimationFrame(image);
      observateur.disconnect();
      canvas.removeEventListener("webglcontextlost", perte);
      controles.dispose();
      scene.traverse((o) => {
        if (o.geometry) o.geometry.dispose();
        if (o.material) {
          for (const m of [].concat(o.material)) {
            for (const v of Object.values(m)) if (v && v.isTexture) v.dispose();
            m.dispose();
          }
        }
      });
      piece.textures.forEach((t) => t.dispose());
      env.dispose();
      pmrem.dispose();
      renderer.dispose();
    },
  };
}

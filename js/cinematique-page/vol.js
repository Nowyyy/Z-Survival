// Lot 14a — Plateau de vol de la cinématique (plans 1 à 4 ; P1 : avion intact à 35 unités par mètre, sans repère à l'échelle du jeu) : ciel du
// crépuscule (dôme à couleurs de sommet, jetons --game-ciel-*), campagne sous la brume (sol d'herbe du jeu qui défile : l'avion reste au centre du
// plateau, c'est le sol qui recule), lumières basses du soleil couchant. Campagne provisoire (aucun relief, aucune haie).
import * as THREE from 'three';

const couleur = (lookup, jeton) => {
  const rgb = lookup(jeton) ?? [128, 128, 128];
  return new THREE.Color().setRGB(rgb[0] / 255, rgb[1] / 255, rgb[2] / 255, THREE.SRGBColorSpace);
};
const COTE_SOL = 60000;

export function creerVol({ textures, lookup }) {
  const scene = new THREE.Scene();
  scene.name = 'plateau-vol';
  const haut = couleur(lookup, '--game-ciel-haut');
  const horizon = couleur(lookup, '--game-ciel-horizon');
  const bas = couleur(lookup, '--game-ciel-bas');
  scene.background = horizon.clone();
  scene.fog = new THREE.Fog(horizon.clone(), 1500, 9000);

  // Dôme : dégradé par sommets (haut → horizon → bas), sans brume, dessiné derrière tout (1 appel).
  const dome = new THREE.SphereGeometry(18000, 24, 12);
  const pos = dome.attributes.position;
  const cols = new Float32Array(pos.count * 3);
  const c = new THREE.Color();
  for (let i = 0; i < pos.count; i += 1) {
    const y = pos.getY(i) / 18000;
    if (y >= 0) c.copy(horizon).lerp(haut, Math.min(1, y * 1.6) ** 0.7);
    else c.copy(horizon).lerp(bas, Math.min(1, -y * 4));
    cols.set([c.r, c.g, c.b], i * 3);
  }
  dome.setAttribute('color', new THREE.BufferAttribute(cols, 3));
  const ciel = new THREE.Mesh(dome, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false }));
  ciel.name = 'ciel';
  ciel.renderOrder = -1;
  scene.add(ciel);

  // Campagne : sol d'herbe du jeu (copie de la texture : son décalage propre), répété ; il défile sous l'avion.
  const herbe = textures.texture('herbe')?.clone() ?? null;
  const repete = Math.max(1, textures.repeat('herbe'));
  if (herbe) {
    herbe.wrapS = THREE.RepeatWrapping;
    herbe.wrapT = THREE.RepeatWrapping;
    herbe.repeat.set(COTE_SOL / repete, COTE_SOL / repete);
    herbe.needsUpdate = true;
  }
  const sol = new THREE.Mesh(new THREE.PlaneGeometry(COTE_SOL, COTE_SOL), new THREE.MeshLambertMaterial({ map: herbe, color: couleur(lookup, '--game-campagne') }));
  sol.name = 'campagne';
  sol.rotation.x = -Math.PI / 2;
  sol.receiveShadow = false;
  scene.add(sol);

  scene.add(new THREE.AmbientLight(couleur(lookup, '--game-ambient'), 1.5));
  const soleil = new THREE.DirectionalLight(couleur(lookup, '--game-ciel-soleil'), 2.4);
  soleil.position.set(-5000, 1100, 1800);
  soleil.target.position.set(0, 1200, 0);
  scene.add(soleil, soleil.target);

  let brumeAvant = '';
  return {
    scene,
    // État de la timeline : brume du plan, défilement du sol (parcours en unités depuis le début du plan), dôme centré sur la caméra.
    appliquer(etat, cam) {
      const b = etat.plan.brume;
      const cle = `${b.pres}:${b.loin}`;
      if (cle !== brumeAvant) {
        brumeAvant = cle;
        scene.fog.near = b.pres;
        scene.fog.far = b.loin;
      }
      ciel.position.copy(cam.position);
      if (herbe) herbe.offset.x = ((etat.plan.parcours / repete) % 1 + 1) % 1;
    },
  };
}

// Lot 8f : modèles de l'ouverture en 3D, tout en code (boîtes, cylindres, formes extrudées ; aucun modèle importé) : géométries fusionnées par
// matière (un appel de dessin par matière), créées une fois par ouverture et libérées avec elle. Repère : x à droite, y en haut, z vers la caméra
// (la scène est devant, z négatif) ; unités de la scène (une caisse fait 110 de large).
import * as THREE from 'three';

const M = new THREE.Matrix4();
const Q = new THREE.Quaternion();
const E = new THREE.Euler();
const V = new THREE.Vector3();
const S = new THREE.Vector3();

// Une pièce : géométrie et pose (position, rotation en radians, échelle).
export const piece = (geo, p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1]) => ({ geo, p, r, s });

// Fusionne des pièces (non indexées : positions, normales, uv) en une géométrie ; les géométries sources sont libérées.
export function fusion(pieces) {
  const pos = [];
  const nor = [];
  const uv = [];
  const nm = new THREE.Matrix3();
  for (const { geo, p, r, s } of pieces) {
    const g = geo.index ? geo.toNonIndexed() : geo;
    M.compose(V.set(...p), Q.setFromEuler(E.set(r[0], r[1], r[2])), S.set(...s));
    g.applyMatrix4(M);
    nm.getNormalMatrix(M);
    pos.push(g.attributes.position.array);
    nor.push(g.attributes.normal.array);
    uv.push(g.attributes.uv ? g.attributes.uv.array : new Float32Array((g.attributes.position.count) * 2));
    if (g !== geo) g.dispose();
    geo.dispose();
  }
  const cat = (arrs) => {
    const n = arrs.reduce((s, a) => s + a.length, 0);
    const out = new Float32Array(n);
    let o = 0;
    for (const a of arrs) {
      out.set(a, o);
      o += a.length;
    }
    return out;
  };
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(cat(pos), 3));
  geo.setAttribute('normal', new THREE.BufferAttribute(cat(nor), 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(cat(uv), 2));
  geo.computeBoundingSphere();
  return geo;
}

const boite = (w, h, d) => new THREE.BoxGeometry(w, h, d);
// Cylindre (rayons r1 en a, r2 en b) posé entre deux points.
const HAUT = new THREE.Vector3(0, 1, 0);
function entre(a, b, r1, r2, n = 10) {
  const va = new THREE.Vector3(...a);
  const d = new THREE.Vector3(...b).sub(va);
  const e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(HAUT, d.clone().normalize()));
  return piece(new THREE.CylinderGeometry(r2, r1, d.length(), n), va.addScaledVector(d, 0.5).toArray(), [e.x, e.y, e.z]);
}
const cyl = (r1, r2, h, n = 12) => new THREE.CylinderGeometry(r1, r2, h, n);
// Ellipsoïde de dimensions (w, h, d) : mains arrondies (retour du propriétaire : « le bras et la main font très cubique »).
const bulle = (w, h, d, n = 16) => new THREE.SphereGeometry(0.5, n, Math.max(6, Math.round(n * 0.75))).scale(w, h, d);

// --- Caisses ------------------------------------------------------------------------------------------------------------------------------
// Dimensions communes : largeur 150 (retour du propriétaire : « carrées dans l'animation, rectangulaires dans le menu » ; avant 110), profondeur 80,
// corps 62 de haut, couvercle 12 ; origine au centre du bas.
export const CAISSE = Object.freeze({ w: 150, d: 80, h: 62, couvercle: 12 });
// Lot 9l (décision 16) : dessins 3D des caisses d'avant 1942 (caisseGeo, FORMES) retirés avec l'option « actuelles » ; caisses d'époque :
// js/menu/ouverture/caisses-epoque.js (mêmes dimensions CAISSE, mêmes places des « ? »).

// --- Mains et manches (première personne) ---------------------------------------------------------------------------------------------------
// Repère de l'arme : le canon vers −z, origine au boîtier ; unités ≈ 1 cm. Par matière : gant, manche. Lot 9l (décision 15 de
// Docs/ref/fin-v09-audit.md) : le fusil d'assaut à lunette du lot 8f (métal, polymère, lentilles, point rouge, BOUT), remplacé par le M1 Garand au lot
// 9i (js/menu/ouverture/garand.js) et construit puis caché à chaque ouverture, est retiré ; mains et manches inchangées (mêmes pièces, même ordre).
export function gantsGeo() {
  const gant = [];
  const manche = [];
  // Main gauche sous le garde-main (retour du propriétaire, photo à l'appui : on voit le flanc gauche du fusil, donc seulement le pouce et une
  // partie de la paume ; les quatre doigts passent de l'autre côté) : paume en berceau sous le garde-main, débordant un peu sur le flanc gauche ;
  // pouce allongé vers l'avant le long du flanc gauche (côté visible) ; quatre doigts repliés sur le flanc droit (cachés par le fusil) ; talon
  // de la paume et poignet.
  gant.push(piece(bulle(5.6, 3.2, 8.4), [-0.7, -3.2, -22], [0, 0, 0.32]));
  gant.push(entre([-2.5, -2.4, -19.6], [-2.85, -0.6, -25.4], 1.1, 0.88, 12));
  gant.push(piece(bulle(1.85, 1.85, 2.1, 8), [-2.85, -0.6, -25.4]));
  for (let k = 0; k < 4; k += 1) {
    gant.push(entre([1.4, -3.1, -25.4 + k * 1.85], [2.55, 0.2 - k * 0.2, -25.2 + k * 1.85], 0.95, 0.8, 12));
    gant.push(piece(bulle(1.7, 1.7, 1.7, 8), [2.55, 0.2 - k * 0.2, -25.2 + k * 1.85]));
  }
  gant.push(piece(bulle(5.6, 4.8, 5.2), [-1.4, -4.6, -18.2], [0.25, 0, 0.2]));
  // Main droite sur la poignée : poing autour de la poignée, index le long du pontet, pouce sur le flanc gauche.
  gant.push(piece(bulle(5.4, 7.2, 5.8), [0.1, -6, 8.4], [0.38, 0, 0]));
  gant.push(entre([-2.4, -2.9, 5.6], [-2.2, -2.7, 1.4], 0.9, 0.78, 12));
  gant.push(piece(bulle(1.6, 1.6, 1.6, 8), [-2.2, -2.7, 1.4]));
  gant.push(entre([-2.5, -4, 9.8], [-2.4, -1.5, 6.2], 0.95, 0.8, 12));
  gant.push(piece(bulle(1.7, 1.7, 1.7, 8), [-2.4, -1.5, 6.2]));
  gant.push(piece(bulle(5.4, 5, 5.4), [0.6, -9.2, 11.2], [0.5, 0, 0]));
  // Manches de la veste, du poignet vers le bas de l'écran (hors champ).
  // Manches plus rondes (24 côtés), poignet bordé d'un revers arrondi.
  manche.push(entre([-2.2, -5.4, -17], [-13, -22, -1], 3.1, 4.4, 24));
  manche.push(entre([0.8, -10.4, 12.6], [6.5, -25, 27], 3.3, 4.6, 24));
  manche.push(piece(bulle(6.6, 6.6, 6.6), [-2.2, -5.4, -17]));
  manche.push(piece(bulle(7, 7, 7), [0.8, -10.4, 12.6]));
  return { gant: fusion(gant), manche: fusion(manche) };
}

// --- Décor du hangar ------------------------------------------------------------------------------------------------------------------------
// Tapis roulant le long de x (centre z = TAPIS.z), bande en haut à TAPIS.y ; rouleaux instanciés à part.
export const TAPIS = Object.freeze({ z: -300, y: 52, largeur: 112, longueur: 1800, rouleaux: 30, pas: 60 });
export function tapisGeo() {
  const { largeur: L, longueur: lg, y } = TAPIS;
  const chassis = fusion([
    piece(boite(lg, 10, 6), [0, y - 6, L / 2 + 3]),
    piece(boite(lg, 10, 6), [0, y - 6, -L / 2 - 3]),
    ...Array.from({ length: 12 }, (_, k) => piece(boite(5, y - 8, 5), [-lg / 2 + 75 + k * 150, (y - 8) / 2, L / 2 - 2])),
    ...Array.from({ length: 12 }, (_, k) => piece(boite(5, y - 8, 5), [-lg / 2 + 75 + k * 150, (y - 8) / 2, -L / 2 + 2])),
    piece(boite(lg, 3, L), [0, y - 9, 0]),
  ]);
  const bande = fusion([piece(new THREE.PlaneGeometry(lg, L), [0, y, 0], [-Math.PI / 2, 0, 0])]);
  return { chassis, bande, rouleau: cyl(3.4, 3.4, L - 4, 10) };
}

// Piles de caisses sur les côtés du hangar (bois) : boîtes fusionnées.
export function pilesGeo() {
  const p = [];
  const pile = (x, z, etages, r = 0) => {
    for (let e = 0; e < etages; e += 1) {
      const w = 90 + ((e * 37 + x) % 3) * 10;
      p.push(piece(boite(w, 70, 80), [x + (e % 2 ? 8 : -6), 35 + e * 70, z], [0, r + (e % 2 ? 0.12 : -0.05), 0]));
    }
  };
  pile(-470, -470, 3, 0.1);
  pile(-370, -520, 2, -0.2);
  pile(-560, -330, 2);
  pile(460, -480, 2, -0.15);
  pile(560, -400, 3, 0.2);
  pile(380, -560, 1);
  return fusion(p);
}

// Lampe suspendue (câble, abat-jour conique) et cône de lumière visible.
export function lampeGeo() {
  return {
    lampe: fusion([
      piece(cyl(0.6, 0.6, 200, 6), [0, 100, 0]),
      piece(new THREE.CylinderGeometry(6, 26, 18, 16, 1, true), [0, -9, 0]),
      piece(cyl(5, 5, 6, 10), [0, 1, 0]),
    ]),
    cone: new THREE.CylinderGeometry(16, 200, 300, 24, 1, true),
    ampoule: new THREE.SphereGeometry(5, 10, 8),
  };
}

// Lot 9k — Dessin des caisses d'armes de la carte (caisse militaire ouverte du lot 9c, couvercle posé à côté vers la pièce, arme couchée dedans,
// contour à la craie au sol). Par étage, deux maillages fusionnés, créés une fois : caisses (matière de la caisse), armes (atlas des armes) ;
// ceux de l'étage du joueur seulement ; aucune ombre portée de plus. Retours 1 (propriétaire : zones d'achat plus lisibles) : contour à la craie
// en jaune (--game-stairs-mark, le jaune des zones d'escalier utilisables), un maillage par caisse (géométrie du kit partagée), dessiné seulement
// quand sa caisse est active (pièce ouverte) et à l'étage du joueur. Dessin seulement : les collisions sont les obstacles « caisse-arme » de
// npm run carte. Géométries et matières libérées par dispose() (retour au menu).
import * as THREE from 'three';
import { creerKitArmes } from '../armes/rendu.js';

// Lacet de la caisse (repère du lot 9c : x vers l'avant marqué et le couvercle, z le long de la caisse) selon la face ouverte vers la pièce.
const LACET = { e: 0, w: Math.PI, s: -Math.PI / 2, n: Math.PI / 2 };

function fusionner(morceaux) {
  const attrs = ['position', 'normal', 'uv', 'color'];
  const parts = morceaux.map(({ geometrie, matrice }) => {
    const g = geometrie.index ? geometrie.toNonIndexed() : geometrie.clone();
    g.applyMatrix4(matrice);
    return g;
  });
  const out = new THREE.BufferGeometry();
  for (const a of attrs) {
    if (!parts.every((g) => g.getAttribute(a))) continue;
    const n = parts.reduce((s, g) => s + g.getAttribute(a).array.length, 0);
    const arr = new Float32Array(n);
    let o = 0;
    for (const g of parts) {
      arr.set(g.getAttribute(a).array, o);
      o += g.getAttribute(a).array.length;
    }
    out.setAttribute(a, new THREE.BufferAttribute(arr, parts[0].getAttribute(a).itemSize));
  }
  for (const g of parts) g.dispose();
  out.computeBoundingSphere();
  return out;
}

// caisses : lireCaisses() ; groups : groupes du monde par étage (js/game/world.js) ; armes : données de la partie (armes-chargement.js).
// couleurCraie : --game-stairs-mark (palette du jeu) ; sans elle, la craie blanche du lot 9c.
export function creerCaissesArmes({ caisses, groups, armes, couleurCraie = null }) {
  if (!Array.isArray(caisses) || caisses.length === 0 || !armes) return null;
  const kit = creerKitArmes({ donnees: armes.donnees, palette: armes.palette });
  const d = kit.dimensions('caisse');
  const maillages = [];
  let triangles = 0;
  const parEtage = new Map();
  const craies = [];
  let matCraie = null;
  for (const c of caisses) {
    if (!groups?.[c.floor]) continue;
    const m = new THREE.Matrix4().compose(new THREE.Vector3(c.x + c.w / 2, 0, c.y + c.h / 2), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), LACET[c.face] ?? 0), new THREE.Vector3(1, 1, 1));
    const caisse = kit.caisse('caisse');
    const craie = kit.craie('caisse');
    const arme = kit.mesh(c.arme, armes.choix?.variantes?.[c.arme] ?? 'a', 'caisse');
    const mArme = m.clone().multiply(new THREE.Matrix4().makeTranslation(0, d.appui, 0));
    const e = parEtage.get(c.floor) ?? { caisse: [], arme: [], materiaux: { caisse: caisse.material, arme: arme.material } };
    e.caisse.push({ geometrie: caisse.geometry, matrice: m });
    e.arme.push({ geometrie: arme.geometry, matrice: mArme });
    if (!matCraie) {
      matCraie = craie.material.clone();
      if (couleurCraie) matCraie.color.set(couleurCraie);
    }
    craie.material = matCraie;
    craie.name = `caisses-armes-craie-${c.arme}`;
    craie.matrixAutoUpdate = false;
    craie.matrix.copy(m);
    craie.castShadow = false;
    craie.receiveShadow = false;
    craie.visible = false;
    craie.userData = { floor: c.floor, id: c.id };
    groups[c.floor].add(craie);
    craies.push(craie);
    parEtage.set(c.floor, e);
  }
  for (const [floor, e] of parEtage) {
    for (const role of ['caisse', 'arme']) {
      const geo = fusionner(e[role]);
      const mesh = new THREE.Mesh(geo, e.materiaux[role]);
      mesh.name = `caisses-armes-${role}`;
      mesh.castShadow = false;
      mesh.receiveShadow = true;
      mesh.userData.floor = floor;
      groups[floor].add(mesh);
      maillages.push(mesh);
      triangles += geo.getAttribute('position').count / 3;
    }
  }
  for (const m of craies) triangles += m.geometry.getAttribute('position').count / 3;
  let etageVu = null;
  let activesVues = '';
  let actives = new Set();
  const montrerCraies = () => {
    for (const m of craies) m.visible = m.userData.floor === etageVu && actives.has(m.userData.id);
  };
  return {
    triangles,
    maillages: maillages.length + craies.length,
    // Étage affiché (celui du joueur) : seules ses caisses sont dessinées (le rez-de-chaussée reste visible sous l'étage : sans cela, trois appels de
    // plus à l'étage). Ne touche aux maillages que si l'étage change.
    etage(f) {
      if (f === etageVu) return;
      etageVu = f;
      for (const m of maillages) m.visible = m.userData.floor === f;
      montrerCraies();
    },
    // Caisses actives (identifiants) : leur contour jaune est dessiné (étage du joueur). Ne touche aux maillages que si la liste change.
    actives(ids) {
      const k = [...ids].sort().join('|');
      if (k === activesVues) return;
      activesVues = k;
      actives = new Set(ids);
      montrerCraies();
    },
    craiesVisibles: () => craies.filter((m) => m.visible).map((m) => m.userData.id),
    dessines: () => maillages.filter((m) => m.visible).length + craies.filter((m) => m.visible).length,
    dispose() {
      for (const m of maillages) {
        m.removeFromParent();
        m.geometry.dispose();
      }
      for (const m of craies) m.removeFromParent(); // géométrie du kit, libérée par kit.dispose()
      matCraie?.dispose();
      kit.dispose();
    },
  };
}

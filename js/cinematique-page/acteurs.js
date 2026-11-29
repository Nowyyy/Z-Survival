// Lot 14a — Acteurs de la cinématique : personnages du jeu (kit v2, variantes d'époque, poses existantes seulement), P-51 intact (js/core/cinematique/
// avion.js : siège arrière, verrière allongée, hélice droite qui tourne), Colt couché (kit des armes), blocs gris « provisoire ». Géométries et
// matières créées une fois au chargement ; à chaque image, seules les transformations et les poses changent. Aucune animation nouvelle.
import * as THREE from 'three';
import { createV2Kit } from '../game/character-v2.js';
import { SUFFIXE_SIMPLE, slotsWithEpoch } from '../core/persos-variants.js';
import { CYCLIC } from '../core/pose-v2.js';
import { avecLampeCoudee } from '../core/lampe-coudee.js';
import { MATIERES, atlasEpoque, couleursEpoque } from '../core/decor-epoque.js';
import { avionIntact } from '../core/cinematique/avion.js';
import { chargerArmes } from '../game/armes-chargement.js';
import { creerKitArmes } from '../armes/rendu.js';

const DEG = Math.PI / 180;
const json = (chemin) => fetch(chemin).then((r) => (r.ok ? r.json() : Promise.reject(new Error(`${chemin} : ${r.status}`))));
const couleur = (lookup, jeton) => {
  const rgb = lookup(jeton) ?? [128, 128, 128];
  return new THREE.Color().setRGB(rgb[0] / 255, rgb[1] / 255, rgb[2] / 255, THREE.SRGBColorSpace);
};
const lineaire = (rgb) => {
  const c = new THREE.Color().setRGB(rgb[0] / 255, rgb[1] / 255, rgb[2] / 255, THREE.SRGBColorSpace);
  return [c.r, c.g, c.b];
};
// [x, y, h] de la timeline → (x, h, y) de Three.js.
const poser = (obj, p) => obj.position.set(p[0], p[2], p[1]);

// Géométrie d'une liste de triangles { p, n, uv, mat } ; teinte de sommet par matière (couleurs du décor d'époque, gris provisoire).
function geometrie(tris, teinte) {
  const n = tris.length * 3;
  const pos = new Float32Array(n * 3);
  const nor = new Float32Array(n * 3);
  const uv = new Float32Array(n * 2);
  const col = new Float32Array(n * 3);
  tris.forEach((t, i) => {
    const c = teinte(t.mat);
    for (let k = 0; k < 3; k += 1) {
      const v = i * 3 + k;
      pos.set(t.p[k], v * 3);
      nor.set(t.n, v * 3);
      uv.set(t.uv[k], v * 2);
      col.set(c, v * 3);
    }
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  g.computeBoundingSphere();
  return g;
}

export async function creerActeurs({ timeline, settings, palette, lookup, scenes, render, reduit }) {
  const [characters, poses, epoque, zombieVariants, decorEpoque, armes] = await Promise.all([
    json('data/game/characters-v2.json'), json('data/game/poses-v2.json'), json('data/game/persos-epoque.json'), json('data/game/zombie-variants.json'),
    json('data/game/decor-epoque.json'), chargerArmes(null),
  ]);
  const zombieIds = zombieVariants.zombie.variants.map((v) => v.id);
  const simple = settings.load.personnages !== 'choix';
  const slots = slotsWithEpoch(characters.slots, epoque);
  const avecLampe = slots.map((s) => (s.id === 'joueur' ? { ...s, variants: s.variants.map((v) => (v.epoque === true ? avecLampeCoudee(v) : v)) } : s));
  const kits = new Map();
  const kit = (lampe, pistolet) => {
    const cle = `${lampe}:${pistolet}`;
    if (!kits.has(cle)) kits.set(cle, createV2Kit({ characters: { ...characters, slots: lampe ? avecLampe : slots }, poses, lookup, hit: palette.hit, zombieIds, seed: timeline.graine, wear: () => 0, sill: render.sillHeight, sansPistolet: !pistolet }));
    return kits.get(cle);
  };
  const choix = (variante) => (simple ? `${variante}${SUFFIXE_SIMPLE}` : variante);
  // Tenue : indice donné, ou identifiant cherché dans les tenues de la variante (standard, boue, delave…).
  const tenueIndex = (slotId, variante, tenue) => {
    if (Number.isInteger(tenue)) return tenue;
    const v = (slots.find((s) => s.id === slotId)?.variants ?? []).find((x) => x.id === choix(variante));
    return Math.max(0, (v?.outfits ?? []).findIndex((o) => o.id === tenue));
  };

  // Avion : matières partagées par les deux échelles (atlas du décor d'époque, verre transparent, disque de l'hélice).
  const couleurs = couleursEpoque(decorEpoque.couleurs ?? {}, lookup);
  const gris = lineaire(lookup('--game-provisoire') ?? [138, 138, 138]);
  const teinte = (mat) => {
    if (mat === 'provisoire') return gris;
    const cle = MATIERES[mat]?.teinte;
    return cle && cle !== 'neutre' && couleurs[cle] ? lineaire(couleurs[cle]) : [1, 1, 1];
  };
  const img = atlasEpoque({ couleurs });
  const atlas = new THREE.DataTexture(new Uint8Array(img.data.buffer), img.width, img.height, THREE.RGBAFormat);
  atlas.colorSpace = THREE.SRGBColorSpace;
  atlas.generateMipmaps = true;
  atlas.minFilter = THREE.LinearMipmapLinearFilter;
  atlas.magFilter = THREE.LinearFilter;
  atlas.needsUpdate = true;
  const matAvion = new THREE.MeshLambertMaterial({ map: atlas, vertexColors: true });
  const matVerre = new THREE.MeshLambertMaterial({ color: couleur(lookup, '--game-wreck-glass'), transparent: true, opacity: 0.45, depthWrite: false });
  const matDisque = new THREE.MeshBasicMaterial({ color: couleur(lookup, '--game-wreck-metal'), transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide });
  const matBloc = new THREE.MeshLambertMaterial({ color: couleur(lookup, '--game-provisoire') });
  const kitArmes = armes ? creerKitArmes({ donnees: armes.donnees, palette: armes.palette }) : null;

  function avion(def) {
    const a = avionIntact({ echelle: def.echelle, cockpit: def.cockpit !== false });
    const root = new THREE.Group();
    root.rotation.order = 'YZX';
    const corps = new THREE.Mesh(geometrie(a.corps.filter((t) => t.mat !== 'verre'), teinte), matAvion);
    corps.castShadow = true;
    const verre = new THREE.Mesh(geometrie(a.corps.filter((t) => t.mat === 'verre'), teinte), matVerre);
    verre.renderOrder = 2;
    const helice = new THREE.Group();
    poser(helice, [a.helice.moyeu[0], a.helice.moyeu[2], a.helice.moyeu[1]]);
    helice.add(new THREE.Mesh(geometrie(a.helice.pales, teinte), matAvion));
    const disque = new THREE.Mesh(geometrie(a.helice.disque, teinte), matDisque);
    disque.renderOrder = 3;
    root.add(corps, verre, helice, disque);
    disque.position.copy(helice.position);
    root.userData = { places: a.places, helice, stats: a.stats };
    return root;
  }

  // Décor de chaque acteur : celui des plans où il paraît (un seul par acteur dans les données).
  const decorDe = new Map();
  for (const p of timeline.plans) for (const id of Object.keys(p.acteurs)) if (!decorDe.has(id)) decorDe.set(id, p.decor);
  const objets = new Map();
  const ordre = Object.entries(timeline.acteurs).sort(([, a], [, b]) => (a.attache ? 1 : 0) - (b.attache ? 1 : 0));
  for (const [id, def] of ordre) {
    if (!decorDe.has(id)) continue;
    let root;
    let perso = null;
    if (def.modele === 'avion-intact') root = avion(def);
    else if (def.modele === 'perso' || def.modele === 'zombie') {
      const z = def.modele === 'zombie';
      const k = kit(def.lampe === true, def.pistolet === true);
      const slot = z ? def.type : 'joueur';
      perso = k.create(z ? 'zombie' : 'player', z ? Math.max(0, zombieIds.indexOf(def.type)) : 0, { choice: choix(def.variante), outfit: tenueIndex(slot, def.variante, def.tenue), wear: 0 });
      root = perso.root;
    } else if (def.modele === 'arme') root = kitArmes ? kitArmes.mesh(def.arme, def.variante ?? 'a', 'caisse') : new THREE.Mesh(new THREE.BoxGeometry(8, 3, 4), matBloc);
    else {
      const [w, d, h] = def.dimensions;
      const g = new THREE.BoxGeometry(w, h, d);
      g.translate(0, h / 2, 0);
      root = new THREE.Mesh(g, matBloc);
    }
    root.name = `acteur-${id}`;
    root.visible = false;
    const parent = def.attache ? objets.get(def.attache.parent)?.root : null;
    (parent ?? scenes[decorDe.get(id)]).add(root);
    objets.set(id, { id, def, root, perso, place: def.attache && parent ? parent.userData.places[def.attache.place] : null });
  }

  const focus = { x: 0, y: 0, h: 0 };
  return {
    objets,
    // État de la timeline : transformations, poses et visibilité ; renvoie le point suivi (premier personnage visible) pour la carte.
    appliquer(etat) {
      for (const o of objets.values()) o.root.visible = false;
      let suivi = false;
      for (const a of etat.acteurs) {
        const o = objets.get(a.id);
        if (!o) continue;
        o.root.visible = a.visible;
        if (!a.visible) continue;
        if (o.place) {
          o.root.position.set(o.place[0] + a.position[0], o.place[1] + a.position[2], o.place[2] + a.position[1]);
          o.root.rotation.y = Math.PI / 2;
        } else {
          poser(o.root, a.position);
          if (o.def.modele === 'avion-intact') {
            o.root.rotation.set(a.roulis * DEG, -a.cap * DEG, a.tangage * DEG);
            o.root.userData.helice.rotation.x = reduit ? 0 : (etat.t * 31) % (Math.PI * 2);
          } else if (o.perso) o.root.rotation.y = Math.PI / 2 - a.cap * DEG;
          else o.root.rotation.y = -a.cap * DEG;
        }
        if (o.perso) {
          const phase = CYCLIC.includes(a.pose) ? a.phase - Math.floor(a.phase) : Math.min(1, Math.max(0, a.phase));
          o.perso.setAnim(a.pose, a.pose === 'touche' ? a.phase - Math.floor(a.phase) : phase, {}, etat.t);
          if (!suivi && !o.place && etat.plan.decor === 'carte') {
            focus.x = a.position[0];
            focus.y = a.position[1];
            focus.h = a.position[2];
            suivi = true;
          }
        }
      }
      if (!suivi) {
        focus.x = etat.camera.cible[0];
        focus.y = etat.camera.cible[1];
        focus.h = etat.camera.cible[2];
      }
      return focus;
    },
  };
}

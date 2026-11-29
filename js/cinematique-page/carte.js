// Lot 14a — Scène « carte » de la cinématique (plans 5 à 12) : le vrai monde du jeu, construit comme par js/game/main.js et game.js (mêmes
// fichiers de la carte, mêmes textures générées, buildLayouts puis buildWorld) : bâtiment, fenêtres et planches, épave exacte du P-51 (angle du L,
// cap, aile arrachée, hélice tordue, cratère, traînée, fumée), Jeep en flammes, lampes, brume. Rien n'est écrit, rien du jeu n'est modifié.
// Ajouts propres à la cinématique : les flammes de l'épave (createFire à flammes, comme la Jeep ; P4), réduites à la fumée du jeu au plan 12 ;
// l'épave du jeu (avion, cratère, traînée, fumée) cachée avant l'impact du plan 5 (retours du propriétaire) : l'épave est fusionnée avec le décor
// d'époque et le sol, donc chaque maillage qui la contient reçoit une copie sans ses triangles (mêmes matières : aucun appel de plus), échangée.
import * as THREE from 'three';
import { buildLayouts, windowsWithGaps } from '../core/layout.js';
import { doorsOpenAtStart, parseZones, zonesToWorld } from '../core/zones.js';
import { windowGeometries } from '../core/windows.js';
import { buildWorld } from '../game/world.js';
import { createFire } from '../game/fire.js';
import { createThreeTextures, generateTextureData } from '../game/textures.js';
import { objetsDeSection, specCratere } from '../core/decor-epoque.js';
import { craterTriangles, trailTriangles } from '../core/epaves.js';

const json = (chemin) => fetch(chemin).then((r) => (r.ok ? r.json() : Promise.reject(new Error(`${chemin} : ${r.status}`))));
const jsonFacultatif = (chemin) => json(chemin).catch(() => null);
// Flammes de l'épave (P4) : deux foyers, nez (moteur) et cockpit, au centre de l'épave du jeu (1690, 1665, cap 165).
const FEU_EPAVE = Object.freeze({ id: 'cinematique-epave', x: 1660, z: 1672, y: 30, w: 110, d: 50, spots: [{ x: 1600, z: 1688, y: 26, w: 46, d: 40 }, { x: 1686, z: 1666, y: 34, w: 50, d: 36 }] });

export async function creerCarte({ renderer, settings, palette, lookup, reduit, onProgress = () => {} }) {
  const [world, decor, upperWorld, zonesJson, render, texturesCfg, camera, windowsCfg, mobilier, decorInterieur, feux] = await Promise.all([
    json('data/game/maps/rez-de-chaussee/world.json'), json('data/game/maps/rez-de-chaussee/decor.json'), json('data/game/maps/rez-de-chaussee/etage.world.json'), json('data/game/maps/rez-de-chaussee/zones.json'),
    json('data/game/render.json'), json('data/game/textures.json'), json('data/game/camera.json'), json('data/game/windows.json'),
    jsonFacultatif('data/game/maps/rez-de-chaussee/mobilier.world.json'), jsonFacultatif('data/game/maps/rez-de-chaussee/decor-interieur.world.json'), jsonFacultatif('data/game/maps/rez-de-chaussee/feux.json'),
  ]);
  // Réglages du rendu : ceux que js/game/main.js pose avant buildWorld (carte complète, détail, mobilier et décor d'époque).
  render.decorInterieur = settings.load.decor !== 'reduit' ? (decorInterieur?.items ?? []) : [];
  render.mobilier = mobilier?.pieces ?? null;
  render.ceilingWalls = render.ceilingWalls === true;
  render.detailDoors = true;
  render.seeThrough = render.seeThrough ?? null;
  render.feux = feux?.feux ?? [];
  render.reducedMotion = reduit;
  render.mobilierEpoque = true;
  render.mobilierCouleurs = mobilier?.epoque?.couleurs ?? null;
  render.escaliersVariante = mobilier?.epoque?.escaliers ?? null;
  render.mobilierMurs = mobilier?.epoque?.mursActifs === true && Array.isArray(mobilier.epoque.murs) ? mobilier.epoque.murs : null;
  const textureData = await generateTextureData(texturesCfg.textures, { lookup, onProgress, detail: settings.load.texturesFines });
  const textures = createThreeTextures(textureData, renderer);
  const zones = zonesToWorld(parseZones(zonesJson), world.transform);
  const layouts = buildLayouts({ rdc: { world, decor }, etage: upperWorld ? { world: upperWorld } : null, zones }, { empty: false, slack: camera.slack });
  const layout = layouts.rdc;
  const etages = Array.isArray(layouts.floors) && layouts.floors.length ? layouts.floors : ['rdc'];
  const geoms = etages.flatMap((f) => windowGeometries(windowsWithGaps(layouts[f]), windowsCfg).map((g) => ({ ...g, floor: f })));
  const ouvertes = layout.zones ? doorsOpenAtStart(layout.zones, 1) : [];
  const portes = (layouts.doors ?? []).filter((d) => !ouvertes.includes(d.id)).map((d) => d.id);
  const w = buildWorld({ palette, layout, layouts, render, textures, windowGeoms: geoms, windowsCfg, seed: 1, closedDoors: portes, stairs: layouts.stairs ?? [], helico: null });
  w.showFloor('rdc');
  // Réglages « live » du préréglage (comme graphics-apply.js) ; lampes : décor (Faible, Moyen) ou éclairage (Élevé).
  const live = settings.live;
  w.setShadowMap(live.ombres, live.ombreTaille);
  w.setFires(live.feux);
  await w.setLamps(live.lampes, live.lumieres, { renderer, shadows: live.ombresLampes }).catch(() => {});
  const feuEpave = createFire(FEU_EPAVE, palette, { reduced: reduit, glow: live.feux?.lueur !== false, flames: true });
  feuEpave.group.name = 'feu-epave-cinematique';
  w.scene.add(feuEpave.group);
  const sansEpave = copiesSansEpave(w.scene, decor, layout);
  const fumeeEpave = w.scene.getObjectByName('feu-fumee-avion') ?? null;
  let epaveAvant = true;
  const ids = geoms.map((g) => g.id);
  const frustum = new THREE.Frustum();
  const matrice = new THREE.Matrix4();
  let fenetreAvant = null;
  let brumeAvant = null;

  return {
    scene: w.scene,
    world: w,
    render,
    textures,
    fenetres: ids,
    // État de la timeline appliqué à la carte : fenêtre retenue (planches, réparation), flammes de l'épave, brume du plan.
    appliquer(etat, dt, cam, focus) {
      const f = etat.fenetre;
      const cle = `${f.id}:${f.planches}:${f.reparation.toFixed(3)}`;
      if (cle !== fenetreAvant) {
        fenetreAvant = cle;
        w.windowMeshes?.sync({ windows: Object.fromEntries(ids.map((id) => [id, id === f.id ? { planks: f.planches, repairProgress: f.reparation } : { planks: 4 }])) });
      }
      if (etat.epave !== epaveAvant) {
        epaveAvant = etat.epave;
        for (const c of sansEpave) c.mesh.geometry = etat.epave ? c.avec : c.sans;
        if (fumeeEpave) fumeeEpave.visible = etat.epave;
      }
      const flammes = etat.feu;
      feuEpave.group.visible = flammes > 0.01;
      if (feuEpave.group.visible) feuEpave.setOptions({ particles: Math.max(0.1, flammes), glow: live.feux?.lueur !== false && flammes > 0.3 });
      const b = etat.plan.brume;
      const brume = `${b.pres}:${b.loin}:${b.nappes}`;
      if (brume !== brumeAvant) {
        brumeAvant = brume;
        w.scene.fog.near = b.pres;
        w.scene.fog.far = b.loin;
        w.setMist(b.nappes ? live.brouillard : 'simple');
      }
      cam.updateMatrixWorld();
      frustum.setFromProjectionMatrix(matrice.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
      if (feuEpave.group.visible) feuEpave.update(dt, feuEpave.inView(frustum));
      w.followSun(focus.x, focus.y, 700);
      w.frame(dt, focus.x, focus.y, cam.position, cam);
    },
    stats: () => ({ feu: feuEpave.stats(), epoque: w.wreckStats?.().epoque ?? null, epave: { maillages: sansEpave.length, triangles: sansEpave.reduce((n, c) => n + c.retires, 0), visible: epaveAvant } }),
  };
}

// Triangles de l'épave du jeu, recalculés par les fonctions pures qui les ont produits (js/core/decor-epoque.js, js/core/epaves.js) : avion placé,
// cratère et traînée ; reconnus dans les maillages fusionnés par leur centre (au demi-unité près). → [{ mesh, avec, sans, retires }].
function copiesSansEpave(scene, decor, layout) {
  const avion = decor?.epoque ? objetsDeSection(decor.epoque).find((o) => o.type === 'avion') : null;
  if (!avion) return [];
  const cle = (a) => a.map((v) => Math.round(v * 2)).join(':');
  const centre = (p) => cle([0, 1, 2].map((k) => (p[0][k] + p[1][k] + p[2][k]) / 3));
  const cles = new Set(avion.triangles.map((t) => centre(t.p)));
  if (avion.cratere) {
    const h = specCratere(avion);
    for (const t of [...craterTriangles(h, layout.floor ?? []), ...trailTriangles(h, layout.floor ?? [])]) cles.add(centre(t.p));
  }
  const copies = [];
  scene.traverse((m) => {
    if (!m.isMesh || m.isSkinnedMesh || m.geometry.index || !m.geometry.attributes.position) return;
    const pos = m.geometry.attributes.position;
    const garder = [];
    let retires = 0;
    for (let i = 0; i < pos.count; i += 3) {
      const c = [0, 1, 2].map((k) => (pos.getComponent(i, k) + pos.getComponent(i + 1, k) + pos.getComponent(i + 2, k)) / 3);
      if (cles.has(cle(c))) retires += 1;
      else garder.push(i);
    }
    if (retires === 0) return;
    const sans = new THREE.BufferGeometry();
    for (const [nom, attr] of Object.entries(m.geometry.attributes)) {
      const n = attr.itemSize;
      const out = new Float32Array(garder.length * 3 * n);
      garder.forEach((i, j) => out.set(attr.array.subarray(i * n, (i + 3) * n), j * 3 * n));
      sans.setAttribute(nom, new THREE.BufferAttribute(out, n));
    }
    sans.computeBoundingSphere();
    copies.push({ mesh: m, avec: m.geometry, sans, retires });
  });
  return copies;
}

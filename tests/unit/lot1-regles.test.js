import { describe, it, expect } from 'vitest';
import { execSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { simulate } from './helpers/sim-lot1.js';

// Valeurs de référence : sortie du code du lot 1 (js/core/ de main, avant ce lot) pour la même simulation de 30 s.
const REFERENCE = {
  42: { shots: 21, impacts: 18, kills: 9, health: 100, dead: false, enemies: 0, time: 30 },
  7: { shots: 26, impacts: 18, kills: 9, health: 100, dead: false, enemies: 0, time: 30 },
};
// Règle du lot 1m (retour du propriétaire) : le tir part aussi au-delà de la portée du laser ; mêmes tués, plus de tirs.
const EXTENDED = {
  42: { shots: 25, impacts: 18, kills: 9, health: 100, dead: false, enemies: 0, time: 30 },
  7: { shots: 29, impacts: 18, kills: 9, health: 100, dead: false, enemies: 0, time: 30 },
};

describe('mêmes règles qu\'au lot 1', () => {
  it.each(Object.keys(REFERENCE))('simulation pure de 30 s, graine %s : tirs, impacts, tués et vie identiques au lot 1', async (seed) => {
    expect(await simulate(process.cwd(), { seed: Number(seed), legacy: true })).toEqual(REFERENCE[seed]);
  });

  // Lot 2b : la portée de tir de base repasse à 700 (comme au lot 1) ; remettre 1600 dans weapons.json redonne les résultats du lot 1m.
  it.each(Object.keys(REFERENCE))('portée de tir de base 700 (lot 2b), graine %s : mêmes tirs que le lot 1', async (seed) => {
    expect(await simulate(process.cwd(), { seed: Number(seed) })).toEqual(REFERENCE[seed]);
  });

  it.each(Object.keys(EXTENDED))('portée de tir étendue à 1600 (valeur du lot 1m), graine %s : plus de tirs, mêmes tués', async (seed) => {
    const r = await simulate(process.cwd(), { seed: Number(seed), weaponPatch: { fireRange: 1600 } });
    expect(r).toEqual(EXTENDED[seed]);
    expect(r.shots).toBeGreaterThan(REFERENCE[seed].shots);
    expect(r.kills).toBe(REFERENCE[seed].kills);
  });

  it('la simulation est reproductible (même graine, même résultat) et dépend de la graine', async () => {
    const a = await simulate(process.cwd(), { seed: 5 });
    expect(await simulate(process.cwd(), { seed: 5 })).toEqual(a);
    expect((await simulate(process.cwd(), { seed: 5 })).shots).not.toBe((await simulate(process.cwd(), { seed: 7 })).shots);
  });

  it('chaque tir vient du laser : aucun tir sans ennemi, au plus un impact par balle', async () => {
    const r = await simulate(process.cwd(), { seed: 42 });
    expect(r.shots).toBeGreaterThan(0);
    expect(r.impacts).toBeLessThanOrEqual(r.shots);
    expect(r.kills).toBeLessThanOrEqual(Math.floor(r.impacts / 2));
  });

  // Lot 1b : les modules du monde sont nouveaux ou étendus (paramètres facultatifs, valeurs par défaut = lot 1m, prouvé par les simulations
  // « identiques au lot 1 » ci-dessus) ; tout autre fichier de js/core/ reste inchangé.
  it('js/core/ est inchangé depuis main, sauf pose.js, viewport.js, les modules du monde du lot 1b et les modules du lot 1c (color, texgen, variants) et du lot 1d (sons : synth, audio-mix, footsteps, sound-director, zombie-voice ; sound-params retiré) et du lot 2 (waves, wave-director, enemy-factory) et du lot 2b (player-stats, spread, combat, projectile) et du lot 2c (wave-splash, vhs ; synth, texgen, audio-mix, sound-director étendus) et du lot 3 (windows, siege, player-down ; nav, layout, enemy-ai, combat, pose, player-stats, audio-mix, sound-director, wave-director, enemy-factory étendus) et du lot 3a (plank-layout, hud-windows, edge-arrow ; texgen étendu) et du lot 3b (maps, map-svg, shape, fog ; layout, decor, siege, plank-layout, player-down étendus) et du lot 3c (zones, furniture-model ; maps, layout, nav, siege, wave-director, wave-splash étendus) et du lot 3e (floors, stairs, floor-transition, stair-zombies, floor-sim, floor-rules, stair-walk ; zones, maps, layout, nav, siege, spawner, wave-director, wave-splash, enemy-ai, combat, ray, projectile, player-down, sound-director étendus) et du lot 3g (releve, ecarts, ecarts-svg, visite, decisions, decor-interieur, mobilier-aspect, portes-aspect, see-through, decor-vivant) et du lot 4 (economy, money-gain, save) et du lot 3h (atelier des sons : modules nouveaux, aucun module existant modifié)', () => {
    let changed;
    try {
      changed = execSync('git diff --name-only main -- js/core', { encoding: 'utf8' }).split('\n').filter(Boolean);
    } catch {
      return; // pas de dépôt git ou de branche main (copie de travail) : rien à comparer
    }
    const allowed = ['pose', 'viewport', 'camera', 'collision', 'nav', 'decor', 'layout', 'movement', 'ray', 'projectile', 'enemy-ai', 'spawner', 'color', 'texgen', 'variants', 'synth', 'audio-mix', 'footsteps', 'sound-director', 'zombie-voice', 'sound-params', 'waves', 'wave-director', 'enemy-factory', 'combat', 'player-stats', 'spread', 'wave-splash', 'vhs', 'windows', 'siege', 'player-down', 'plank-layout', 'hud-windows', 'edge-arrow', 'maps', 'map-svg', 'shape', 'fog', 'zones', 'furniture-model', 'floors', 'stairs', 'floor-transition', 'stair-zombies', 'floor-sim', 'floor-rules', 'stair-walk', 'releve', 'ecarts', 'ecarts-svg', 'visite', 'decisions', 'decor-interieur', 'mobilier-aspect', 'portes-aspect', 'see-through', 'decor-vivant', 'economy', 'money-gain', 'save',
      // Lot 3h : atelier des sons (nouveaux fichiers seulement).
      'audio-analysis', 'synth2', 'synth2-dsp', 'synth2-sources', 'atelier-check', 'atelier-choices', 'sound-cache', 'wave-svg', 'scenes-sons',
      // Lot 3i : sons de l'atelier intégrés au jeu (modules nouveaux ; sound-director étendu, déjà listé).
      'sound-choice', 'sound-render'].map((n) => `js/core/${n}.js`); // lot 3g : relevé, écarts, visite, décisions, décor léger, aspect du mobilier ; lot 4 : économie, sauvegarde
    allowed.push('js/core/ui-mock.js'); // lot 3k : atelier de l'interface (nouveau fichier)
    allowed.push('js/core/ui-measure.js'); // lot 3k : atelier de l'interface (nouveau fichier)
    allowed.push('js/core/hud-format.js'); // lot 3l : formats du HUD intégré (nouveau fichier, pur)
    allowed.push('js/core/character-parts.js'); // lot 3j : kit de construction des personnages (nouveau fichier)
    allowed.push('js/core/pose-v2.js'); // lot 3j : poses v2 (nouveau fichier)
    allowed.push('js/core/persos-variants.js'); // lot 3j : variantes, tenues, usure, « Mes choix » (nouveau fichier)
    allowed.push('js/core/texgen-persos.js'); // lot 3j : textures des personnages (nouveau fichier)
    allowed.push('js/core/blood.js'); // lot 3j : sang (nouveau fichier)
    allowed.push('js/core/arena.js'); // lot 3j : mini-arène (nouveau fichier ; retiré au lot 9l)
    allowed.push('js/core/crowd.js'); // lot 3j : foule de la mini-arène (nouveau fichier ; retiré au lot 9l)
    allowed.push('js/core/epaves.js'); // lot 5a : épaves du décor extérieur (nouveau fichier, pur)
    allowed.push('js/core/perf-stats.js'); // lot 5b : mesure de fluidité de ?perf=1 (nouveau fichier, pur)
    allowed.push('js/core/graphics.js'); // lot 5b : préréglages graphiques (nouveau fichier, pur)
    allowed.push('js/core/lamps.js'); // lot 5k : lampes à huile et choix des lumières (nouveau fichier, pur)
    allowed.push('js/core/save-merge.js'); // lot 5o : fusion de la sauvegarde entre onglets (nouveau fichier, pur, chargé seulement avec un second onglet)
    allowed.push('js/core/menu-etat.js'); // lot 8a : état du menu principal (nouveau fichier, pur, chargé seulement en mode menu)
    allowed.push('js/core/equipement.js'); // lot 8d : objets, équipement, fusion, personnages et statistiques effectives du Personnage (nouveau fichier, pur, chargé seulement en mode menu)
    allowed.push('js/core/caisses.js'); // lot 8e : caisses mystère de la Boutique, chances et tirage à graine (nouveau fichier, pur, chargé seulement à l'onglet Boutique)
    allowed.push('js/core/ouverture.js'); // lot 8f : chronologie des ouvertures de caisses en 3D (nouveau fichier, pur, chargé seulement à la première ouverture)
    allowed.push('js/core/sons-menu.js', 'js/core/musique-menu.js'); // lot 8i : sons du menu (catalogue, choix, volumes, clic, sons d'une ouverture, états de la musique) et partition de la musique des menus : modules nouveaux, aucun module existant modifié
    allowed.push('js/core/porte-message.js', 'js/core/sons-coups.js', 'js/core/tir-traverse.js'); // lot 8j : porte fermée la plus proche (lecture seule), tirage des sons des zombies (générateur propre au son), objets traversables par les tirs (nouveaux fichiers, purs ; aucun module existant modifié)
    allowed.push('js/core/progression.js'); // lot 8h : progression v2 (zs.save.v2 : format, opérations, ZS2 et ZS1 ; nouveau fichier, pur)
    allowed.push('js/core/armes/armes.js', 'js/core/armes/atlas.js', 'js/core/armes/caisse.js', 'js/core/armes/geometrie.js', 'js/core/armes/modeles.js', 'js/core/armes/visuel.js'); // lot 9c : armes de l'atelier (géométrie, atlas, caisse d'armes, données, visuels 2D ; nouveaux fichiers purs, aucun module existant modifié)
    allowed.push('js/core/gabarit.js', 'js/core/armes/partie.js', 'js/core/armes/inventaire.js', 'js/core/armes/tenue-jeu.js', 'js/core/armes/geste.js'); // lot 9e : corps long et capsule des rampants, table des armes, armes portées, tenue en partie ; partie I : geste du rechargement (nouveaux fichiers purs)
    allowed.push('js/core/decor-epoque.js'); // lot 9h : décor extérieur d'époque (modèles, atlas généré, placement, contrôles ; nouveau fichier, pur)
    allowed.push('js/core/collisions-dessin.js'); // lot 9h (retours) : collisions de l'intérieur recalées sur le dessin (escaliers, meubles), utilisé par npm run carte (nouveau fichier, pur)
    allowed.push('js/core/armes/achat.js'); // lot 9k : achat d'armes sur la carte (caisses, achat, rachat, refus ; nouveau fichier pur)
    allowed.push('js/core/mobilier-epoque.js', 'js/core/mobilier-epoque-atlas.js'); // lot 9j : mobilier de 1942 (modèles, rectangles cibles, choix ; atlas généré ; nouveaux fichiers purs, aucun module existant modifié)
    allowed.push('js/core/cinematique/timeline.js', 'js/core/cinematique/avion.js'); // lot 14a : cinématiques (catalogue, timeline, évaluation t → état ; P-51 intact à partir de modeleAvion, sans le modifier ; nouveaux fichiers purs)
    allowed.push('js/core/interieur-epoque.js', 'js/core/lampe-coudee.js'); // lot 9i : décor intérieur d'époque (modèles, atlas, placement, chemins) et lampe coudée du joueur (nouveaux fichiers, purs)
    expect(changed.filter((f) => !allowed.includes(f))).toEqual([]);
  });
});

describe('retrait de Phaser', () => {
  const walk = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(`${dir}/${e.name}`) : [`${dir}/${e.name}`]));

  it('aucun fichier de js/, css/, data/, scripts/, jeu.html, index.html ni de la documentation de référence ne mentionne Phaser', () => {
    const files = [...walk('js'), ...walk('css'), ...walk('data'), ...walk('scripts'), ...walk('Docs/ref'), 'jeu.html', 'index.html', 'CLAUDE.md', 'package.json', 'eslint.config.js', 'playwright.config.js', 'apercu.txt'];
    for (const f of files) expect(readFileSync(f, 'utf8'), f).not.toMatch(/phaser/i);
  });

  it('plus de dépendance, de fichier vendoré ni de script Phaser', () => {
    const pkg = JSON.parse(readFileSync('package.json', 'utf8'));
    expect(Object.keys(pkg.devDependencies)).not.toContain('phaser');
    expect(pkg.scripts.vendor).toBeUndefined();
    for (const f of ['vendor/phaser.min.js', 'vendor/LICENSE-phaser.txt', 'scripts/vendor.mjs', 'js/game/scene.js']) expect(existsSync(f), f).toBe(false);
    expect(readFileSync('package-lock.json', 'utf8')).not.toMatch(/node_modules\/phaser/);
  });

  it('une seule devDependency de rendu : three, à version exacte', () => {
    const pkg = JSON.parse(readFileSync('package.json', 'utf8'));
    expect(Object.keys(pkg.devDependencies).filter((n) => /three|phaser|pixi|babylon|playcanvas/.test(n))).toEqual(['three']);
    expect(pkg.dependencies ?? {}).toEqual({});
  });
});

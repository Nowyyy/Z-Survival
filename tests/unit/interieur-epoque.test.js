// Lot 9i : intérieur d'époque, lampe coudée, Garand et caisses des ouvertures (atelier, avant le « GO 9i ») : modèles purs et déterministes, budgets,
// hauteurs, règle des tirs (dessiné sous l'arme : traversable), collisions (rectangle dessiné), choix (invalide = défaut), couleurs dérivées de jetons,
// caisse médicale sans croix rouge, placement et chemins des zombies des deux étages pour toutes les variantes ; le jeu et le menu ne chargent rien de
// tout cela avant le GO.
import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import {
  ATLAS_TAILLE, CATALOGUE, HAUTEUR_ARME, HAUTEUR_MAX, MATIERES, REGIONS, TEXTES, TYPES, atlasInterieur, budgetPlan, controlePlan, couleursEpoque, facesMurs,
  lireChoix, objet, objetsPlaces,
} from '../../js/core/interieur-epoque.js';
import { LENTILLE, PIECES_TL122, avecLampeCoudee } from '../../js/core/lampe-coudee.js';
import { BRETELLE, garandOuverture } from '../../js/menu/ouverture/garand.js';
import { CAISSE } from '../../js/menu/ouverture/modeles.js';
import { FORMES_EPOQUE, JETONS_EPOQUE, caisseGeoEpoque } from '../../js/menu/ouverture/caisses-epoque.js';
import { armeParId, lireArmes, lireChoix as lireChoixArmes, piecesArme, varianteDe } from '../../js/core/armes/armes.js';

const lire = (p) => JSON.parse(readFileSync(p, 'utf8'));
const D = 'data/game/maps/rez-de-chaussee/';
const donnees = lire('data/game/interieur-epoque.json');
const choixJson = lire('data/game/interieur-epoque-choix.json');
const placement = lire(`${D}interieur-epoque.json`);
const mondes = { rdc: lire(`${D}world.json`), etage: lire(`${D}etage.world.json`) };
const lampes = lire(`${D}lampes.world.json`).lampes;
const navCfg = lire('data/game/nav.json');
const tokens = Object.fromEntries([...readFileSync('css/tokens.css', 'utf8').matchAll(/(--[a-z0-9-]+):\s*(#[0-9a-fA-F]{6})/g)].map((m) => [m[1], m[2]]));
const code = (f) => readFileSync(f, 'utf8').split('\n').filter((l) => !l.trim().startsWith('//')).join('\n');

describe('objets de l\'intérieur', () => {
  it('toutes les variantes se construisent, déterministes, sous budget, sous 70, triangles valides', () => {
    // Retours du propriétaire (après la fusion) : + « table » (une vraie table de 1942 à la place de deux meubles), deux variantes.
    expect(TYPES).toEqual(['radio', 'telephone', 'machine', 'carte', 'brancard', 'caisseMedicale', 'casques', 'ampoules', 'table']);
    for (const type of TYPES) {
      expect(CATALOGUE[type].variantes).toHaveLength(type === 'table' ? 2 : 3);
      expect(CATALOGUE[type].variantes).toContain(CATALOGUE[type].defaut);
      for (const v of CATALOGUE[type].variantes) {
        const a = objet(type, v, { x: 10, y: 20, base: 40 });
        const b = objet(type, v, { x: 10, y: 20, base: 40 });
        expect(JSON.stringify(a.triangles)).toBe(JSON.stringify(b.triangles));
        expect(a.compte, `${type}/${v}`).toBeGreaterThan(0);
        expect(a.compte, `${type}/${v}`).toBeLessThanOrEqual(CATALOGUE[type].budget);
        expect(a.hauteur, `${type}/${v}`).toBeLessThanOrEqual(HAUTEUR_MAX);
        for (const t of a.triangles) {
          expect(MATIERES[t.mat], t.mat).toBeDefined();
          for (const p of t.p) expect(p.every(Number.isFinite)).toBe(true);
          for (const q of t.uv) expect(q.every((x) => x >= 0 && x <= 1)).toBe(true);
          expect(Math.hypot(...t.n)).toBeCloseTo(1, 2);
        }
      }
    }
  });
  it('posés sur un meuble : la hauteur du meuble devient la base ; antenne de la radio raccourcie sous 70', () => {
    const sol = objet('telephone', 'etui', { base: 0 });
    const haut = objet('telephone', 'etui', { base: 55 });
    expect(haut.hauteur - sol.hauteur).toBe(55);
    for (const v of CATALOGUE.radio.variantes) expect(objet('radio', v, { base: 55 }).hauteur).toBeLessThanOrEqual(70);
    // Les objets au sol, au mur et au plafond ignorent une base donnée.
    expect(objet('brancard', 'toile', { base: 40 }).hauteur).toBe(objet('brancard', 'toile', {}).hauteur);
  });
  it('tirs et collisions : seuls brancard et caisse médicale sont solides (rectangle dessiné), dessinés sous 43 : les tirs passent', () => {
    for (const type of TYPES) for (const v of CATALOGUE[type].variantes) {
      const o = objet(type, v, {});
      expect(o.collision, `${type}/${v}`).toBe(['brancard', 'caisseMedicale'].includes(type));
      for (const r of o.rects) {
        expect(r.hauteur).toBeLessThan(HAUTEUR_ARME);
        expect(r.tirs).toBe('passent');
        // Le rectangle couvre tout le dessin de son groupe.
        const sel = o.triangles.filter((t) => t.group === CATALOGUE[type].collision[0]);
        for (const t of sel) for (const p of t.p) {
          expect(p[0]).toBeGreaterThanOrEqual(r.x - 1e-6);
          expect(p[0]).toBeLessThanOrEqual(r.x + r.w + 1e-6);
          expect(p[2]).toBeGreaterThanOrEqual(r.y - 1e-6);
          expect(p[2]).toBeLessThanOrEqual(r.y + r.h + 1e-6);
        }
      }
    }
  });
  it('lueur : seul le verre des ampoules est lumineux (aucune lumière nouvelle)', () => {
    for (const type of TYPES) for (const v of CATALOGUE[type].variantes) expect(objet(type, v, {}).lueur > 0).toBe(type === 'ampoules');
    expect(Object.entries(MATIERES).filter(([, m]) => m.lueur).map(([k]) => k)).toEqual(['verre']);
  });
  it('cartes : face visible tournée selon le mur', () => {
    const n = (face) => objet('carte', 'grande', { face }).triangles[0].n;
    expect(n('s')[2]).toBeCloseTo(1);
    expect(n('e')[0]).toBeCloseTo(1);
    expect(n('o')[0]).toBeCloseTo(-1);
    expect(n('n')[2]).toBeCloseTo(-1);
  });
});

describe('atlas, couleurs, contenu', () => {
  const lookup = (j) => tokens[j] ?? null;
  const couleurs = couleursEpoque(donnees.couleurs, lookup);
  it('couleurs : mélanges de jetons existants de tokens.css, aucune couleur en dur', () => {
    expect(JSON.stringify(donnees.couleurs)).not.toMatch(/#[0-9a-f]{3,6}|rgb\(/i);
    for (const [cle, d] of Object.entries(donnees.couleurs)) {
      expect(tokens[d.jeton], `${cle} → ${d.jeton}`).toBeDefined();
      if (d.vers) expect(tokens[d.vers], `${cle} → ${d.vers}`).toBeDefined();
      expect(couleurs[cle]).toHaveLength(3);
    }
  });
  it('atlas déterministe de 256 px ; caisse médicale : croix blanche sur vert, jamais de rouge', () => {
    const a = atlasInterieur({ couleurs });
    const b = atlasInterieur({ couleurs });
    expect(a.width).toBe(ATLAS_TAILLE);
    expect(Buffer.from(a.data).equals(Buffer.from(b.data))).toBe(true);
    const px = (x, y) => [...a.data.slice((y * a.width + x) * 4, (y * a.width + x) * 4 + 3)];
    const r = REGIONS.medical;
    const centre = px(r.x + Math.round(r.w * 0.5), r.y + Math.round(r.h * 0.62));
    expect(centre).toEqual(couleurs['medical-blanc']);
    const fond = px(r.x + Math.round(r.w * 0.2), r.y + Math.round(r.h * 0.9));
    expect(fond[1]).toBeGreaterThan(fond[0]); // vert : plus de vert que de rouge
    for (let y = r.y; y < r.y + r.h; y += 1) for (let x = r.x; x < r.x + r.w; x += 1) {
      const [R, G, B] = px(x, y);
      expect(R > 120 && R > G * 1.6 && R > B * 1.6, `pixel rouge en ${x}, ${y}`).toBe(false);
    }
    expect(TEXTES.medical).toBe('MEDICAL');
  });
  it('textes peints génériques, aucun emblème ni symbole interdit dans les sources', () => {
    for (const f of ['js/core/interieur-epoque.js', 'js/core/lampe-coudee.js', 'js/menu/ouverture/caisses-epoque.js', 'js/menu/ouverture/garand.js', 'js/atelier-interieur/menu-epoque.js']) {
      expect(code(f)).not.toMatch(/croix-rouge|red cross|svastika|swastika|hakenkreuz|\bSS\b|Wehrmacht|Coca|Zippo|Motorola|Remington|Underwood/i);
    }
    // Retours du propriétaire : aucun texte sur les caisses d'époque (menu et 3D).
    expect(code('js/menu/ouverture/caisses-epoque.js')).not.toMatch(/fillText|strokeText/);
    expect(code('js/atelier-interieur/menu-epoque.js')).not.toMatch(/'i9-(nom|pochoir)'/);
  });
});

describe('placement et chemins des zombies (deux étages)', () => {
  const ctl = controlePlan({ mondes, lampes, doc: placement, choixJson, navCfg, toutesVariantes: true });
  it('aucun problème pour toutes les variantes de tous les objets', () => {
    expect(ctl.problemes).toEqual([]);
    // Retour du propriétaire : ampoules retirées (gardes.ampoules false : le plafond n'est pas vu) ; tous les autres objets placés.
    expect(lireChoix(choixJson).gardes.ampoules).toBe(false);
    expect(ctl.objets.some((o) => o.type === 'ampoules')).toBe(false);
    expect(ctl.objets.length).toBe(placement.objets.filter((o) => o.type !== 'ampoules').length);
    expect(new Set(ctl.objets.map((o) => o.floor))).toEqual(new Set(['rdc', 'etage']));
  });
  it('chemins depuis chaque fenêtre : aucune cellule coupée ; détour au plus de 130 unités (contourner un brancard de 128) et de 30 en moyenne', () => {
    expect(ctl.chemins.rdc).toHaveLength(7);
    expect(ctl.chemins.etage).toHaveLength(7);
    for (const l of Object.values(ctl.chemins)) for (const c of l) {
      expect(c.coupees, c.fenetre).toBe(0);
      expect(c.allongementMax, c.fenetre).toBeLessThanOrEqual(130);
      expect(c.allongementMoyen, c.fenetre).toBeLessThanOrEqual(30);
    }
  });
  it('objets « sur meuble » dans le dessus de leur meuble ; cartes contre un mur ; poste de commandement et infirmerie aux deux étages', () => {
    for (const o of ctl.objets.filter((q) => CATALOGUE[q.type].pose === 'meuble')) {
      expect(o.porteur, o.id).not.toBeNull();
      expect(o.base).toBe(o.porteur.hauteur);
    }
    const types = (f) => new Set(ctl.objets.filter((o) => o.floor === f).map((o) => o.type));
    for (const f of ['rdc', 'etage']) for (const t of ['radio', 'telephone', 'machine', 'carte', 'brancard', 'caisseMedicale']) expect(types(f).has(t), `${f} ${t}`).toBe(true);
  });
  it('tables de 1942 (retour du propriétaire) : à la place exacte de P12 et Q4 (même rectangle, même hauteur), sans collision ni tir nouveaux', () => {
    const tables = ctl.objets.filter((o) => o.type === 'table');
    expect(tables.map((o) => `${o.floor}:${o.remplace}`).sort()).toEqual(['etage:Q4', 'rdc:P12']);
    for (const o of tables) {
      const m = mondes[o.floor].obstacles.find((q) => q.id === o.remplace);
      expect(o.collision).toBe(false);
      expect(o.rects).toEqual([]);
      expect(o.hauteur).toBe(m.hauteur);
      expect(o.emprise.x).toBeGreaterThanOrEqual(m.x - 1e-6);
      expect(o.emprise.y).toBeGreaterThanOrEqual(m.y - 1e-6);
      expect(o.emprise.x + o.emprise.w).toBeLessThanOrEqual(m.x + m.w + 1e-6);
      expect(o.emprise.y + o.emprise.h).toBeLessThanOrEqual(m.y + m.h + 1e-6);
      expect(o.emprise.w).toBeGreaterThanOrEqual(m.w - 1);
      // Les objets posés dessus restent sur le même meuble (même hauteur).
      expect(ctl.objets.filter((q) => q.sur === o.remplace && q.floor === o.floor).length).toBeGreaterThan(0);
    }
    // Meuble inconnu : aucune table.
    expect(objetsPlaces({ objets: [{ id: 't', type: 'table', remplace: 'inconnu' }] }, { obstacles: { rdc: mondes.rdc.obstacles } })).toEqual([]);
  });
  it('budget du plan : au plus +2 000 triangles, un maillage par étage', () => {
    const b = budgetPlan(ctl.objets);
    expect(b.total).toBeLessThanOrEqual(2000);
    expect(b.parEtage.rdc + b.parEtage.etage).toBe(b.total);
  });
  it('un problème est bien signalé (fenêtre, interstice, meuble absent)', () => {
    const doc = { objets: [{ id: 'f', type: 'brancard', floor: 'rdc', x: 1175, y: 960 }, { id: 'm', type: 'radio', floor: 'rdc', sur: 'inconnu', x: 2000, y: 2300 }] };
    const pb = controlePlan({ mondes, lampes, doc, navCfg, toutesVariantes: false }).problemes.join(' | ');
    expect(pb).toMatch(/f trop près de la fenêtre F1/);
    expect(pb).toMatch(/m : meuble porteur absent/);
  });
  it('faces des murs : à l\'intérieur du contour', () => {
    const f = facesMurs(mondes.rdc.contour);
    expect(f[0].y).toBeGreaterThanOrEqual(900);
    expect(f[1].x).toBeLessThanOrEqual(1490);
  });
});

describe('taille des objets (retour du propriétaire : × 2)', () => {
  it('homothétie : emprise doublée ; posés depuis leur support, ampoules depuis le plafond, cartes autour de 34 ; toujours sous 70', () => {
    expect(lireChoix(choixJson).taille).toBe(2);
    expect(lireChoix(null).taille).toBe(2);
    expect(lireChoix({ taille: 9 }).taille).toBe(2);
    const a = objet('caisseMedicale', 'une', { taille: 1 });
    const b = objet('caisseMedicale', 'une', { taille: 2 });
    expect(b.emprise.w).toBeGreaterThanOrEqual(2 * a.emprise.w - 2);
    expect(b.hauteur).toBe(2 * a.hauteur);
    expect(objet('ampoules', 'fil', { taille: 2 }).hauteur).toBeGreaterThanOrEqual(69);
    expect(objet('ampoules', 'fil', { taille: 2 }).hauteur).toBeLessThanOrEqual(70);
    const carte = objet('carte', 'grande', { taille: 2 });
    const ys = carte.triangles.flatMap((t) => t.p.map((p) => p[1]));
    expect(Math.min(...ys)).toBeGreaterThanOrEqual(6);
    expect(Math.max(...ys)).toBeLessThanOrEqual(60);
    for (const type of TYPES) for (const v of CATALOGUE[type].variantes) expect(objet(type, v, { taille: 2, base: 40 }).hauteur, `${type}/${v}`).toBeLessThanOrEqual(70);
    for (const v of CATALOGUE.brancard.variantes) expect(objet('brancard', v, { taille: 2 }).rects[0].hauteur).toBeLessThan(HAUTEUR_ARME);
  });
});

describe('choix', () => {
  it('fichier de choix lu ; entrée invalide ou absente = défaut', () => {
    const c = lireChoix(choixJson);
    for (const type of TYPES) expect(CATALOGUE[type].variantes).toContain(c.variantes[type]);
    const d = lireChoix({ variantes: { radio: 'tv', carte: 42 }, gardes: { radio: 'oui' } });
    expect(d.variantes.radio).toBe(CATALOGUE.radio.defaut);
    expect(d.variantes.carte).toBe(CATALOGUE.carte.defaut);
    expect(d.gardes.radio).toBe(true);
    expect(lireChoix(null).variantes).toEqual(Object.fromEntries(TYPES.map((t) => [t, CATALOGUE[t].defaut])));
    const sansRadio = objetsPlaces(placement, { choix: { ...lireChoix(null), gardes: { ...lireChoix(null).gardes, radio: false } }, obstacles: {} });
    expect(sansRadio.some((o) => o.type === 'radio')).toBe(false);
  });
  it('choix du menu : valeurs connues', () => {
    const m = lire('data/menu/caisses-epoque-choix.json');
    // Lot 9l (décisions 15 et 16) : options « actuelles » et « fusil » retirées avec leurs modèles (avant : ['epoque', 'actuelles'], ['garand', 'fusil']).
    expect(['epoque']).toContain(m.caisses);
    expect(['garand']).toContain(m.arme);
    expect(['A', 'B']).toContain(m.histoire);
    expect(['A', 'B', 'C']).toContain(m.chargement);
  });
});

describe('lampe coudée', () => {
  const chars = lire('data/game/characters-v2.json');
  const b = chars.slots[0].variants.find((v) => v.id === 'B');
  it('frontale retirée, quatre pièces sur l\'os de la poitrine, à gauche (x > 0) et devant (z > 0), lentille lumineuse seule', () => {
    const v = avecLampeCoudee(b);
    expect(v.parts.some((p) => p.id === 'lamp' || p.id === 'lampBand')).toBe(false);
    const tl = v.parts.filter((p) => p.id.startsWith('tl'));
    expect(tl).toHaveLength(PIECES_TL122.length);
    for (const p of tl) {
      expect(p.joint).toBe('chest');
      expect(p.offset[0]).toBeGreaterThan(0);
      expect(p.offset[2]).toBeGreaterThan(0);
    }
    expect(tl.filter((p) => p.material === 'glow').map((p) => p.id)).toEqual(['tlLentille']);
    expect(v.palette.lampe).toBe('--perso-lampe');
    expect(LENTILLE.direction).toEqual([0, 0, 1]);
    // Copie : la variante d'origine ne change pas.
    expect(b.parts.some((p) => p.id === 'lamp')).toBe(true);
  });
});

describe('ouvertures : Garand et caisses d\'époque', () => {
  it('Garand au repère du fusil : détente sous la main droite (z +8), canon vers −z au niveau du fusil actuel, déterministe', () => {
    const donneesArmes = lireArmes(lire('data/armes/armes.json'));
    const v = lireChoixArmes(donneesArmes, lire('data/armes/armes-choix.json')).variantes.garand;
    const g = garandOuverture(donneesArmes, v);
    const g2 = garandOuverture(donneesArmes, v);
    expect(Buffer.from(g.positions.buffer).equals(Buffer.from(g2.positions.buffer))).toBe(true);
    expect(g.mainDroite[2]).toBeCloseTo(8, 5);
    expect(g.mainGauche[2]).toBeLessThan(-10);
    expect(g.bout[1]).toBeCloseTo(0.6, 5);
    expect(g.bout[2]).toBeLessThan(-60);
    expect(g.crosse[2]).toBeGreaterThan(30);
    expect(g.triangles).toBeLessThanOrEqual(400);
  });
  it('retours du propriétaire : bretelle remise, ses deux bouts pris dans le bois (crosse et fût), son arc à côté de l\'arme', () => {
    const donneesArmes = lireArmes(lire('data/armes/armes.json'));
    const arme = armeParId(donneesArmes, 'garand');
    const pieces = piecesArme(arme, varianteDe(arme, 'a'), 'main', { bretelle: BRETELLE });
    const sangle = pieces.find((p) => p.groupe === 'bretelle');
    expect(sangle.sections.map((q) => [q.x, q.y, q.z])).toEqual(BRETELLE.map((b) => [...b]));
    // Section du bois (crosse et fût d'une pièce, premier loft) à la profondeur z, par interpolation linéaire : le bout de la bretelle est dedans.
    const bois = pieces.find((p) => p.forme === 'loft' && p.mat === 'bois');
    const section = (z) => {
      const ss = bois.sections;
      const i = ss.findIndex((q, k) => k < ss.length - 1 && z >= q.z && z <= ss[k + 1].z);
      const [a, b] = [ss[i], ss[i + 1]];
      const u = (z - a.z) / (b.z - a.z);
      const m = (c) => a[c] + (b[c] - a[c]) * u;
      return { w: m('w'), h: m('h'), y: m('y') };
    };
    for (const [x, y, z] of [BRETELLE[0], BRETELLE.at(-1)]) {
      const s0 = section(z);
      expect(Math.abs(x), `x ${z}`).toBeLessThanOrEqual(s0.w / 2);
      expect(Math.abs(y - s0.y), `y ${z}`).toBeLessThanOrEqual(s0.h / 2);
    }
    // Entre les deux, l'arc pend sous l'arme et à côté (vu par la caméra).
    for (const [x, y] of BRETELLE.slice(1, -1)) {
      expect(x).toBeGreaterThan(30);
      expect(y).toBeLessThan(-90);
    }
    const g = garandOuverture(donneesArmes, 'a');
    expect(g.triangles).toBeLessThanOrEqual(400);
  });
  it('retour du propriétaire : le tir de l\'ouverture est celui du Garand de la partie (recette copiée à l\'identique, variante retenue)', () => {
    const tir = lire('data/menu/sons.json').sons.find((s) => s.id === 'ouv-tir');
    const d = tir.variantes.find((v) => v.id === 'D');
    expect(d.couches).toHaveLength(1);
    expect(d.couches[0].t).toBe('jeu');
    const armesSons = lire('data/game/sons-armes.json');
    expect(d.couches[0].recette).toEqual(armesSons.recettes.find((r) => r.id === `tir-garand-${armesSons.choix.garand}`));
    expect(d.dur).toBe(d.couches[0].recette.duration);
    expect(lire('data/menu/sons-choix.json').choix['ouv-tir']).toBe('D');
    // Moteur de la partie jamais importé par la synthèse du menu (fichiers du démarrage inchangés) : chargé à la demande par le calculateur et le repli.
    expect(code('js/menu/sons/synthese.js')).not.toMatch(/^import .*synth\.js/m);
    for (const f of ['js/menu/sons/calcul.js', 'js/menu/sons/moteur.js']) expect(code(f)).toMatch(/import\('\.\.\/\.\.\/core\/synth\.js'\)/);
  });
  // Lot 9l : caisseGeo (caisses d'avant 1942) retiré ; ses « ? » sont relevés dans helpers/caisses-q-lot8f.json (mêmes comparaisons qu'avant).
  it('trois caisses d\'époque : mêmes dimensions et mêmes places des « ? » que les caisses d\'avant 1942', () => {
    expect(FORMES_EPOQUE).toEqual({ militaire: 'munitions', veterans: 'cantine', tenues: 'valise' });
    const ref = lire('tests/unit/helpers/caisses-q-lot8f.json');
    for (const modele of Object.keys(FORMES_EPOQUE)) {
      const a = { haut: ref[modele].haut, q: { attributes: { position: { array: { length: ref[modele].longueur, ...ref[modele].q } } } } };
      const e = caisseGeoEpoque(modele);
      expect(e.haut).toBe(a.haut);
      expect(e.haut).toBe(CAISSE.h);
      const qa = a.q.attributes.position.array;
      const qe = e.q.attributes.position.array;
      expect(qe.length).toBe(qa.length);
      // Grand « ? » et deux petits : identiques (le « ? » du côté droit suit la poignée de corde de la caisse de munitions).
      for (let i = 0; i < 18 * 3; i += 1) expect(qe[i]).toBeCloseTo(qa[i], 5);
      for (const g of [e.corps.principal, e.corps.garniture, e.couvercle.principal, e.couvercle.garniture]) expect(g.attributes.position.count).toBeGreaterThan(0);
      expect(JETONS_EPOQUE[FORMES_EPOQUE[modele]].corps).toMatch(/^--ouv-/);
    }
  });
  it('jetons --ouv-* d\'époque déclarés dans ouvertures.css', () => {
    const css = readFileSync('css/ouvertures.css', 'utf8');
    for (const j of ['--ouv-munitions', '--ouv-corde', '--ouv-cantine', '--ouv-ferrure', '--ouv-cuir', '--ouv-sangle-cuir', '--ouv-boucle', '--ouv-arm-noyer', '--ouv-arm-phosphate', '--ouv-arm-cuir']) expect(css).toContain(`${j}:`);
  });
});

describe('modules du lot 9i dans la partie et le menu', () => {
  const fichiers = (dir) => readdirSync(dir, { recursive: true }).filter((f) => f.endsWith('.js')).map((f) => `${dir}/${f}`);
  it('la partie n\'importe que les modules purs (intérieur, lampe coudée) aux endroits prévus ; jamais l\'atelier ; le menu charge les modules 3D des ouvertures à la demande seulement', () => {
    const permis = { 'js/game/world.js': ['interieur-epoque'], 'js/game/persos-runtime.js': ['lampe-coudee'], 'js/core/decor.js': [] };
    const motif = /interieur-epoque|lampe-coudee|caisses-epoque|ouverture\/garand\.js|\.\/garand\.js|atelier-interieur/g;
    for (const f of [...fichiers('js/game'), ...fichiers('js/menu'), 'js/main.js', ...fichiers('js/core')]) {
      if (f === 'js/core/interieur-epoque.js' || f === 'js/core/lampe-coudee.js' || f.endsWith('caisses-epoque.js') || f.endsWith('ouverture/garand.js')) continue;
      const src = code(f);
      if (f.endsWith('ouverture/scene.js')) {
        expect(src).toMatch(/await import\('\.\/caisses-epoque\.js'\)/);
        expect(src).toMatch(/await import\('\.\/garand\.js'\)/);
        expect(src).not.toMatch(/^import .*(caisses-epoque|garand)/m);
        continue;
      }
      const statiques = [...src.matchAll(/^import [^;]*from '([^']+)'/gm)].map((m) => m[1]).join(' ');
      const trouves = [...new Set((statiques.match(motif) ?? []))];
      expect(trouves, f).toEqual(permis[f] ?? []);
      expect(/atelier-interieur/.test(statiques), f).toBe(false);
    }
  });
});

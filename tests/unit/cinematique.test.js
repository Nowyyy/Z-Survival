// Lot 14a — Cinématiques : catalogue, timeline du niveau 1 (js/core/cinematique/timeline.js), P-51 intact (js/core/cinematique/avion.js), et garde-fous
// « rien ne change dans le jeu » : modeleAvion et les fichiers du décor d'époque inchangés (empreintes relevées à la partie A), cinématique dormante.
import { describe, it, expect } from 'vitest';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { DUREE_PLAN_MAX, debutPlan, dureeTotale, estDebloquee, etatA, planIndexA, planPrecedent, planSuivant, sonsEntre, sonsUtilises, validerCatalogue, validerTimeline } from '../../js/core/cinematique/timeline.js';
import { BUDGET, ECHELLE_JEU, ECHELLE_PERSOS, VERRIERE_ARRIERE, avionIntact } from '../../js/core/cinematique/avion.js';
import { modeleAvion } from '../../js/core/decor-epoque.js';
import { reecrire } from '../../scripts/site/empreinte.mjs';

const lire = (f) => JSON.parse(readFileSync(f, 'utf8'));
const brut = lire('data/cinematique/niveau-1.json');
const catalogue = validerCatalogue(lire('data/cinematique/index.json'));
const lu = validerTimeline(brut);
const tl = lu.valeur;
const sha = (texte) => createHash('sha256').update(texte).digest('hex');
const gele = (o) => {
  Object.freeze(o);
  for (const v of Object.values(o)) if (v && typeof v === 'object' && !Object.isFrozen(v)) gele(v);
  return o;
};

describe('catalogue des cinématiques (data/cinematique/index.json)', () => {
  it('valide, trié par ordre ; chaque fichier existe et donne une timeline valide ; titre en clé game.* du français', () => {
    expect(catalogue.ok, catalogue.erreurs.join(' ; ')).toBe(true);
    const fr = lire('data/i18n/fr.json');
    for (const c of catalogue.valeur.cinematiques) {
      expect(validerTimeline(lire(`data/cinematique/${c.fichier}`)).ok, c.id).toBe(true);
      expect(c.titre.startsWith('game.'), c.id).toBe(true);
      expect(typeof fr[c.titre], c.titre).toBe('string');
    }
    expect(catalogue.valeur.cinematiques.map((c) => c.id)).toEqual(['niveau-1']);
    expect(catalogue.valeur.cinematiques[0]).toMatchObject({ ordre: 1, deblocage: { type: 'toujours' }, auPremierLancement: true });
  });

  it('refuse les entrées hostiles sans lever : id en double, fichier avec chemin, ordre absent, déblocage inconnu', () => {
    for (const j of [null, 3, 'x', [], {}, { schema: 1, cinematiques: [] }]) expect(validerCatalogue(j).ok).toBe(false);
    const e = { id: 'a', titre: 'game.x', fichier: 'a.json', ordre: 1, deblocage: { type: 'toujours' } };
    expect(validerCatalogue({ schema: 1, cinematiques: [e, { ...e, ordre: 2 }] }).ok).toBe(false);
    expect(validerCatalogue({ schema: 1, cinematiques: [{ ...e, fichier: '../jeu.json' }] }).ok).toBe(false);
    expect(validerCatalogue({ schema: 1, cinematiques: [{ ...e, fichier: 'b.json' }] }).ok).toBe(false);
    expect(validerCatalogue({ schema: 1, cinematiques: [{ ...e, ordre: undefined }] }).ok).toBe(false);
    expect(validerCatalogue({ schema: 1, cinematiques: [{ ...e, deblocage: { type: 'secret' } }] }).ok).toBe(false);
    expect(validerCatalogue({ schema: 1, cinematiques: [{ ...e, deblocage: { type: 'monde' } }] }).ok).toBe(false);
  });

  // Retour après la fusion dans dev : sur le site construit, la forme `${c.id}.json` de la validation recevait ?v= et tout catalogue était refusé.
  it('site construit : l\'empreinte ?v= ne réécrit dans js/core/cinematique/ que les imports (aucune comparaison faussée)', () => {
    for (const f of readdirSync('js/core/cinematique')) {
      const avant = readFileSync(`js/core/cinematique/${f}`, 'utf8').split('\n');
      const apres = reecrire(avant.join('\n'), `js/core/cinematique/${f}`, 'abcdef0', () => true).split('\n');
      // Seules les lignes d'import reçoivent l'empreinte (voulu) ; aucune autre chaîne n'est touchée.
      const touchees = avant.filter((l, i) => l !== apres[i]);
      expect(touchees.filter((l) => !/^import .* from '\.\.?\/[^']+\.js';$/.test(l)), f).toEqual([]);
    }
  });

  it('déblocage (lot 14d) : toujours, monde n, manche n ; jamais sans faits', () => {
    expect(estDebloquee({ deblocage: { type: 'toujours' } })).toBe(true);
    expect(estDebloquee({ deblocage: { type: 'monde', n: 2 } }, { monde: 1 })).toBe(false);
    expect(estDebloquee({ deblocage: { type: 'monde', n: 2 } }, { monde: 2 })).toBe(true);
    expect(estDebloquee({ deblocage: { type: 'manche', n: 10 } }, {})).toBe(false);
    expect(estDebloquee(null)).toBe(false);
  });
});

describe('timeline du niveau 1 (data/cinematique/niveau-1.json)', () => {
  it('valide ; les 12 plans du découpage dans l\'ordre, durées en données (76,5 s depuis les retours 1 : planches raccourcies), débuts cumulés', () => {
    expect(lu.ok, lu.erreurs.join(' ; ')).toBe(true);
    expect(tl.plans.map((p) => p.id)).toEqual(['p01-ciel', 'p02-cockpit', 'p03-camarade', 'p04-lutte', 'p05-crash', 'p06-sortie', 'p07-camarade-zombie', 'p08-colt', 'p09-silhouettes', 'p10-fenetre', 'p11-planches', 'p12-fin']);
    expect(tl.plans.map((p) => p.duree)).toEqual([6, 6, 5, 7, 4, 7, 7, 6, 7, 6, 5.5, 10]);
    expect(dureeTotale(tl)).toBe(76.5);
    let debut = 0;
    for (const p of tl.plans) {
      expect(p.debut, p.id).toBe(debut);
      expect(p.duree).toBeLessThanOrEqual(DUREE_PLAN_MAX);
      debut += p.duree;
    }
    // Textes : nom de chaque plan et pièces provisoires en clés dev.* du français.
    const fr = lire('data/i18n/fr.json');
    for (const p of tl.plans) for (const k of [p.nom, ...p.provisoire]) expect(typeof fr[k], k).toBe('string');
  });

  it('décors (P1) : plans 1 à 4 sur le plateau de vol, avion intact à 35 unités par mètre ; plans 5 à 12 sur la carte du jeu, avion du crash à 22', () => {
    expect(tl.plans.map((p) => p.decor)).toEqual([...Array(4).fill('vol'), ...Array(8).fill('carte')]);
    expect(tl.acteurs['avion-vol']).toMatchObject({ modele: 'avion-intact', echelle: ECHELLE_PERSOS });
    expect(tl.acteurs['avion-crash']).toMatchObject({ modele: 'avion-intact', echelle: ECHELLE_JEU });
    for (const p of tl.plans) for (const id of Object.keys(p.acteurs)) if (tl.acteurs[id].attache) expect(p.decor, `${p.id} ${id}`).toBe('vol');
  });

  it('personnages (P2) : pilote = Survivant (epoque-A, tenue standard, lampe) ; camarade = epoque-C en tenue boue, non jouable ; variantes existantes', () => {
    const recettes = lire('data/game/persos-epoque.json').variantes;
    const existe = (slot, id) => recettes.some((v) => v.slot === slot && v.id === id) || recettes.some((v) => v.id === id);
    for (const id of ['pilote', 'pilote-vol', 'pilote-arme']) expect(tl.acteurs[id]).toMatchObject({ modele: 'perso', variante: 'epoque-A', tenue: 'standard', lampe: true });
    for (const id of ['camarade', 'camarade-vol']) expect(tl.acteurs[id]).toMatchObject({ modele: 'perso', variante: 'epoque-C', tenue: 'boue' });
    for (const [id, a] of Object.entries(tl.acteurs)) if (a.modele === 'perso' || a.modele === 'zombie') expect(existe(a.modele === 'zombie' ? a.type : 'joueur', a.variante), id).toBe(true);
    const choix = lire('data/game/persos-epoque-choix.json').choix;
    expect(choix['personnage-2']).not.toBe('epoque-C'); // pas le personnage 2
  });

  it('fenêtre F4 (P5) : ouverte au plan 10 ; au plan 11 (retours 2), deux planches par geste de réparation, propre à la cinématique ; fenêtre à planches au plan 12', () => {
    const fenetres = lire('data/game/maps/rez-de-chaussee/world.json').windows.map((w) => w.id);
    expect(fenetres).toContain(tl.fenetreDefaut.id);
    expect(tl.fenetreDefaut.id).toBe('F4');
    const p10 = tl.plans[9];
    const p11 = tl.plans[10];
    expect(etatA(tl, p10.debut + 3).fenetre.planches).toBe(0);
    const planches = [0, 2, 4, 5.4].map((x) => etatA(tl, p11.debut + x).fenetre.planches);
    expect(planches).toEqual([0, 2, 4, 4]);
    expect(etatA(tl, p11.debut + 1).fenetre.reparation).toBeGreaterThan(0.4);
    expect(etatA(tl, 76).fenetre.planches).toBe(4);
  });

  it('feu de l\'épave (P4) : flammes pendant les plans 5 (après l\'impact) à 9, éteintes à la fin du plan 12 (fumée seule du jeu)', () => {
    for (const i of [5, 6, 7, 8]) expect(etatA(tl, tl.plans[i].debut + 1).feu, tl.plans[i].id).toBe(1);
    expect(etatA(tl, tl.plans[4].debut + 3).feu).toBe(1);
    expect(etatA(tl, tl.plans[4].debut + 0.5).feu).toBe(0);
    expect(etatA(tl, 80).feu).toBe(0);
  });

  it('épave du jeu (retours 1) : cachée au plan 5 jusqu\'à l\'impact (l\'avion de la cinématique arrive à sa place), montrée partout ailleurs', () => {
    const p5 = tl.plans[4];
    expect(etatA(tl, p5.debut + 0.5).epave).toBe(false);
    expect(etatA(tl, p5.debut + 1.4).epave).toBe(false);
    expect(etatA(tl, p5.debut + 2).epave).toBe(true);
    for (const p of tl.plans.filter((q) => q.id !== 'p05-crash')) expect(etatA(tl, p.debut + p.duree / 2).epave, p.id).toBe(true);
  });

  it('sorties de l\'épave (retours 1) : pilote et camarade restent au sol (aucun vol) aux plans 6 et 7', () => {
    for (const i of [5, 6]) {
      const p = tl.plans[i];
      for (let x = 0; x <= p.duree; x += 0.1) for (const a of etatA(tl, p.debut + x).acteurs) if (a.modele === 'perso') expect(a.position[2], `${p.id} ${a.id} ${x}`).toBe(0);
    }
  });

  it('figurants (P12) : au plus 8 silhouettes en Élevé, 10 en Moyen et Faible au plan 9', () => {
    const p9 = tl.plans[8];
    const silhouettes = (max) => etatA(tl, p9.debut + 4, { maxFigurants: max }).acteurs.filter((a) => a.id.startsWith('silhouette-') && a.visible).length;
    expect(tl.figurants).toEqual({ faible: 10, moyen: 10, eleve: 8 });
    expect(silhouettes(tl.figurants.eleve)).toBe(8);
    expect(silhouettes(tl.figurants.moyen)).toBe(10);
  });

  it('sons provisoires (P10) : ids de data/game/sounds.json, ou du menu (ouv-explosion, ouv-souffle) pour le crash ; tous marqués provisoires ; aucun avant 0', () => {
    const jeu = new Set(lire('data/game/sounds.json').sounds.map((s) => s.id));
    const menu = new Set(lire('data/menu/sons.json').sons.map((s) => s.id));
    for (const s of sonsUtilises(tl)) expect(s.source === 'menu' ? menu.has(s.son) : jeu.has(s.son), `${s.source}:${s.son}`).toBe(true);
    expect(sonsUtilises(tl).filter((s) => s.source === 'menu').map((s) => s.son).sort()).toEqual(['ouv-explosion', 'ouv-souffle']);
    const tous = sonsEntre(tl, -1, 80);
    expect(tous.length).toBeGreaterThan(20);
    expect(tous.every((s) => s.provisoire === true)).toBe(true);
    expect(tous.map((s) => s.t)).toEqual([...tous.map((s) => s.t)].sort((a, b) => a - b));
    expect(sonsEntre(tl, 0, 0)).toEqual([]);
    expect(sonsEntre(tl, -1, 0).map((s) => s.son)).toEqual(['ambiance-vent']);
    // ]t0, t1] : découpe sans double ni oubli.
    const morceaux = [];
    for (let x = -1; x < 80; x += 0.37) morceaux.push(...sonsEntre(tl, x, Math.min(80, x + 0.37)));
    expect(morceaux.length).toBe(tous.length);
  });
});

describe('évaluation pure t → état', () => {
  it('déterministe : même t → même état, quel que soit l\'ordre des appels ; ne modifie pas la timeline', () => {
    const fige = gele(structuredClone(tl));
    const temps = [0, 3.3, 11.9, 20.2, 24.7, 33, 41.5, 45.2, 52, 58.6, 66.1, 75, 80];
    const a = temps.map((x) => etatA(fige, x));
    const b = [...temps].reverse().map((x) => etatA(fige, x)).reverse();
    expect(b).toEqual(a);
    expect(etatA(fige, 12.5)).toEqual(etatA(tl, 12.5));
  });

  it('plan au temps t, navigation entre plans (précédent : début du plan, puis plan d\'avant ; suivant ; bornes)', () => {
    expect(planIndexA(tl, -5)).toBe(0);
    expect(planIndexA(tl, 6)).toBe(1);
    expect(planIndexA(tl, 80)).toBe(11);
    expect(planIndexA(tl, 76.5)).toBe(11);
    expect(planIndexA(tl, Number.NaN)).toBe(0);
    expect(planSuivant(tl, 0)).toBe(6);
    expect(planSuivant(tl, 75)).toBe(76.5);
    expect(planPrecedent(tl, 14)).toBe(12);
    expect(planPrecedent(tl, 12.2)).toBe(6);
    expect(planPrecedent(tl, 0.1)).toBe(0);
    expect(debutPlan(tl, 4)).toBe(24);
    expect(debutPlan(tl, 99)).toBe(66.5);
  });

  it('acteurs : seuls ceux du plan ; personnages attachés à l\'avion au plateau de vol ; Colt ramassé au plan 8 (le pilote armé le remplace)', () => {
    const ids = (x) => etatA(tl, x).acteurs.filter((a) => a.visible).map((a) => a.id).sort();
    expect(ids(3)).toEqual(['avion-vol', 'camarade-vol', 'pilote-vol']);
    expect(ids(30)).toEqual(['colt', 'pilote']);
    expect(ids(42 + 1)).toEqual(['camarade', 'colt', 'pilote']);
    expect(ids(42 + 4)).toEqual(['camarade', 'pilote-arme']);
    const p = etatA(tl, 58).acteurs.find((a) => a.id === 'pilote-arme');
    expect(p.pose).toBe('marche');
    expect(p.position[0]).toBeGreaterThan(1612);
  });

  it('phase continue : une vitesse fait avancer la phase sans saut aux clés qui ne la redonnent pas ; sans vitesse, interpolée', () => {
    const avance = [10, 10.5, 11].map((x) => etatA(tl, x).acteurs.find((a) => a.id === 'pilote-vol').phase);
    expect(avance[1] - avance[0]).toBeCloseTo(0.15, 5);
    expect(avance[2] - avance[1]).toBeCloseTo(0.15, 5);
    const relevage = etatA(tl, 42 + 2.8).acteurs.find((a) => a.id === 'pilote-arme');
    expect(relevage.pose).toBe('relevage');
    expect(relevage.phase).toBeCloseTo(0.5, 5);
  });

  it('mouvement réduit : aucune secousse ; un mouvement de caméra rapide devient une coupe franche', () => {
    const p3 = tl.plans[2];
    const normal = etatA(tl, p3.debut + 4);
    const reduit = etatA(tl, p3.debut + 4, { reduit: true });
    expect(normal.camera.position).not.toEqual(reduit.camera.position);
    const rapide = validerTimeline({
      schema: 1, id: 'essai', acteurs: {}, reduit: { vitesseMax: 100, angleMax: 60 },
      plans: [{ id: 'p01-a', nom: 'dev.x', duree: 2, decor: 'carte', cameras: [{ t: 0, position: [0, 0, 10], cible: [100, 0, 0], focale: 35 }, { t: 1, position: [500, 0, 10], cible: [600, 0, 0], focale: 35 }] }],
    }).valeur;
    expect(etatA(rapide, 0.5).camera.position[0]).toBe(250);
    expect(etatA(rapide, 0.5, { reduit: true }).camera.position[0]).toBe(0);
    expect(etatA(rapide, 1.5, { reduit: true }).camera.position[0]).toBe(500);
  });

  it('données hostiles : aucune exception, refus motivé', () => {
    for (const j of [null, 1, 'x', [], {}, { schema: 1, id: 'a', acteurs: {}, plans: [{}] }]) {
      const r = validerTimeline(j);
      expect(r.ok).toBe(false);
      expect(r.erreurs.length).toBeGreaterThan(0);
    }
    const pose = structuredClone(brut);
    pose.plans[0].acteurs['pilote-vol'][0].pose = 'danse';
    expect(validerTimeline(pose).erreurs.join()).toMatch(/pose inconnue/);
    const desordre = structuredClone(brut);
    desordre.plans[0].cameras.reverse();
    expect(validerTimeline(desordre).ok).toBe(false);
    expect(etatA(null, 3)).toBe(null);
  });
});

describe('P-51 intact (js/core/cinematique/avion.js), à partir de modeleAvion sans le modifier', () => {
  const a = avionIntact();
  const parts = new Set(a.corps.map((t) => t.part));
  it('sans aile arrachée ni hélice tordue ; aile gauche entière (miroir de l\'aile droite) ; marquages du jeu gardés', () => {
    for (const p of ['moignon-g', 'pale-1a', 'pale-4b']) expect(parts.has(p), p).toBe(false);
    for (const p of ['fuselage-1', 'fuselage-4', 'verriere', 'aile-d', 'aile-g', 'derive', 'stab-g', 'stab-d', 'etoile-aile', 'etoile-flanc', 'numero']) expect(parts.has(p), p).toBe(true);
    const z = (id) => a.corps.filter((t) => t.part === id).flatMap((t) => t.p.map((q) => q[2]));
    expect(Math.min(...z('aile-g'))).toBeCloseTo(-Math.max(...z('aile-d')), 3);
    expect(a.corps.filter((t) => t.part === 'aile-g').length).toBe(a.corps.filter((t) => t.part === 'aile-d').length);
  });

  it('en vol : aucune coupe au sol (écope entière sous le ventre) ; verrière allongée de −1,6 à 1,0 m ; deux sièges ; hélice droite et disque', () => {
    const m = (v) => v / ECHELLE_PERSOS;
    expect(Math.min(...a.corps.flatMap((t) => t.p.map((q) => q[1])))).toBeLessThan(0);
    const xs = a.corps.filter((t) => t.part === 'verriere').flatMap((t) => t.p.map((q) => m(q[0])));
    expect(Math.min(...xs)).toBeCloseTo(VERRIERE_ARRIERE, 3);
    expect(Math.max(...xs)).toBeCloseTo(1.0, 3);
    for (const p of ['siege-pilote-assise', 'siege-arriere-assise', 'siege-arriere-dossier', 'tableau-de-bord', 'manche']) expect(parts.has(p), p).toBe(true);
    expect(a.helice.pales.length).toBe(48);
    expect(new Set(a.helice.pales.map((t) => t.part)).size).toBe(4);
    expect(a.helice.disque.length).toBeGreaterThan(0);
    expect(a.places.arriere[0]).toBeLessThan(a.places.pilote[0]);
  });

  it('budgets : extérieur ≤ 700 triangles, avec le cockpit ≤ 1 500 ; échelle 35 (vol) et 22 (crash, épave du jeu)', () => {
    expect(a.stats.exterieur).toBeLessThanOrEqual(BUDGET.exterieur);
    expect(a.stats.total).toBeLessThanOrEqual(BUDGET.cockpit);
    const b = avionIntact({ echelle: ECHELLE_JEU, cockpit: false });
    expect(b.stats.cockpit).toBe(0);
    const span = (x) => Math.max(...x.corps.flatMap((t) => t.p.map((q) => q[2])));
    expect(span(a) / span(b)).toBeCloseTo(ECHELLE_PERSOS / ECHELLE_JEU, 2);
    expect(avionIntact()).toEqual(a); // déterministe
  });
});

describe('rien ne change dans le jeu', () => {
  // Empreintes relevées à la partie A (Docs/ref/cinematique.md) : modeleAvion et les fichiers du décor d'époque ne sont jamais modifiés par les
  // lots 14a à 14e (l'épave de la carte ne change pas). Un changement voulu par le propriétaire ailleurs se reporte ici avec son accord.
  it('modeleAvion et les fichiers du décor d\'époque sont inchangés', () => {
    expect(sha(JSON.stringify(modeleAvion('p51')))).toBe('c6b71612a8acd862adfdf9920c2bccf231e743f6e9ff3abada62480656837caa');
    const fichiers = {
      'js/core/decor-epoque.js': 'b86715109f500ea7b719bde4b0cf1bdd26f8ac6ed723b5c6fa58ceb5f0f57d75',
      'data/game/decor-epoque.json': '32d818c55d6962f29e5160bf4c6308ff9be04ac3673847356410ddd3bfb11381',
      'data/game/decor-epoque-choix.json': '4fff6ddfde7fb9d825c362fcb5e06fb5998e9ff21123a854ff197681fa4f22e6',
      'data/game/decor.json': 'c1a8eafe03fbc42b8e6b2ded3164dffb1ca41b716bcf6d65535f3fa5b9e3d440',
      'data/game/maps/rez-de-chaussee/decor.json': 'c26ad83d7bf70d7656124766d122b4946506188c7e0fe60fc6069e6ce173c1eb',
      'data/game/maps/rez-de-chaussee/decor-epoque.json': 'fa2ba10db18e7d96fe250759151f6d86a1c67bcf14a1f728e40f38eb94301671',
    };
    for (const [f, h] of Object.entries(fichiers)) expect(sha(readFileSync(f)), f).toBe(h);
  });

  it('cinématique dormante : ni jeu.html, ni le menu, ni le jeu, ni la sauvegarde ne la chargent', () => {
    const walk = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(`${dir}/${e.name}`) : [`${dir}/${e.name}`]));
    const fichiers = ['jeu.html', 'index.html', ...walk('js/menu'), ...walk('js/game'), ...walk('js/save')].filter((f) => /\.(js|html)$/.test(f));
    for (const f of fichiers) expect(readFileSync(f, 'utf8'), f).not.toMatch(/cinematique/i);
  });
});

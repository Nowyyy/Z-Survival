import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { readFileSync } from 'node:fs';
import { CHAMPS_STOCKES, defaultProgression, serialiser, soldeDiamants } from '../../js/core/progression.js';
import { nomsDuCode, waitReady } from './helpers.js';

// Lot 8k (Docs/ref/economie.md) : diamants (lot 9a) en partie (porte ouverte, paliers, premier monde, partie du jour), écrits dans zs.save.v2 ;
// affichages (fin de manche, pause, E2-7, en-tête du menu). 667 × 375, step() et les hooks de ?test=1 (aucune durée réelle attendue) ; &store=local :
// vrai localStorage (les adresses de gain n'ont aucun paramètre d'essai, sinon la sauvegarde est en lecture seule).
const load = (name) => JSON.parse(readFileSync(`data/game/${name}.json`, 'utf8'));
const params = { save: load('save'), economy: load('economy'), stats: load('player-stats') };
const KEY = params.save.v2.storageKey;
const SIZE = { width: 667, height: 375 };
const LOCAL = '/jeu.html?test=1&store=local&seed=1';
const state = (page) => page.evaluate(() => window.__zs.getState());
const step = (page, seconds) => page.evaluate((s) => window.__zs.step(s), seconds);
const storedJson = async (page) => nomsDuCode(JSON.parse(await page.evaluate((k) => localStorage.getItem(k), KEY) ?? 'null')); // lot 9b : noms du code
// Lot 9l (fusion C, reprise de monnaies-9a.spec.js) : couleurs des monnaies lues dans tokens.css.
const NNBSP = String.fromCharCode(0x202f);
const fmt = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, NNBSP);
const TOKENS = readFileSync('css/tokens.css', 'utf8');
const rgb = (nom) => { const h = TOKENS.match(new RegExp(`${nom}:\\s*(#[0-9a-f]{6})`, 'i'))[1]; return `rgb(${parseInt(h.slice(1, 3), 16)}, ${parseInt(h.slice(3, 5), 16)}, ${parseInt(h.slice(5, 7), 16)})`; };
const BRONZE = rgb('--color-money-medaille');
const GEMME = rgb('--color-money-blue');
const couleur = (loc) => loc.evaluate((n) => getComputedStyle(n).color);
const externes = (page, baseURL) => {
  const liste = [];
  page.on('request', (r) => {
    const u = r.url();
    if (!u.startsWith(baseURL) && !u.startsWith('data:') && !u.startsWith('blob:')) liste.push(u);
  });
  return liste;
};

async function open(page, url = LOCAL) {
  await page.setViewportSize(SIZE);
  await page.goto(url);
  await waitReady(page);
  await page.evaluate(() => { window.requestAnimationFrame = () => 0; });
  await page.evaluate(() => new Promise((resolve) => setTimeout(resolve, 150)));
  await page.evaluate(() => { window.__zs.step(0.05); });
}
// Manche n démarrée, terminée par le hook, puis pas de jeu jusqu'à l'ouverture de la porte 1 (après la manche 10) ; renvoie l'état.
async function jusquAPorte(page) {
  await page.evaluate(() => window.__zs.startWave(10));
  await step(page, 3.2);
  await page.evaluate(() => window.__zs.skipWave());
  for (let i = 0; i < 80; i += 1) {
    await step(page, 0.25);
    const s = await state(page);
    if (s.zones.doors.some((d) => d.open)) return s;
  }
  return state(page);
}

test.describe('diamants en partie (lot 8k)', () => {
  // Retour du propriétaire après le lot 9a : affichées aussitôt, écrites à la fin de la partie (mort, monde) ; avant : écrites aussitôt.
  test('porte ouverte : +10 affichés aussitôt sous les médailles, écrits à la fin de la partie (mort), gardés ensuite après la fermeture de l\'onglet ; aucune requête externe', async ({ page, context, baseURL }) => {
    test.setTimeout(150_000);
    const ext = externes(page, baseURL);
    await page.addInitScript(() => {
      window.__ecritures = [];
      const set = Storage.prototype.setItem;
      // Garantie 9 : durée de chaque écriture du stockage (la seule chose que le gain de diamants ajoute à une image).
      Storage.prototype.setItem = function (k, v) { const t0 = performance.now(); const r = set.call(this, k, v); window.__ecritures.push({ k, ms: performance.now() - t0 }); return r; };
    });
    await open(page);
    const s = await jusquAPorte(page);
    expect(s.zones.doors.filter((d) => d.open).length).toBe(1);
    const m = s.save.diamants;
    expect(m.run.portes).toBe(10);
    const ecrit = await storedJson(page);
    // Retour après le lot 9a : rien d'écrit pendant la partie (avant : le solde écrit contenait déjà la porte et les paliers 5 et 10).
    expect(soldeDiamants(ecrit)).toBe(0);
    expect(m.run.total).toBe(10 + 2 * params.economy.diamantPalier);
    expect(m.solde).toBe(m.run.total);
    // Affichage en partie : gemme (lot 9a) puis « solde (+gain) », dans un bloc à part, sous celui des médailles (jamais par-dessus).
    const bloc = page.locator('#hud-diamants-manche');
    await expect(bloc).toBeVisible();
    // Paliers 5 et 10 (fin de la manche 10) puis la porte, à moins de 4 s de jeu : les deux gains s'additionnent dans le même bloc.
    await expect(bloc).toContainText(`${m.solde} (+${m.run.total})`);
    await expect(bloc.locator('svg.hud-gem')).toHaveCount(1); // lot 9a : les gains des portes et paliers sont les diamants : gemme (avant : médaille)
    const medailles = page.locator('#hud-medailles-manche');
    if (await medailles.isVisible()) {
      const [a, b] = await Promise.all([medailles.boundingBox(), bloc.boundingBox()]);
      expect(b.y).toBeGreaterThanOrEqual(a.y + a.height - 0.5);
    }
    // Garantie 9 : chaque écriture du stockage sous 50 ms (émulation, valeur relative : la mesure réelle est au bilan).
    const durees = await page.evaluate(() => window.__ecritures.filter((e) => e.k === 'zs.save.v2').map((e) => e.ms));
    expect(durees.length).toBeGreaterThan(0);
    expect(Math.max(...durees)).toBeLessThan(50);
    // Fin de la partie (mort) : porte, paliers et partie du jour écrits ; onglet fermé ensuite : tout est gardé.
    await page.evaluate(() => { const zs = window.__zs; zs.setChutes(0); zs.downPlayer(); zs.step(0.3); });
    await page.close();
    const autre = await context.newPage();
    await autre.goto('/sauvegarde.html');
    const relu = await storedJson(autre);
    expect(soldeDiamants(relu)).toBe(m.run.total + params.economy.diamantJour);
    expect(relu.paliers.histoire.batiment).toBe(10);
    expect(ext).toEqual([]);
  });

  // Lot 9l (fusion C) : ce test reprend « porte ouverte … écran de fin » de monnaies-9a.spec.js (même partie jusqu'à la porte puis la mort) : bloc des
  // diamants sous la vague, soldes et gains de la fin en médailles (bronze) et diamants (gemme), bonus du jour, seconde partie sans bonus.
  test('pause : solde des médailles puis des diamants (icône puis montant, « Diamants : » pour les lecteurs d\'écran) ; porte ouverte : gemme bleue et « (+gain) » des diamants ; E2-7 : « Solde médailles » (médaille) puis « Solde diamants » (gemme), gains, bonus du jour, absent à la seconde partie du jour ; axe', async ({ page }) => {
    test.setTimeout(150_000);
    await open(page);
    const porte = await jusquAPorte(page);
    expect(porte.zones.doors.filter((d) => d.open).length).toBe(1);
    const bloc = page.locator('#hud-diamants-manche');
    await expect(bloc).toBeVisible();
    await expect(bloc.locator('svg.hud-gem')).toHaveCount(1);
    await expect(bloc.locator('svg.hud-medaille')).toHaveCount(0);
    expect(await couleur(bloc)).toBe(GEMME);
    await expect(bloc).toContainText(`(+${porte.save.diamants.run.total})`);
    await page.locator('#btn-pause').click();
    const pause = page.locator('#pause-balance');
    await expect(pause).toBeVisible();
    const total = (await state(page)).save.diamants.solde;
    await expect(page.locator('#pause-diamants-text')).toHaveText(String(total));
    await expect(pause.locator('.pause-diamants .sr-only')).toHaveText('Diamants :'); // lot 9a (avant : « Médailles : »)
    await expect(pause.locator('.pause-diamants svg.hud-gem')).toHaveCount(1); // lot 9a : gemme (avant : médaille)
    await page.locator('#btn-resume').click();
    await page.evaluate(() => { window.__zs.killAll(); window.__zs.setChutes(0); window.__zs.downPlayer(); });
    await step(page, 0.3);
    await expect(page.locator('#end-panel')).toBeVisible();
    // Retour du propriétaire après le lot 8k : « Solde diamants : N » (lot 9a) puis la gemme et « +gain » (gain de la partie ; plus de ligne des sources).
    await expect(page.locator('#end-diamants-text')).toHaveText(`+${total + params.economy.diamantJour}`);
    await expect(page.locator('#end-diamants-solde-text')).toHaveText(`Solde diamants : ${total + params.economy.diamantJour}`); // lot 9a (avant : « Solde médailles »)
    await expect(page.locator('#end-diamants-sources')).toHaveCount(0);
    const fin = await state(page);
    await expect(page.locator('#end-balance-text')).toHaveText(`Solde médailles : ${fmt(fin.save.medailles.solde)}`);
    await expect(page.locator('#end-balance svg.hud-medaille')).toHaveCount(1);
    await expect(page.locator('#end-medailles-text')).toHaveText(`+${fmt(fin.save.medailles.run)}`);
    await expect(page.locator('#end-diamants-solde svg.hud-gem')).toHaveCount(1);
    expect([await couleur(page.locator('#end-balance')), await couleur(page.locator('#end-diamants-solde'))]).toEqual([BRONZE, GEMME]);
    // Retour du propriétaire après le lot 9a : dans la place libre sous les diamants, le bonus de la première partie du jour (compris dans le gain).
    await expect(page.locator('#end-jour')).toBeVisible();
    await expect(page.locator('#end-jour-text')).toHaveText(`Bonus du jour obtenu : +${params.economy.diamantJour}`);
    await expect(page.locator('#end-jour svg.hud-gem')).toHaveCount(1);
    expect(await couleur(page.locator('#end-jour'))).toBe(GEMME);
    expect((await state(page)).save.diamants.run).toMatchObject({ portes: 10, paliers: 100, jour: params.economy.diamantJour });
    expect(soldeDiamants(await storedJson(page))).toBe(total + params.economy.diamantJour);
    const axe = await new AxeBuilder({ page }).include('#end-panel').analyze();
    expect(axe.violations).toEqual([]);
    // Dans l'écran à 667 × 375, sans chevauchement des lignes de la colonne de gauche.
    const boites = await page.locator('#end-panel .facts-col:first-child > p:not([hidden])').evaluateAll((ns) => ns.map((n) => n.getBoundingClientRect().toJSON()));
    for (let i = 1; i < boites.length; i += 1) expect(boites[i].top).toBeGreaterThanOrEqual(boites[i - 1].bottom - 0.5);
    for (const b of boites) expect(b.bottom).toBeLessThanOrEqual(SIZE.height);
      // Seconde partie du même jour : plus de bonus, plus de ligne.
    await page.locator('#btn-replay').click();
    await expect(page.locator('#end-panel')).toBeHidden();
    await step(page, 3.2);
    await page.evaluate(() => window.__zs.skipWave());
    await step(page, 0.3);
    await page.evaluate(() => { const zs = window.__zs; zs.setChutes(0); zs.downPlayer(); zs.step(0.3); });
    await expect(page.locator('#end-panel')).toBeVisible();
    await expect(page.locator('#end-jour')).toBeHidden();
  });

  test('mode essai (?wave=11) : la porte affiche ses diamants, rien n\'est écrit', async ({ page }) => {
    test.setTimeout(120_000);
    await page.addInitScript(() => {
      window.__ecritures = [];
      const set = Storage.prototype.setItem;
      Storage.prototype.setItem = function (k, v) { window.__ecritures.push(k); return set.call(this, k, v); };
    });
    await open(page, '/jeu.html?test=1&store=local&seed=1&wave=10');
    await step(page, 3.2);
    await page.evaluate(() => window.__zs.skipWave());
    for (let i = 0; i < 80 && !(await state(page)).zones.doors.some((d) => d.open); i += 1) await step(page, 0.25);
    expect((await state(page)).save.diamants.run.portes).toBe(10);
    expect(await page.evaluate(() => window.__ecritures.filter((k) => k === 'zs.save.v2'))).toEqual([]);
  });
});

test.describe('en-tête du menu (lot 8k)', () => {
  for (const [nom, size] of [['932 × 430', { width: 932, height: 430 }], ['667 × 375', SIZE]]) {
    test(`${nom} : solde des médailles puis des diamants (« Médailles : N », « Diamants : N »), dans l'en-tête, sans chevauchement ; axe`, async ({ page }) => {
      test.setTimeout(120_000);
      const save = serialiser({ ...defaultProgression(), medailles: { gagne: 1234, depense: 0 }, diamants: { gagne: 2050, depense: 600, jour: 0 } });
      await page.addInitScript(([k, v]) => {
        if (!sessionStorage.getItem('zs.test.pose')) {
          sessionStorage.setItem('zs.test.pose', '1');
          localStorage.setItem(k, v);
        }
      }, [KEY, JSON.stringify(save)]);
      await page.setViewportSize(size);
      await page.goto('/jeu.html?test=1&menu=1&seed=1&store=local');
      await expect(page.locator('#menu-jouer')).toBeVisible({ timeout: 60_000 });
      await page.waitForFunction(() => window.__zsMenu?.etat()?.menu !== null && !document.getElementById('e7'));
      const nbsp = String.fromCharCode(0x202f);
      await expect(page.locator('#menu-solde-texte')).toHaveText(`1${nbsp}234`);
      await expect(page.locator('#menu-diamants-texte')).toHaveText(`1${nbsp}450`);
      await expect(page.locator('#menu-diamants')).toContainText(`Diamants : 1${nbsp}450`); // lot 9a (avant : « Médailles »)
      await expect(page.locator('#menu-diamants svg')).toHaveCount(1);
      const b = await page.evaluate(() => Object.fromEntries(['#menu-solde', '#menu-diamants', '#menu-plein-ecran', '#menu-trois-barres', '.menu-bandeau'].map((s) => [s, document.querySelector(s)?.getBoundingClientRect().toJSON() ?? null])));
      expect(b['#menu-solde'].right).toBeLessThanOrEqual(b['#menu-diamants'].left + 0.5);
      expect(b['#menu-diamants'].right).toBeLessThanOrEqual((b['#menu-plein-ecran']?.width ? b['#menu-plein-ecran'] : b['#menu-trois-barres']).left + 0.5);
      expect(b['#menu-diamants'].right).toBeLessThanOrEqual(size.width);
      const axe = await new AxeBuilder({ page }).include('#menu-diamants').analyze();
      expect(axe.violations).toEqual([]);
    });
  }
});

test.describe('paliers et aucun crédit rétroactif (lot 8k, partie C)', () => {
  // Manche 5 démarrée puis terminée par le hook : palier 5 (premier franchissement) ; renvoie la progression écrite.
  // Retour du propriétaire après le lot 9a : la partie finit par la mort pour que ses gains soient écrits (avant : écrits à la fin de la manche) ;
  // la première fin de partie du jour ajoute la partie du jour.
  async function palier5(page) {
    await page.evaluate(() => window.__zs.startWave(5));
    await step(page, 3.2);
    await page.evaluate(() => window.__zs.skipWave());
    await step(page, 0.3);
    await page.evaluate(() => { const zs = window.__zs; zs.setChutes(0); zs.downPlayer(); zs.step(0.3); });
    return storedJson(page);
  }
  const JOUR = params.economy.diamantJour;

  test('palier 5 crédité une fois (+50, écrit à la fin de la partie) ; une nouvelle partie qui le refranchit ne rapporte plus rien', async ({ page }) => {
    test.setTimeout(150_000);
    await open(page);
    const a = await palier5(page);
    expect(soldeDiamants(a)).toBe(params.economy.diamantPalier + JOUR);
    expect(a.paliers).toEqual({ histoire: { batiment: 5 }, infini: {} });
    await open(page); // nouvelle partie (page rechargée), même stockage
    const b = await palier5(page);
    expect(soldeDiamants(b)).toBe(params.economy.diamantPalier + JOUR); // ni palier ni partie du jour une seconde fois
    expect((await state(page)).save.diamants.run.paliers).toBe(0);
  });

  test('sauvegarde v2 préparée d\'avant le lot (records 40, monde terminé) : 0 diamant au menu et en partie, rien écrit au chargement ; le premier palier franchi ensuite rapporte', async ({ page }) => {
    test.setTimeout(150_000);
    const avant = { ...serialiser(defaultProgression()), [CHAMPS_STOCKES.medailles]: { gagne: 900, depense: 0 }, records: { histoire: { batiment: 40 }, infini: { batiment: 61 } }, mondes: ['batiment'] };
    for (const k of [CHAMPS_STOCKES.diamants, 'paliers', 'mondesFinis', 'pitie']) delete avant[k]; // lot 9b : champs stockés
    const texte = JSON.stringify(avant);
    await page.addInitScript(([k, v]) => {
      if (!sessionStorage.getItem('zs.test.pose')) {
        sessionStorage.setItem('zs.test.pose', '1');
        localStorage.setItem(k, v);
      }
      window.__ecritures = [];
      const set = Storage.prototype.setItem;
      Storage.prototype.setItem = function (cle, val) { window.__ecritures.push(cle); return set.call(this, cle, val); };
    }, [KEY, texte]);
    await page.setViewportSize(SIZE);
    await page.goto('/jeu.html?test=1&menu=1&seed=1&store=local');
    await expect(page.locator('#menu-jouer')).toBeVisible({ timeout: 60_000 });
    await page.waitForFunction(() => window.__zsMenu?.etat()?.menu !== null && !document.getElementById('e7'));
    await expect(page.locator('#menu-diamants-texte')).toHaveText('0');
    expect(await page.evaluate((k) => localStorage.getItem(k), KEY)).toBe(texte);
    await open(page);
    expect((await state(page)).save.diamants.solde).toBe(0);
    expect(await page.evaluate((k) => localStorage.getItem(k), KEY)).toBe(texte);
    expect(await page.evaluate(() => window.__ecritures.filter((k) => k === 'zs.save.v2'))).toEqual([]);
    const apres = await palier5(page);
    expect(soldeDiamants(apres)).toBe(params.economy.diamantPalier + JOUR);
    expect(apres.records.histoire.batiment).toBe(40);
  });

  test('deux onglets réels franchissent le palier 5 : crédité une seule fois', async ({ page, context }) => {
    test.setTimeout(150_000);
    await open(page);
    const other = await context.newPage();
    await open(other);
    for (const p of [page, other]) await p.evaluate(() => window.__zs.startWave(5));
    for (const p of [page, other]) await step(p, 3.2);
    for (const p of [page, other]) await p.evaluate(() => window.__zs.skipWave());
    for (const p of [page, other]) await step(p, 0.3);
    for (const p of [page, other]) await p.evaluate(() => { const zs = window.__zs; zs.setChutes(0); zs.downPlayer(); zs.step(0.3); }); // retour après le lot 9a
    await expect.poll(async () => soldeDiamants(await storedJson(other)), { timeout: 5_000 }).toBe(params.economy.diamantPalier + JOUR);
    await expect.poll(async () => soldeDiamants(await storedJson(page))).toBe(params.economy.diamantPalier + JOUR);
    expect((await storedJson(page)).paliers.histoire.batiment).toBe(5);
    expect((await storedJson(page)).medailles.gagne).toBe(2 * 30); // les deux manches 5 (renforcées) rapportent leurs médailles : opérations distinctes
  });
});

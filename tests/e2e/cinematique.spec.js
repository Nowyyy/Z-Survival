import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

// Lot 14a : page technique des cinématiques (cinematique.html, animatique du niveau 1). ?test=1 : window.__zsCine (état, aller à un temps donné).
// Les 12 plans s'affichent sans erreur, sous les budgets (400 appels, 60 000 triangles) ; aucune requête externe ; aucune écriture ; axe sans violation.
const BRUIT = /GL Driver Message|willReadFrequently|GPU stall/;
// Téléphone en paysage (667 × 375) : la taille des tests du jeu (rendu logiciel plus rapide) et celle visée par la page.
test.use({ viewport: { width: 667, height: 375 } });

async function ouvrir(page, baseURL, suivi, adresse = '/cinematique.html?test=1') {
  page.on('request', (r) => !r.url().startsWith(baseURL) && !r.url().startsWith('data:') && !r.url().startsWith('blob:') && suivi.externes.push(r.url()));
  page.on('console', (m) => ['error', 'warning'].includes(m.type()) && !BRUIT.test(m.text()) && suivi.problemes.push(m.text()));
  page.on('pageerror', (e) => suivi.problemes.push(e.message));
  page.on('response', (r) => r.status() >= 400 && suivi.problemes.push(`${r.status()} ${r.url()}`));
  await page.addInitScript(() => {
    window.__ecritures = 0;
    for (const m of ['setItem', 'removeItem', 'clear']) {
      const natif = Storage.prototype[m];
      Storage.prototype[m] = function ecrire(...args) {
        window.__ecritures += 1;
        return natif.apply(this, args);
      };
    }
  });
  await page.goto(adresse);
  await expect(page.locator('#app')).toBeVisible();
  await page.waitForFunction(() => window.__zsCine?.getState?.().pret === true || window.__zsCine?.getState?.().erreur, null, { timeout: 90_000 });
}

test('cinématique du niveau 1 : la page s\'ouvre, ?test=1 va à un temps donné, les 12 plans s\'affichent sans erreur sous les budgets', async ({ page, baseURL }) => {
  test.setTimeout(180_000);
  const suivi = { externes: [], problemes: [] };
  await ouvrir(page, baseURL, suivi);
  const depart = await page.evaluate(() => window.__zsCine.getState());
  expect(depart.erreur).toBe(null);
  expect(depart.pret).toBe(true);
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex');
  expect(depart.duree).toBe(76.5);
  expect(depart.plans).toHaveLength(12);
  expect(depart.lecture).toBe(false);
  for (const [i, p] of depart.plans.entries()) {
    const s = await page.evaluate((x) => window.__zsCine.aller(x), p.debut + p.duree / 2);
    expect(s.plan.index, p.id).toBe(i);
    expect(s.plan.id).toBe(p.id);
    expect(s.render.calls, p.id).toBeGreaterThan(0);
    expect(s.render.calls, p.id).toBeLessThanOrEqual(400);
    expect(s.render.triangles, p.id).toBeLessThanOrEqual(60_000);
    await expect(page.locator('#cine-plan')).toContainText(`Plan ${i + 1}/12`);
  }
  // Retours 1 : l'épave de la carte (avion, cratère, traînée) est retirée du rendu avant l'impact du plan 5, remise ensuite.
  const avant = await page.evaluate(() => window.__zsCine.aller(24.5));
  expect(avant.epave.visible).toBe(false);
  expect(avant.epave.maillages).toBeGreaterThanOrEqual(2);
  expect(avant.epave.triangles).toBeGreaterThan(400);
  expect((await page.evaluate(() => window.__zsCine.aller(27))).epave.visible).toBe(true);
  // Aller à un temps donné : même état qu'une seconde fois (déterministe), plan et horloge suivent.
  const a = await page.evaluate(() => window.__zsCine.aller(45.2));
  const b = await page.evaluate(() => window.__zsCine.aller(45.2));
  expect(b.camera).toEqual(a.camera);
  expect(b.acteurs).toEqual(a.acteurs);
  expect(a.plan.id).toBe('p08-colt');
  await expect(page.locator('#cine-horloge')).toHaveText('45,2 / 76,5 s');
  expect(a.render.max.calls).toBeLessThanOrEqual(400);
  expect(a.render.max.triangles).toBeLessThanOrEqual(60_000);
  // Commandes : plan suivant et précédent.
  await page.click('#ctl-suivant');
  expect((await page.evaluate(() => window.__zsCine.getState())).plan.id).toBe('p09-silhouettes');
  await page.click('#ctl-precedent');
  expect((await page.evaluate(() => window.__zsCine.getState())).t).toBe(42);
  // Aucun son sans geste ; rien d'écrit dans le stockage ; aucune requête externe ; aucune erreur.
  expect((await page.evaluate(() => window.__zsCine.getState())).sons.journal.filter((e) => e.joue)).toEqual([]);
  expect(await page.evaluate(() => window.__ecritures)).toBe(0);
  expect(suivi.externes).toEqual([]);
  expect(suivi.problemes).toEqual([]);
});

test('cinématique : axe sans violation (commandes visibles, puis masquées)', async ({ page, baseURL }) => {
  test.setTimeout(120_000);
  const suivi = { externes: [], problemes: [] };
  await ouvrir(page, baseURL, suivi, '/cinematique.html?test=1&gfx=faible&t=30');
  expect((await page.evaluate(() => window.__zsCine.getState())).preset).toBe('faible');
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  await page.click('#ctl-masquer');
  await expect(page.locator('#ctl-masquer')).toHaveAttribute('aria-pressed', 'true');
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  expect(suivi.problemes).toEqual([]);
});

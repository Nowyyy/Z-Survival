import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { readFileSync } from 'node:fs';

// Lot 3b-A : page de contrôle carte.html (SVG de world.json et decor.json). Page technique, noindex.
const BROWSER_NOISE = /GL Driver Message/;
const SIZES = [{ width: 667, height: 375 }, { width: 1440, height: 900 }];

async function open(page, extra = '', size = SIZES[0]) {
  await page.setViewportSize(size);
  await page.goto(`/carte.html${extra}`);
  await expect(page.locator('svg.carte-svg')).toBeVisible({ timeout: 30_000 });
}

test('se charge sans erreur ni requête externe, noindex, 7 étiquettes F1 à F8 (F7 retirée au lot 3g), le cadre et l\'échelle', async ({ page, baseURL }) => {
  const external = [];
  const problems = [];
  page.on('request', (r) => !r.url().startsWith(baseURL) && !r.url().startsWith('data:') && external.push(r.url()));
  page.on('console', (m) => ['error', 'warning'].includes(m.type()) && !BROWSER_NOISE.test(m.text()) && problems.push(m.text()));
  page.on('pageerror', (e) => problems.push(e.message));
  page.on('response', (r) => r.status() >= 400 && problems.push(`${r.status()} ${r.url()}`));
  await open(page);
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex');
  await expect(page.locator('text.fenetre-etiquette')).toHaveText(['F1', 'F2', 'F3', 'F4', 'F5', 'F6', 'F8']);
  await expect(page.locator('rect.cadre-trait')).toHaveCount(1);
  await expect(page.locator('line.echelle-trait')).toHaveCount(1);
  await expect(page.locator('rect.pilier')).toHaveCount(10);
  await expect(page.locator('#stats')).toContainText('7 fenêtres');
  await page.waitForLoadState('networkidle');
  expect(external).toEqual([]);
  expect(problems).toEqual([]);
  expect(await page.evaluate(() => [localStorage.length, sessionStorage.length, document.cookie])).toEqual([0, 0, '']);
});

for (const size of SIZES) {
  test(`axe : aucune violation, aucune cible de moins de 44 px (${size.width}×${size.height})`, async ({ page }) => {
    await open(page, '', size);
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
    for (const link of await page.locator('a.carte-link').all()) {
      const box = await link.boundingBox();
      expect(box.height).toBeGreaterThanOrEqual(44);
      expect(box.width).toBeGreaterThanOrEqual(44);
    }
  });
}

// Lot 3e-C : sélecteur d'étage (?floor=0 ou 1, deux boutons de 44 px), zones de déclenchement, arrivées et blocs de portes.
test.describe('sélecteur d\'étage', () => {

  for (const size of SIZES) {
    test(`axe : aucune violation sur l'étage, aucune cible de moins de 44 px (${size.width}×${size.height})`, async ({ page }) => {
      await open(page, '?floor=1', size);
      expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
      for (const link of await page.locator('a.carte-link').all()) {
        const box = await link.boundingBox();
        expect(box.height).toBeGreaterThanOrEqual(44);
        expect(box.width).toBeGreaterThanOrEqual(44);
      }
    });
  }

});

// Lot 5a : épaves du décor extérieur (voiture en flammes, hélicoptère écrasé), sur carte.html et dans le jeu (?test=1, step(), jamais une durée réelle).
// Lot 9l : tests de l'hélicoptère dans le jeu retirés (décision 7 de Docs/ref/fin-v09-audit.md : dessiné seulement sous ?test=1&decor=avant depuis
// le lot 9h ; voiture en flammes, avion et fuite d'étage gardés par decor-epoque-jeu.spec.js, etage.spec.js et persos-integres.spec.js).
test.describe('épaves (lot 5a)', () => {
  const decor = JSON.parse(readFileSync('data/game/maps/rez-de-chaussee/decor.json', 'utf8'));
  const heli = decor.wrecks.helicopter;


  test('carte.html montre l\'angle du L parmi 4 sommets rentrants, les rectangles du décor d\'époque (avion à la place de l\'hélicoptère) et la voiture en flammes', async ({ page }) => {
    await open(page);
    // Lot 9h : decor.json porte le décor d'époque (clé epoque) : l'avion a pris l'angle du L ; le plan montre ses rectangles et ceux des autres objets.
    await expect(page.locator('rect.epave-helicoptere')).toHaveCount(0);
    const rectsEpoque = decor.epoque.objets.flatMap((o) => o.rects);
    await expect(page.locator('g.decor-epoque rect.epoque-arrete, g.decor-epoque rect.epoque-passe')).toHaveCount(rectsEpoque.length);
    await expect(page.locator('rect[data-id="avion-fuselage"]')).toHaveCount(1);
    await expect(page.locator('rect.epave-voiture')).toHaveAttribute('data-id', decor.wrecks.burningCar.id);
    await expect(page.locator('circle.coin-l')).toHaveAttribute('data-id', `coin-${heli.corner.x}-${heli.corner.y}`);
    await expect(page.locator('circle.coin-rentrant')).toHaveCount(3);
  });

});

// Lot 5l-C : menu de débogage de la pause (icône « Débogage » à côté du son, à sa gauche, panneau E2-13 de js/game/debug-menu.js, import dynamique au premier clic).
// Sites : le dépôt (http://localhost:4173, canal source) et le site assemblé de test (http://127.0.0.1:4174/full/dev/, canal dev ; scripts/site/e2e-site.mjs).
// 667×375 (défilement interne, en-tête visible), 1440×900 et 375×812 ; step() et hooks sous ?test=1. Sans icône sur les canaux refusés : canal.spec.js.
import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { nomsDuCode, waitReady } from './helpers.js';

const DEV = 'http://127.0.0.1:4174/full/dev/jeu.html';
const GL_DRIVER = /^\[\.WebGL-[0-9a-fx]+\]GL Driver Message/;
const S = (page) => page.evaluate(() => window.__zs.getState());

function watch(page) {
  const problems = [];
  const external = [];
  const files = [];
  page.on('console', (m) => ['error', 'warning'].includes(m.type()) && !GL_DRIVER.test(m.text()) && problems.push(m.text()));
  page.on('pageerror', (e) => problems.push(e.message));
  page.on('response', (r) => r.status() >= 400 && problems.push(`${r.status()} ${r.url()}`));
  page.on('request', (r) => {
    const url = r.url();
    if (url.startsWith('http://localhost:4173/') || url.startsWith('http://127.0.0.1:4174/')) files.push(new URL(url).pathname);
    else if (!url.startsWith('data:') && !url.startsWith('blob:')) external.push(url);
  });
  return { problems, external, files };
}

async function waitGame(page) {
  await expect(page.locator('#game-root')).toBeVisible({ timeout: 60_000 });
  await expect(page.locator('#hud-chrono-text')).not.toHaveText('', { timeout: 30_000 });
}

async function openDebug(page) {
  await page.locator('#btn-pause').click();
  await page.getByRole('button', { name: 'Débogage', exact: true }).click();
  await expect(page.locator('#debug-panel')).toBeVisible();
}

// Saisie dans un champ numérique, validée par Tab (événement change).
async function type(page, id, value) {
  await page.locator(id).fill(value);
  await page.locator(id).press('Tab');
}

// Contrôles du panneau trop petits (moins de 44 px de haut ; icônes et −/+ moins de 44 px de large) et textes de moins de 14 px.
const sizes = (page) => page.evaluate(() => {
  const panel = document.getElementById('debug-panel');
  const small = [...panel.querySelectorAll('button, input')].filter((n) => n.getClientRects().length).map((n) => [n.id || n.textContent, n.getBoundingClientRect()])
    .filter(([, r]) => r.height < 43.5 || r.width < 43.5).map(([id]) => id);
  const tiny = [...panel.querySelectorAll('p, span, h2, h3, button, input')].filter((n) => n.getClientRects().length && parseFloat(getComputedStyle(n).fontSize) < 14).map((n) => n.id || n.className);
  return { small, tiny };
});

test.describe('667×375 (canal source)', () => {
  test.use({ viewport: { width: 667, height: 375 } });

  test('icône à côté du son, à sa gauche (44 × 44, « Débogage »), panneau ouvert au premier clic (debug-menu.js demandé alors, une fois) ; défilement interne, en-tête visible ; 44 px, 14 px ; axe ; Échap et focus ; clavier', async ({ page }) => {
    test.setTimeout(120_000);
    const { problems, external, files } = watch(page);
    await page.goto('/jeu.html?test=1&seed=1&nospawn=1');
    await waitReady(page);
    await page.locator('#btn-pause').click();
    const boxes = await page.evaluate(() => Object.fromEntries(['btn-sound', 'btn-debug'].map((id) => [id, document.getElementById(id).getBoundingClientRect().toJSON()])));
    const [sound, debug] = [boxes['btn-sound'], boxes['btn-debug']];
    expect([Math.round(debug.width), Math.round(debug.height)]).toEqual([44, 44]);
    expect(Math.abs(debug.top - sound.top)).toBeLessThanOrEqual(1);
    expect(sound.left - debug.right).toBeGreaterThanOrEqual(0); // juste à gauche du son, qui reste en haut à droite
    expect(sound.left - debug.right).toBeLessThanOrEqual(16);
    expect(files).not.toContain('/js/game/debug-menu.js');
    await page.getByRole('button', { name: 'Débogage', exact: true }).click();
    await expect(page.locator('#debug-panel')).toBeVisible();
    await expect(page.locator('#debug-panel')).toHaveAttribute('data-block', 'E2-13');
    await expect(page.locator('#pause-panel')).toBeHidden();
    expect(files.filter((f) => f === '/js/game/debug-menu.js')).toHaveLength(1);
    await expect(page.locator('#debug-close')).toBeFocused();
    // Retours du propriétaire (lot 5l-E) : Mesure en premier, visible dès l'ouverture ; encadré du mode essai sur la ligne du titre « Partie ».
    // Lot 9e : section « Armes » (effet immédiat) entre Mesure et Partie.
    expect(await page.evaluate(() => [...document.querySelectorAll('#debug-scroll h3')].map((h) => h.textContent))).toEqual(['Mesure', 'Armes', 'Partie']);
    for (const id of ['#debug-perf-true', '#debug-cap-60']) await expect(page.locator(id), id).toBeInViewport({ ratio: 1 });
    const line = await page.evaluate(() => {
      const r = (id) => document.getElementById(id).getBoundingClientRect();
      const [h, n] = [r('debug-section-partie'), r('debug-note')];
      return { sameLine: n.top < h.bottom && n.bottom > h.top, right: n.left >= h.right };
    });
    expect(line).toEqual({ sameLine: true, right: true });
    // Défilement interne : la région défile, l'en-tête et le pied restent dans la fenêtre ; la dernière ligne est atteignable.
    const scroll = page.locator('#debug-scroll');
    await expect(scroll).toHaveAttribute('role', 'region');
    await expect(scroll).toHaveAttribute('aria-label', 'Réglages de débogage');
    expect(await scroll.evaluate((n) => n.scrollHeight > n.clientHeight + 40)).toBe(true);
    await scroll.evaluate((n) => { n.scrollTop = n.scrollHeight; });
    for (const id of ['#debug-title', '#debug-close', '#debug-fin-true', '#debug-apply', '#debug-normal']) await expect(page.locator(id), id).toBeInViewport({ ratio: 1 });
    const page2 = await page.evaluate(() => [document.documentElement.scrollWidth - innerWidth, document.documentElement.scrollHeight - innerHeight]);
    expect(page2).toEqual([0, 0]);
    expect(await sizes(page)).toEqual({ small: [], tiny: [] });
    const axe = await new AxeBuilder({ page }).include('#debug-panel').analyze();
    expect(axe.violations.map((v) => v.id)).toEqual([]);
    // Lot 9l (fusion A) : liens vers les ateliers des lots 9c, 9h, 9i et 9j (avant : un test et un chargement de la partie chacun dans
    // armes-atelier, decor-epoque-atelier, interieur-epoque-atelier et mobilier-epoque-atelier ; mêmes vérifications : adresse, texte, titre, 44 px).
    for (const [id, page2, titre] of [['armes', 'atelier-armes.html', 'Atelier des armes'], ['decor', 'atelier-decor.html', 'Atelier du décor extérieur'],
      ['interieur', 'atelier-interieur.html', 'Atelier de l\'intérieur et du menu de 1942'], ['mobilier', 'atelier-mobilier.html', 'Atelier du mobilier de 1942']]) {
      const lien = page.locator(`#debug-atelier-${id}`);
      await expect(lien, id).toHaveAttribute('href', page2);
      await expect(lien, id).toHaveText('Ouvrir l\'atelier');
      await expect(page.locator('#debug-panel'), id).toContainText(titre);
      expect(Math.round((await lien.boundingBox()).height), id).toBeGreaterThanOrEqual(44);
    }
    // Clavier : focus piégé (Maj+Tab depuis la croix va au dernier contrôle), Échap ferme et rend le focus à l'icône.
    await scroll.evaluate((n) => { n.scrollTop = 0; });
    await page.locator('#debug-close').focus();
    await page.keyboard.press('Shift+Tab');
    await expect(page.locator('#debug-normal')).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(page.locator('#debug-close')).toBeFocused();
    // Dans un champ, P et M ne commandent pas la partie (pause, son).
    await page.locator('#debug-wave').focus();
    await page.keyboard.press('KeyP');
    await page.keyboard.press('KeyM');
    await expect(page.locator('#debug-panel')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.locator('#debug-panel')).toBeHidden();
    await expect(page.locator('#pause-panel')).toBeVisible();
    await expect(page.locator('#btn-debug')).toBeFocused();
    // Réouverture : le module n'est pas redemandé ; la croix ferme aussi.
    await page.locator('#btn-debug').click();
    await page.locator('#debug-close').click();
    await expect(page.locator('#btn-debug')).toBeFocused();
    expect(files.filter((f) => f === '/js/game/debug-menu.js')).toHaveLength(1);
    expect(external).toEqual([]);
    expect(problems).toEqual([]);
  });

  test('manche 12, argent 500, « Tous au niveau 3 », sans zombies → « Appliquer et recharger » (confirmation) : adresse, manche, argent, niveaux, aucun zombie, mode essai ; « Revenir au jeu normal » retire les paramètres', async ({ page }) => {
    test.setTimeout(150_000);
    await page.goto('/jeu.html?test=1&seed=1&x=3&gfx=eleve'); // lot 9f : x (avant : v, réservé au cache, retiré par jeu.html) : paramètre non géré, conservé
    await waitReady(page);
    await openDebug(page);
    await type(page, '#debug-wave', '12');
    await type(page, '#debug-money', '500');
    for (let i = 0; i < 3; i += 1) await page.locator('#debug-all-plus').click();
    await expect(page.locator('#debug-stat-chutes')).toHaveValue('3');
    await page.locator('#debug-nospawn-true').click();
    await expect(page.locator('#debug-nospawn-true')).toHaveAttribute('aria-pressed', 'true');
    const target = 'jeu.html?test=1&seed=1&x=3&gfx=eleve&wave=12&money=500&lvl=all:3&nospawn=1';
    await expect(page.locator('#debug-url')).toHaveText(`Adresse : ${target}`);
    await page.locator('#debug-apply').click();
    await expect(page.locator('#debug-confirm-text')).toHaveText('Recharger la page ? Cette partie sera perdue.');
    await expect(page.locator('#debug-confirm-cancel')).toBeFocused();
    // Annuler ne recharge pas ; Échap ferme d'abord la confirmation.
    await page.locator('#debug-confirm-cancel').click();
    await expect(page.locator('#debug-confirm')).toBeHidden();
    await page.locator('#debug-apply').click();
    await page.keyboard.press('Escape');
    await expect(page.locator('#debug-confirm')).toBeHidden();
    await expect(page.locator('#debug-panel')).toBeVisible();
    await page.locator('#debug-apply').click();
    await Promise.all([page.waitForURL(`**/${target}`), page.locator('#debug-confirm-ok').click()]);
    expect(page.url()).toBe(`http://localhost:4173/${target}`);
    await waitReady(page);
    await page.evaluate(() => window.__zs.step(5));
    const s = await S(page);
    // Sans zombies : directeur inactif (getState().waves.wave vaut alors 0) ; la manche 12 se lit dans ses multiplicateurs (comparés au jeu normal plus bas).
    expect([s.waves.active, s.waves.phase]).toEqual([false, 'inactif']);
    expect(s.enemies).toEqual([]);
    expect(s.save).toMatchObject({ readOnly: true, status: 'readonly', balance: 500 });
    expect(s.save.reasons).toEqual(expect.arrayContaining(['wave', 'money', 'lvl', 'nospawn']));
    expect(s.stats.levels).toEqual({ degats: 3, portee: 3, precision: 3, cadence: 3, vitesse: 3, vie: 3, regen: 3 });
    expect(s.stats.extraLevels).toEqual({ chutes: 3, reparation: 3 });
    await expect(page.locator('#hud-trial')).toBeVisible();
    // Préremplissage depuis l'adresse, puis retour au jeu normal (paramètres non gérés conservés).
    await openDebug(page);
    await expect(page.locator('#debug-wave')).toHaveValue('12');
    await expect(page.locator('#debug-money')).toHaveValue('500');
    await expect(page.locator('#debug-all')).toHaveValue('3');
    await page.locator('#debug-normal').click();
    await Promise.all([page.waitForURL('**/jeu.html?test=1&seed=1&x=3&gfx=eleve'), page.locator('#debug-confirm-ok').click()]);
    await waitReady(page);
    const n = await S(page);
    expect([n.save.readOnly, n.waves.active, n.waves.wave]).toEqual([false, true, 1]);
    expect(s.waves.hpMul).toBeGreaterThan(n.waves.hpMul); // manche 12 > manche 1
    await expect(page.locator('#hud-trial')).toBeHidden();
  });

  test('Mesure : panneau de mesure et plafond 30 appliqués après rechargement (perf et cap hors du mode essai)', async ({ page }) => {
    test.setTimeout(120_000);
    await page.goto('/jeu.html?test=1&seed=1');
    await waitReady(page);
    await openDebug(page);
    await page.locator('#debug-perf-true').click();
    await page.locator('#debug-cap-30').click();
    await page.locator('#debug-apply').click();
    await Promise.all([page.waitForURL('**/jeu.html?test=1&seed=1&perf=1&cap=30'), page.locator('#debug-confirm-ok').click()]);
    await waitReady(page);
    await expect(page.locator('#perf-panel')).toBeVisible();
    const s = await S(page);
    expect(s.perf.cap).toMatchObject({ value: 30 });
    expect([s.save.readOnly, s.save.reasons]).toEqual([false, []]);
  });
});

for (const viewport of [{ width: 1440, height: 900 }, { width: 375, height: 812 }]) {
  test(`${viewport.width}×${viewport.height}, canal dev (site assemblé, sans ?test=1) : icône visible, panneau atteignable en entier, manche 12 sans zombies appliquée ; console propre`, async ({ page }) => {
    test.setTimeout(120_000);
    await page.setViewportSize(viewport);
    const { problems, external } = watch(page);
    await page.goto(`${DEV}?x=4`);
    await page.locator('#menu-jouer').click({ timeout: 60_000 }); // lot 8a : sans paramètre de Partie, le jeu s'ouvre sur le menu
    await waitGame(page);
    await openDebug(page);
    await page.locator('#debug-scroll').evaluate((n) => { n.scrollTop = n.scrollHeight; });
    for (const id of ['#debug-title', '#debug-fin-true', '#debug-apply']) await expect(page.locator(id), id).toBeInViewport({ ratio: 1 });
    expect(await sizes(page)).toEqual({ small: [], tiny: [] });
    await page.locator('#debug-scroll').evaluate((n) => { n.scrollTop = 0; });
    await type(page, '#debug-wave', '12');
    await page.locator('#debug-nospawn-true').click();
    await page.locator('#debug-apply').click();
    await Promise.all([page.waitForURL(`${DEV}?x=4&wave=12&nospawn=1`), page.locator('#debug-confirm-ok').click()]);
    await waitGame(page);
    await expect(page.locator('#hud-trial')).toBeVisible();
    await expect(page.locator('#hud-wave')).toHaveAttribute('data-idle', 'true');
    expect(external).toEqual([]);
    expect(problems).toEqual([]);
  });
}

// Lot 8h : outils de débogage du menu (js/menu/debogage.js) : icône dans l'en-tête seulement sur les canaux « source » et « dev » ; jamais dans la
// Recette (canal « release »), une archive ni la production (sites assemblés de test). Chaque outil écrit vraiment dans zs.save.v2, après confirmation.
test.describe('outils de débogage du menu (lot 8h)', () => {
  test.use({ viewport: { width: 932, height: 430 } });
  const SITES = [
    ['dev', 'http://127.0.0.1:4174/full/dev/jeu.html', 1],
    ['release (Recette)', 'http://127.0.0.1:4174/full/Recette/jeu.html', 0],
    ['archive', 'http://127.0.0.1:4174/canaux/v0.5/jeu.html', 0],
    ['prod', 'http://127.0.0.1:4174/canaux/prod/jeu.html', 0],
  ];
  for (const [canal, url, n] of SITES) {
    test(`canal ${canal} (site assemblé) : icône des outils ${n ? 'présente' : 'absente'} ; aucune requête externe`, async ({ page }) => {
      test.setTimeout(120_000);
      const { problems, external, files } = watch(page);
      await page.goto(url);
      await expect(page.locator('#menu-jouer')).toBeVisible({ timeout: 60_000 }); // l'introduction se joue sans geste, puis le menu
      await page.waitForFunction(() => window.__zsMenu === undefined || !document.getElementById('e7'));
      await expect(page.locator('#menu-plein-ecran, #menu-trois-barres').first()).toBeVisible();
      await expect(page.locator('#menu-debogage-ouvrir')).toHaveCount(n);
      if (!n) expect(files.filter((f) => f.endsWith('/js/menu/debogage.js'))).toEqual([]);
      expect(external).toEqual([]);
      expect(problems).toEqual([]);
    });
  }

  test('canal source, ?store=local : icône 44 px nommée ; « Ajouter 10 000 médailles » demande confirmation (« Annuler » n\'écrit rien), puis écrit zs.save.v2 et met l\'en-tête à jour ; « Remettre à zéro » efface zs.save.v2, jamais zs.save.v1 ; Échap ferme et rend le focus ; axe', async ({ page }) => {
    test.setTimeout(120_000);
    const { problems, external } = watch(page);
    await page.addInitScript(() => {
      if (sessionStorage.getItem('zs.test.outils')) return;
      sessionStorage.setItem('zs.test.outils', '1');
      localStorage.clear();
      localStorage.setItem('zs.save.v1', '{"v":1,"temoin":true}');
    });
    await page.goto('/jeu.html?test=1&menu=1&seed=1&store=local');
    await expect(page.locator('#menu-jouer')).toBeVisible({ timeout: 60_000 });
    await page.waitForFunction(() => window.__zsMenu?.etat()?.menu !== null && !document.getElementById('e7'));
    const icone = page.locator('#menu-debogage-ouvrir');
    await expect(icone).toHaveAccessibleName('Outils de débogage');
    const r = await icone.boundingBox();
    expect(Math.min(r.width, r.height)).toBeGreaterThanOrEqual(44);
    await icone.click();
    const panneau = page.getByRole('dialog', { name: 'Débogage' });
    await expect(panneau).toBeVisible();
    await expect(panneau.locator('.e8-debogage-nom')).toHaveText(['Remettre la progression à zéro', 'Ajouter 10 000 médailles', 'Ajouter 1 000 diamants', 'Remettre la pitié à zéro', 'Marquer le monde 1 terminé', 'Donner l\'inventaire de démonstration', 'Débloquer tous les personnages']); // lot 8k : + médailles, pitié ; lot 9a-H : remise à zéro sous l'état de la sauvegarde (en premier), « V0.8 » retiré du nom
    expect((await new AxeBuilder({ page }).include('#menu-debogage').analyze()).violations.map((v) => v.id)).toEqual([]);
    const v2 = () => page.evaluate(() => localStorage.getItem('zs.save.v2'));
    await page.locator('#menu-debogage-medailles').click();
    await expect(page.locator('#menu-debogage-question')).toHaveText('Confirmer : Ajouter 10 000 médailles ?'); // lot 9a : appelées « diamants » en V0.8
    await page.locator('#menu-debogage-non').click();
    expect(await v2()).toBeNull();
    await page.locator('#menu-debogage-medailles').click();
    await page.locator('#menu-debogage-oui').click();
    await expect(page.locator('#menu-debogage-message')).toHaveText('C\'est fait.');
    expect(nomsDuCode(JSON.parse(await v2())).medailles).toEqual({ gagne: 10_000, depense: 0 });
    await expect(page.locator('#menu-solde-texte')).toHaveText(`10${String.fromCharCode(0x202f)}000`);
    // Lot 8k : « Ajouter 1 000 diamants » (lot 9a ; en-tête mis à jour), « Remettre la pitié à zéro » (compteurs des trois rubriques à 0).
    await page.locator('#menu-debogage-diamants').click();
    await expect(page.locator('#menu-debogage-question')).toHaveText('Confirmer : Ajouter 1 000 diamants ?'); // lot 9a : appelés « médailles » en V0.8
    await page.locator('#menu-debogage-oui').click();
    await expect(page.locator('#menu-debogage-message')).toHaveText('C\'est fait.');
    expect(nomsDuCode(JSON.parse(await v2())).diamants).toEqual({ gagne: 1000, depense: 0, jour: 0 });
    await expect(page.locator('#menu-diamants-texte')).toHaveText(`1${String.fromCharCode(0x202f)}000`);
    await page.evaluate(() => { const s = JSON.parse(localStorage.getItem('zs.save.v2')); s.pitie = { equipement: { e: 8, l: 60 }, personnage: { e: 3, l: 3 }, cosmetique: { e: 1, l: 1 } }; localStorage.setItem('zs.save.v2', JSON.stringify(s)); });
    await page.locator('#menu-debogage-pitie').click();
    await page.locator('#menu-debogage-oui').click();
    await expect(page.locator('#menu-debogage-message')).toHaveText('C\'est fait.');
    expect(JSON.parse(await v2()).pitie).toEqual({ equipement: { e: 0, l: 0 }, personnage: { e: 0, l: 0 }, cosmetique: { e: 0, l: 0 } });
    await page.locator('#menu-debogage-zero').click();
    await page.locator('#menu-debogage-oui').click();
    await expect(page.locator('#menu-debogage-message')).toHaveText('C\'est fait.');
    expect(await v2()).toBeNull();
    await expect(page.locator('#menu-solde-texte')).toHaveText('0');
    expect(await page.evaluate(() => localStorage.getItem('zs.save.v1'))).toBe('{"v":1,"temoin":true}');
    await page.keyboard.press('Escape');
    await expect(panneau).toBeHidden();
    await expect(icone).toBeFocused();
    expect(external).toEqual([]);
    expect(problems).toEqual([]);
    await page.evaluate(() => { localStorage.clear(); sessionStorage.clear(); });
  });
});

// Lot 9a-H (retour du propriétaire : « pas beau, on ne comprend pas ce qu'il se passe, il faut scroller, beaucoup de vide ») : le panneau tient
// sans défiler en paysage (667 × 375 et 844 × 390), état de la sauvegarde relu après chaque outil (valeur changée surlignée), effet de chaque
// outil écrit sur sa carte et rappelé dans la confirmation, Échap annule d'abord la confirmation ; mémoire (?test=1), aucune durée réelle.
test.describe('panneau de débogage du menu lisible (lot 9a-H)', () => {
  for (const [w, h] of [[667, 375], [844, 390]]) {
    test(`${w} × ${h} : tout tient sans défiler ; résumé de la sauvegarde ; effet des outils ; confirmation au centre ; Échap annule d'abord la confirmation`, async ({ page }) => {
      test.setTimeout(120_000);
      await page.setViewportSize({ width: w, height: h });
      await page.goto('/jeu.html?test=1&menu=1&seed=1');
      await expect(page.locator('#menu-jouer')).toBeVisible({ timeout: 60_000 });
      await page.waitForFunction(() => window.__zsMenu?.etat()?.menu !== null && !document.getElementById('e7'));
      await page.locator('#menu-debogage-ouvrir').click();
      await expect(page.locator('#menu-debogage-etat-medailles')).toHaveText('0');
      await expect(page.locator('#menu-debogage-etat-monde')).toHaveText('pas terminé');
      await expect(page.locator('#menu-debogage-etat-objets')).toHaveText('0 / 100');
      await expect(page.locator('#menu-debogage-etat-sauvegarde')).toHaveText('mémoire (essai)');
      await expect(page.locator('#menu-debogage-detail-monde')).toHaveText('Débloque l\'Infini du monde 1, sans prime ni record.');
      const mesure = () => page.evaluate(() => {
        const c = document.querySelector('#menu-debogage .e8-debogage-corps');
        const boutons = [...document.querySelectorAll('#menu-debogage button')].filter((b) => b.checkVisibility()).map((b) => b.getBoundingClientRect()); // la confirmation fermée est masquée
        return {
          defile: [c.scrollHeight > c.clientHeight, c.scrollWidth > c.clientWidth, document.documentElement.scrollWidth > innerWidth],
          dehors: boutons.filter((r) => r.right > innerWidth + 0.5 || r.bottom > innerHeight + 0.5 || r.left < -0.5).length,
          petits: boutons.filter((r) => r.width < 43.5 || r.height < 43.5).length, // 44 px (arrondi de l'animation d'ouverture toléré)
        };
      });
      expect(await mesure()).toEqual({ defile: [false, false, false], dehors: 0, petits: 0 });
      const outilMedailles = page.locator('#menu-debogage-medailles');
      await outilMedailles.click();
      await expect(page.locator('#menu-debogage-question')).toHaveText('Confirmer : Ajouter 10 000 médailles ?');
      await expect(page.locator('#menu-debogage-effet')).toHaveText('+10 000 médailles : améliorer, fusionner, offres du jour.');
      await expect(page.locator('#menu-debogage-non')).toBeFocused();
      expect(await mesure()).toEqual({ defile: [false, false, false], dehors: 0, petits: 0 });
      await page.keyboard.press('Escape'); // annule la confirmation, le panneau reste
      await expect(page.locator('#menu-debogage-confirmation')).toBeHidden();
      await expect(page.locator('#menu-debogage')).toBeVisible();
      await expect(outilMedailles).toBeFocused();
      await expect(page.locator('#menu-debogage-etat-medailles')).toHaveText('0');
      await outilMedailles.click();
      await page.locator('#menu-debogage-oui').click();
      await expect(page.locator('#menu-debogage-message')).toHaveText('C\'est fait.');
      await expect(page.locator('#menu-debogage-etat-medailles')).toHaveText(`10${String.fromCharCode(0x202f)}000`);
      await expect(page.locator('.e8-debogage-change')).toHaveCount(1); // seule la ligne des médailles est surlignée
      await expect(page.locator('.e8-debogage-change dt')).toHaveText('Médailles');
      await page.locator('#menu-debogage-monde').click();
      await page.locator('#menu-debogage-oui').click();
      await expect(page.locator('#menu-debogage-etat-monde')).toHaveText('terminé');
      await expect(page.locator('.e8-debogage-change dt')).toHaveText('Monde 1');
      expect((await new AxeBuilder({ page }).include('#menu-debogage').analyze()).violations.map((v) => v.id)).toEqual([]);
      await page.keyboard.press('Escape');
      await expect(page.locator('#menu-debogage')).toHaveCount(0);
    });
  }
});

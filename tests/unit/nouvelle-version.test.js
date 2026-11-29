// Lot 9m (décision 3 du propriétaire) : message « Une nouvelle version est disponible » au retour au menu (js/menu/bandeau-version.js) : compte à
// rebours sur la vraie minuterie (setInterval d'une seconde), un seul rechargement (bouton ou fin du compte à rebours), jamais pendant une partie,
// aucun rechargement automatique sur une page déjà rechargée (auto faux) ; demarrage.js : lecture sans cache, jamais en partie, minuterie arrêtée sous
// ?test=1 (window.__zsMaj.avancer). Faux document et fausse minuterie : aucun réseau, aucune horloge réelle.
import { describe, it, expect, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { afficherBandeauVersion, SECONDES_AVANT_RECHARGEMENT } from '../../js/menu/bandeau-version.js';

function fauxDocument() {
  const creer = (tag) => {
    const n = { tag, enfants: [], attributs: {}, ecouteurs: {}, textContent: '', parent: null };
    n.setAttribute = (k, v) => { n.attributs[k] = v; };
    n.append = (...xs) => { for (const x of xs) { x.parent = n; n.enfants.push(x); } };
    n.addEventListener = (t, f) => { n.ecouteurs[t] = f; };
    n.remove = () => { if (n.parent) n.parent.enfants = n.parent.enfants.filter((x) => x !== n); n.parent = null; };
    return n;
  };
  const body = creer('body');
  return { body, createElement: creer };
}
function fausseMinuterie() {
  const m = { rappels: new Map(), suivant: 1, delais: [] };
  m.setInterval = (f, ms) => { const id = m.suivant++; m.rappels.set(id, f); m.delais.push(ms); return id; };
  m.clearInterval = (id) => { m.rappels.delete(id); };
  m.tic = () => { for (const f of [...m.rappels.values()]) f(); };
  return m;
}
const trouver = (n, id) => (n.id === id ? n : n.enfants.map((e) => trouver(e, id)).find(Boolean) ?? null);

describe('message de nouvelle version (lot 9m)', () => {
  it('compte à rebours de 5 s sur une minuterie d\'une seconde, puis un seul rechargement ; minuterie arrêtée ensuite', async () => {
    const doc = fauxDocument();
    const minuterie = fausseMinuterie();
    const recharger = vi.fn();
    const m = await afficherBandeauVersion({ doc, minuterie, recharger });
    expect(SECONDES_AVANT_RECHARGEMENT).toBe(5);
    expect(minuterie.delais).toEqual([1000]);
    expect(doc.body.enfants).toEqual([m.element]);
    expect(trouver(m.element, 'maj-bandeau-compte')).not.toBe(null);
    for (let i = 0; i < 4; i += 1) minuterie.tic();
    expect(m.etat()).toEqual({ auto: true, reste: 1, fini: false });
    expect(recharger).not.toHaveBeenCalled();
    minuterie.tic();
    expect(recharger).toHaveBeenCalledTimes(1);
    expect(minuterie.rappels.size).toBe(0);
    trouver(m.element, 'maj-bandeau-recharger').ecouteurs.click();
    m.avancer(10);
    expect(recharger).toHaveBeenCalledTimes(1);
  });

  it('« Recharger maintenant » : un seul rechargement, compte à rebours arrêté', async () => {
    const minuterie = fausseMinuterie();
    const recharger = vi.fn();
    const m = await afficherBandeauVersion({ doc: fauxDocument(), minuterie, recharger });
    const bouton = trouver(m.element, 'maj-bandeau-recharger');
    bouton.ecouteurs.click();
    bouton.ecouteurs.click();
    for (let i = 0; i < 10; i += 1) minuterie.tic();
    expect(recharger).toHaveBeenCalledTimes(1);
    expect(minuterie.rappels.size).toBe(0);
  });

  it('jamais pendant une partie : enPartie() vrai → aucun rechargement, ni par le bouton ni par le compte à rebours', async () => {
    const minuterie = fausseMinuterie();
    const recharger = vi.fn();
    const m = await afficherBandeauVersion({ doc: fauxDocument(), minuterie, recharger, enPartie: () => true });
    for (let i = 0; i < 10; i += 1) minuterie.tic();
    trouver(m.element, 'maj-bandeau-recharger').ecouteurs.click();
    expect(recharger).not.toHaveBeenCalled();
  });

  it('retirer() (« JOUER ») : message retiré, minuterie arrêtée, aucun rechargement ensuite', async () => {
    const doc = fauxDocument();
    const minuterie = fausseMinuterie();
    const recharger = vi.fn();
    const m = await afficherBandeauVersion({ doc, minuterie, recharger });
    minuterie.tic();
    m.retirer();
    expect(doc.body.enfants).toEqual([]);
    expect(minuterie.rappels.size).toBe(0);
    m.avancer(10);
    expect(recharger).not.toHaveBeenCalled();
  });

  it('page déjà rechargée (auto faux) : ni compte à rebours ni minuterie ; seul le bouton recharge', async () => {
    const minuterie = fausseMinuterie();
    const recharger = vi.fn();
    const m = await afficherBandeauVersion({ doc: fauxDocument(), minuterie, recharger, auto: false });
    expect(minuterie.delais).toEqual([]);
    expect(trouver(m.element, 'maj-bandeau-compte')).toBe(null);
    m.avancer(30);
    expect(recharger).not.toHaveBeenCalled();
    trouver(m.element, 'maj-bandeau-recharger').ecouteurs.click();
    expect(recharger).toHaveBeenCalledTimes(1);
  });

  it('demarrage.js : lecture de build-info.json sans cache (no-store, adresse unique) ; message au retour seulement, jamais en partie ; auto faux après rv=1 ; minuterie arrêtée sous ?test=1', () => {
    const d = readFileSync('js/menu/demarrage.js', 'utf8');
    expect(d).toContain("fetch(`build-info.json?r=${Date.now()}`, { cache: 'no-store' })");
    expect(d).toContain('if (jeuDemande || bandeau || !versionPerimee(versionPage, info)) return;');
    expect(d).toContain('auto: !dejaRecharge,');
    expect(d).toContain('enPartie: () => jeuDemande,');
    expect(d).toContain('minuterie: modeTest ? MINUTERIE_ARRETEE : globalThis,');
    expect(d.match(/verifierAuRetour\(\)/g)).toHaveLength(2); // définition et seul appel : menuQuitter (retour au menu)
    const quitter = d.slice(d.indexOf('export function menuQuitter'), d.indexOf('// Lot 9d : tests (?test=1)'));
    expect(quitter.indexOf('jeuDemande = false;')).toBeLessThan(quitter.indexOf('verifierAuRetour();'));
    const jouer = d.slice(d.indexOf('const jouer = async (option) => {'));
    expect(jouer.indexOf('jeuDemande = true;')).toBeLessThan(jouer.indexOf('retirerBandeau();'));
  });

  it('textes de fr.json (game.*, français seul)', () => {
    const fr = JSON.parse(readFileSync('data/i18n/fr.json', 'utf8'));
    expect([fr['game.menu.majDispo.texte'], fr['game.menu.majDispo.compte'], fr['game.menu.majDispo.recharger']])
      .toEqual(['Une nouvelle version est disponible', 'Rechargement dans {n} s', 'Recharger maintenant']);
  });
});

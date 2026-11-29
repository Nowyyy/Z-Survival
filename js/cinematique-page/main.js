// Lot 14a — Page technique des cinématiques (cinematique.html ; Docs/ref/cinematique.md) : animatique en temps réel dans le moteur du jeu.
// Catalogue (data/cinematique/index.json), timeline évaluée par js/core/cinematique/timeline.js (pur : même t → même état), plateau de vol (plans 1
// à 4) et vraie carte du jeu (plans 5 à 12). Dormante : ni le jeu, ni le menu, ni la sauvegarde ne la chargent ; rien n'est écrit dans le stockage ;
// aucune requête externe ; aucun son avant un geste. Paramètres lus par pageSearch() (balise zs-canal) : ?cine=, ?gfx=faible|moyen|eleve, ?t=,
// ?test=1 (window.__zsCine : état, aller à un temps donné, plans, lecture).
import * as THREE from 'three';
import { translate } from '../i18n.js';
import { pageSearch } from '../menu/adresse.js';
import { createTextureData } from '../core/texgen.js';
import { PRESET_IDS, parseGraphics, settingsFor } from '../core/graphics.js';
import { debutPlan, etatA, planPrecedent, planSuivant, sonsEntre, validerCatalogue, validerTimeline } from '../core/cinematique/timeline.js';
import { createTokenLookup, readPalette } from '../game/palette.js';
import { creerCarte } from './carte.js';
import { creerVol } from './vol.js';
import { creerActeurs } from './acteurs.js';
import { creerSons } from './sons.js';

const search = pageSearch();
const query = new URLSearchParams(search);
const testMode = query.get('test') === '1';
const reduit = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (id) => document.getElementById(id);
const json = (chemin) => fetch(chemin).then((r) => (r.ok ? r.json() : Promise.reject(new Error(`${chemin} : ${r.status}`))));
const fmt = (text, params) => String(text).replace(/\{(\w+)\}/g, (_, k) => String(params?.[k] ?? ''));
const n1 = (v) => (Math.round(v * 10) / 10).toFixed(1).replace('.', ',');
const VITESSES = [0.25, 0.5, 0.75, 1];
const erreurs = [];
window.addEventListener('error', (e) => erreurs.push(String(e?.message ?? e)));
window.addEventListener('unhandledrejection', (e) => erreurs.push(String(e?.reason?.message ?? e?.reason ?? e)));

const dict = await json('data/i18n/fr.json');
const t = (key, params) => fmt(translate(dict, key), params);
for (const node of document.querySelectorAll('[data-i18n]')) node.textContent = t(node.dataset.i18n);
for (const node of document.querySelectorAll('[data-i18n-label]')) node.setAttribute('aria-label', t(node.dataset.i18nLabel));
$('app').hidden = false;
const statut = $('cine-statut');
const dire = (texte) => {
  statut.textContent = texte;
};
dire(t('dev.cinematique.chargement', { pct: 0 }));

// Accès de test posé tôt : une page en erreur le dit (état « erreur ») au lieu de rester muette.
const hook = { pret: false, erreur: null };
if (testMode) window.__zsCine = { getState: () => ({ pret: false, erreur: hook.erreur, erreurs: [...erreurs] }) };

try {
  await demarrer();
} catch (e) {
  hook.erreur = String(e?.message ?? e);
  dire(t('dev.cinematique.erreur', { texte: hook.erreur }));
}

async function demarrer() {
  const catalogue = validerCatalogue(await json('data/cinematique/index.json'));
  if (!catalogue.ok) throw new Error(catalogue.erreurs.join(' ; '));
  const liste = catalogue.valeur.cinematiques;
  // Fichier de la timeline : « <id>.json » (imposé par validerCatalogue ; forme littérale pour l'empreinte ?v= du site construit).
  const choisie = liste.find((c) => c.id === query.get('cine')) ?? liste[0];
  const lu = validerTimeline(await json(`data/cinematique/${choisie.id}.json`));
  if (!lu.ok) throw new Error(lu.erreurs.slice(0, 3).join(' ; '));
  const tl = lu.valeur;
  const presetParam = query.get('gfx');
  const preset = PRESET_IDS.includes(presetParam) ? presetParam : matchMedia('(pointer: coarse)').matches ? 'moyen' : 'eleve';
  const settings = settingsFor(parseGraphics(await json('data/game/graphics.json')), preset);
  const maxFigurants = tl.figurants[preset] ?? null;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: settings.load.anticrenelage, powerPreference: 'high-performance', preserveDrawingBuffer: testMode });
  } catch {
    throw new Error(t('dev.cinematique.webgl'));
  }
  renderer.shadowMap.enabled = settings.live.ombres !== false;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, settings.live.dprMax));
  renderer.domElement.setAttribute('aria-hidden', 'true');
  $('cine-scene').append(renderer.domElement);

  const palette = readPalette();
  const lookup = createTokenLookup();
  const carte = await creerCarte({ renderer, settings, palette, lookup, reduit, onProgress: (p) => dire(t('dev.cinematique.chargement', { pct: Math.round(p * 90) })) });
  const vol = creerVol({ textures: carte.textures, lookup });
  const acteurs = await creerActeurs({ timeline: tl, settings, palette, lookup, scenes: { vol: vol.scene, carte: carte.scene }, render: carte.render, reduit });
  const sons = creerSons({ timeline: tl, search });
  const grain = creerGrain(lookup, tl.graine);
  const camera = new THREE.PerspectiveCamera(40, 1, 2, 40000);

  // ---------- commandes ----------
  const tDepart = Number.parseFloat(query.get('t') ?? '');
  const state = { t: Number.isFinite(tDepart) ? Math.min(tl.duree, Math.max(0, tDepart)) : 0, lecture: false, vitesse: 1 };
  const option = (select, valeur, texte, choisi) => {
    const o = document.createElement('option');
    o.value = String(valeur);
    o.textContent = texte;
    o.selected = choisi;
    select.append(o);
  };
  for (const c of liste) option($('ctl-cinematique'), c.id, t(c.titre), c.id === choisie.id);
  for (const v of VITESSES) option($('ctl-vitesse'), v, t('dev.cinematique.vitesse.valeur', { v: String(v).replace('.', ',') }), v === 1);
  for (const p of PRESET_IDS) option($('ctl-preset'), p, t(`dev.cinematique.preset.${p}`), p === preset);
  const temps = $('ctl-temps');
  temps.max = String(tl.duree);
  $('mesure-preset').textContent = t(`dev.cinematique.preset.${preset}`);
  // Changer de cinématique ou de préréglage recharge la page au même temps (réglages « au chargement » : personnages, textures, anticrénelage).
  const recharger = (cle, valeur) => {
    const u = new URL(window.location.href);
    u.searchParams.set(cle, valeur);
    u.searchParams.set('t', state.t.toFixed(2));
    window.location.assign(u.toString());
  };
  $('ctl-cinematique').addEventListener('change', (e) => recharger('cine', e.target.value));
  $('ctl-preset').addEventListener('change', (e) => recharger('gfx', e.target.value));
  $('ctl-vitesse').addEventListener('change', (e) => {
    state.vitesse = VITESSES.includes(Number(e.target.value)) ? Number(e.target.value) : 1;
  });

  let tSon = state.t;
  const lecture = $('ctl-lecture');
  function poserLecture(on) {
    state.lecture = on;
    lecture.textContent = t(on ? 'dev.cinematique.pause' : 'dev.cinematique.lecture');
    lecture.setAttribute('aria-pressed', String(on));
    if (!on) sons.arreter();
  }
  function allerA(x) {
    state.t = Math.min(tl.duree, Math.max(0, Number.isFinite(x) ? x : 0));
    tSon = state.t - 1e-6;
    sons.arreter();
    dessiner(0);
  }
  lecture.addEventListener('click', () => {
    sons.debloquer();
    if (!state.lecture && state.t >= tl.duree) allerA(0);
    poserLecture(!state.lecture);
    tSon = state.t - 1e-6;
  });
  $('ctl-precedent').addEventListener('click', () => allerA(planPrecedent(tl, state.t)));
  $('ctl-suivant').addEventListener('click', () => allerA(planSuivant(tl, state.t)));
  let glisse = false;
  temps.addEventListener('input', () => {
    glisse = true;
    allerA(Number(temps.value));
  });
  temps.addEventListener('change', () => {
    glisse = false;
  });
  const pe = $('ctl-plein-ecran');
  if (!document.documentElement.requestFullscreen) pe.hidden = true;
  pe.addEventListener('click', async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else {
        await document.documentElement.requestFullscreen();
        await window.screen?.orientation?.lock?.('landscape').catch(() => {});
      }
    } catch { /* refusé par le navigateur */ }
  });
  const masquer = $('ctl-masquer');
  masquer.addEventListener('click', () => {
    const on = !$('app').classList.contains('cine-masque');
    $('app').classList.toggle('cine-masque', on);
    masquer.setAttribute('aria-pressed', String(on));
    masquer.textContent = t(on ? 'dev.cinematique.afficher' : 'dev.cinematique.masquer');
  });
  document.addEventListener('keydown', (e) => {
    const cible = e.target;
    if (cible instanceof HTMLElement && cible.closest('input, select, button, a')) return;
    if (e.code === 'Space') {
      e.preventDefault();
      lecture.click();
    } else if (e.code === 'ArrowRight') allerA(planSuivant(tl, state.t));
    else if (e.code === 'ArrowLeft') allerA(planPrecedent(tl, state.t));
    else if (e.code === 'KeyF' && !pe.hidden) pe.click();
  });
  for (const ev of ['pointerup', 'keydown', 'touchend']) document.addEventListener(ev, () => sons.debloquer(), { capture: true, passive: true });

  // ---------- rendu ----------
  function taille() {
    const w = Math.max(1, window.innerWidth);
    const h = Math.max(1, window.innerHeight);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  window.addEventListener('resize', taille);
  taille();

  const mesure = { calls: 0, triangles: 0, ips: 0, max: { calls: 0, triangles: 0 } };
  let dernier = null;
  let planAffiche = -1;
  let tReel = 0;
  function afficherPlan(e) {
    if (e.plan.index === planAffiche) return;
    planAffiche = e.plan.index;
    $('cine-plan').textContent = t('dev.cinematique.plan.libelle', { n: e.plan.index + 1, total: tl.plans.length, nom: t(e.plan.nom) });
    const ul = $('cine-provisoire');
    ul.replaceChildren(...e.plan.provisoire.map((k) => {
      const li = document.createElement('li');
      li.textContent = t(k);
      return li;
    }));
    ul.hidden = e.plan.provisoire.length === 0;
  }
  function dessiner(dt) {
    const e = etatA(tl, state.t, { reduit, maxFigurants });
    dernier = e;
    const c = e.camera;
    camera.position.set(c.position[0], c.position[2], c.position[1]);
    camera.up.set(0, 1, 0);
    camera.lookAt(c.cible[0], c.cible[2], c.cible[1]);
    const fov = (2 * Math.atan(12 / c.focale) * 180) / Math.PI;
    if (Math.abs(camera.fov - fov) > 1e-4) {
      camera.fov = fov;
      camera.updateProjectionMatrix();
    }
    const focus = acteurs.appliquer(e);
    if (e.plan.decor === 'vol') vol.appliquer(e, camera);
    else carte.appliquer(e, dt, camera, focus);
    renderer.render(e.plan.decor === 'vol' ? vol.scene : carte.scene, camera);
    mesure.calls = renderer.info.render.calls;
    mesure.triangles = renderer.info.render.triangles;
    mesure.max.calls = Math.max(mesure.max.calls, mesure.calls);
    mesure.max.triangles = Math.max(mesure.max.triangles, mesure.triangles);
    $('cine-noir').style.setProperty('--cine-noir', e.noir.toFixed(3));
    grain.appliquer(e.grain, tReel);
    afficherPlan(e);
    $('cine-horloge').textContent = t('dev.cinematique.horloge', { t: n1(state.t), duree: n1(tl.duree) });
    if (!glisse) temps.value = String(state.t);
  }

  let avant = null;
  let fenetre = { debut: null, images: 0 };
  function boucle(now) {
    requestAnimationFrame(boucle);
    if (document.hidden) {
      avant = null;
      return;
    }
    const dtReel = avant === null ? 0 : Math.min(0.1, (now - avant) / 1000);
    avant = now;
    tReel += dtReel;
    fenetre.debut ??= now;
    fenetre.images += 1;
    if (now - fenetre.debut >= 500) {
      mesure.ips = (fenetre.images * 1000) / (now - fenetre.debut);
      fenetre = { debut: now, images: 0 };
      $('mesure-ips').textContent = n1(mesure.ips);
      $('mesure-appels').textContent = String(mesure.calls);
      $('mesure-triangles').textContent = mesure.triangles.toLocaleString('fr-FR');
    }
    let dt = 0;
    if (state.lecture) {
      dt = dtReel * state.vitesse;
      state.t = Math.min(tl.duree, state.t + dt);
      for (const ev of sonsEntre(tl, tSon, state.t)) sons.jouer(ev);
      tSon = state.t;
      if (state.t >= tl.duree) poserLecture(false);
    }
    dessiner(dt);
  }
  dessiner(0);
  dire('');
  requestAnimationFrame(boucle);

  hook.pret = true;
  if (testMode) {
    const etat = () => ({
      pret: true, erreur: null, erreurs: [...erreurs], id: tl.id, t: state.t, duree: tl.duree, lecture: state.lecture, vitesse: state.vitesse, preset, reduit, maxFigurants,
      plans: tl.plans.map((p) => ({ id: p.id, debut: p.debut, duree: p.duree, decor: p.decor })),
      plan: dernier ? { index: dernier.plan.index, id: dernier.plan.id, nom: t(dernier.plan.nom), decor: dernier.plan.decor, provisoire: dernier.plan.provisoire.map((k) => t(k)) } : null,
      render: { calls: mesure.calls, triangles: mesure.triangles, max: { ...mesure.max } },
      acteurs: dernier ? dernier.acteurs.filter((a) => a.visible).map((a) => a.id) : [],
      noir: dernier?.noir ?? 0, feu: dernier?.feu ?? 0, epave: carte.stats().epave, fenetre: dernier ? { ...dernier.fenetre } : null, camera: dernier ? { ...dernier.camera } : null,
      sons: sons.etat(),
    });
    window.__zsCine = {
      getState: etat,
      aller(x) {
        allerA(x);
        return etat();
      },
      plan(i) {
        allerA(debutPlan(tl, i));
        return etat();
      },
      lecture(on) {
        poserLecture(Boolean(on));
        return etat();
      },
    };
  }
}

// Grain léger de film (pas de VHS ni de « REC » avant la bascule vers le jeu, lot 14d) : genre « grain » de texgen.js, converti une fois en PNG,
// couche répétée déplacée par transform au pas de 10 par seconde (horloge réelle de la page) ; figé sous mouvement réduit.
function creerGrain(lookup, graine) {
  const el = $('cine-grain');
  const cote = 128;
  const { data } = createTextureData({ id: 'grain-film', kind: 'grain', width: cote, height: cote, seed: graine, colors: { light: lookup('--game-vhs-grain-light'), dark: lookup('--game-vhs-grain-dark') }, params: { levels: 4 } });
  const canvas = document.createElement('canvas');
  canvas.width = cote;
  canvas.height = cote;
  canvas.getContext('2d')?.putImageData(new ImageData(data, cote, cote), 0, 0);
  el.style.backgroundImage = `url("${canvas.toDataURL('image/png')}")`;
  let pas = -1;
  let avant = -1;
  return {
    appliquer(intensite, tReel) {
      if (intensite !== avant) {
        avant = intensite;
        el.style.setProperty('--cine-grain', String(intensite));
      }
      if (reduit) return;
      const n = Math.floor(tReel * 10);
      if (n === pas) return;
      pas = n;
      const h = Math.imul(n + graine, 2654435761) >>> 0;
      el.style.transform = `translate3d(${h % cote}px, ${(h >>> 8) % cote}px, 0)`;
    },
  };
}

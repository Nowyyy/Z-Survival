// Lot 14a — Sons provisoires de la cinématique : recettes de data/game/sounds.json (synth.js, synth2.js par sound-loader.js) et, pour le crash, sons
// du menu (data/menu/sons.json, js/menu/sons/synthese.js ; P10), tous marqués provisoires dans la timeline. Seuls les sons utilisés par la timeline
// sont calculés, dès le chargement (échantillons seulement, comme l'écran de préparation du jeu) ; aucun son n'est joué avant le premier geste : le
// contexte audio naît dans un geste (debloquer). Lecteur propre à la page (et non js/game/audio.js) : il s'arrête net quand on met en pause ou qu'on
// déplace la tête de lecture. Recettes de l'atelier calculées d'habitude à la demande (preload 0) : une variante calculée ici.
import { planSounds, renderSounds } from '../game/sound-loader.js';
import { parseSoundMode } from '../core/sound-choice.js';
import { sonsUtilises } from '../core/cinematique/timeline.js';

const json = (chemin) => fetch(chemin).then((r) => (r.ok ? r.json() : Promise.reject(new Error(`${chemin} : ${r.status}`))));
const JOURNAL_MAX = 200;

export function creerSons({ timeline, search = '' }) {
  const Contexte = globalThis.AudioContext ?? globalThis.webkitAudioContext ?? null;
  let ctx = null;
  let maitre = null;
  let pret = false;
  let erreur = null;
  const pcm = new Map(); // `${source}:${id}` → { variante: { samples, sampleRate } }
  const tampons = new Map(); // `${source}:${id}:${variante}` → AudioBuffer
  const actifs = new Set();
  const journal = [];
  const noter = (e) => {
    journal.push(e);
    if (journal.length > JOURNAL_MAX) journal.shift();
  };

  const ranger = (cle, v, x) => {
    if (!pcm.has(cle)) pcm.set(cle, {});
    pcm.get(cle)[String(v)] = x;
  };
  // Sons du menu d'abord (crash, au début des plans de la carte), puis ceux du jeu ; chaque son est jouable dès que ses échantillons existent.
  async function calculer() {
    const utilises = sonsUtilises(timeline);
    const idsJeu = new Set(utilises.filter((s) => s.source === 'jeu').map((s) => s.son));
    const idsMenu = new Set(utilises.filter((s) => s.source === 'menu').map((s) => s.son));
    const [jeu, menu] = await Promise.all([json('data/game/sounds.json'), idsMenu.size ? json('data/menu/sons.json') : null]);
    if (menu) {
      const { besoinJeu, rendreSon } = await import('../menu/sons/synthese.js');
      const variantes = new Map();
      for (const p of timeline.plans) for (const s of p.sons) if (s.source === 'menu') variantes.set(s.son, [...new Set([...(variantes.get(s.son) ?? []), String(s.variante)])]);
      for (const [id, liste] of variantes) {
        const son = (menu.sons ?? []).find((s) => s.id === id);
        if (!son) continue;
        for (const v of liste) {
          const outils = besoinJeu(son, v) ? { rendreJeu: (await import('../core/synth.js')).renderSound } : {};
          const r = rendreSon(son, v, 1, undefined, outils);
          ranger(`menu:${id}`, v, { samples: r.samples, sampleRate: r.sampleRate });
        }
      }
    }
    const recettes = (jeu.sounds ?? []).filter((r) => idsJeu.has(r.id)).map((r) => (r.engine === 'atelier' ? { ...r, preload: Math.max(1, Math.floor(Number(r.preload) || 0)) } : r));
    await renderSounds(planSounds(recettes, null), { mode: parseSoundMode(search), onItem: (it) => ranger(`jeu:${it.id}`, it.variant, { samples: it.samples, sampleRate: it.sampleRate }) });
    pret = true;
  }
  // Tampon du contexte audio d'un son (variante absente : la première calculée), créé à sa première lecture.
  function tampon(source, son, variante) {
    const cle = `${source}:${son}`;
    const liste = pcm.get(cle);
    if (!ctx || !liste) return null;
    const v = String(variante) in liste ? String(variante) : Object.keys(liste)[0];
    const k = `${cle}:${v}`;
    if (!tampons.has(k)) {
      const x = liste[v];
      if (!x || x.samples.length === 0) return null;
      const b = ctx.createBuffer(1, x.samples.length, x.sampleRate);
      b.copyToChannel(x.samples, 0);
      tampons.set(k, b);
    }
    return tampons.get(k);
  }
  const preparation = calculer().catch((e) => {
    erreur = String(e?.message ?? e);
  });

  return {
    // À appeler dans un geste (lecture, clic) : crée ou reprend le contexte.
    debloquer() {
      if (!Contexte) return;
      if (!ctx) {
        try {
          ctx = new Contexte();
          maitre = ctx.createGain();
          maitre.gain.value = 0.8;
          maitre.connect(ctx.destination);
        } catch {
          ctx = null;
          return;
        }
      }
      if (ctx.state === 'suspended') ctx.resume?.().catch(() => {});
    },
    // Événement de sonsEntre : joué s'il est prêt (variante absente : la première), sinon noté comme manqué. Jamais de son en dur.
    jouer(evt) {
      const b = tampon(evt.source, evt.son, evt.variante);
      if (!ctx || ctx.state !== 'running' || !b) {
        noter({ son: evt.son, t: evt.t, joue: false, raison: !ctx ? 'geste' : !b ? (pret ? 'inconnu' : 'calcul') : 'contexte' });
        return false;
      }
      const source = ctx.createBufferSource();
      source.buffer = b;
      const gain = ctx.createGain();
      gain.gain.value = evt.gain;
      source.connect(gain).connect(maitre);
      const entree = { source, gain };
      actifs.add(entree);
      source.onended = () => actifs.delete(entree);
      source.start();
      noter({ son: evt.son, t: evt.t, joue: true });
      return true;
    },
    // Pause, déplacement de la tête de lecture : tout s'arrête aussitôt (fondu de 30 ms, sans clic).
    arreter() {
      if (!ctx) return;
      const t = ctx.currentTime;
      for (const a of actifs) {
        try {
          a.gain.gain.setValueAtTime(a.gain.gain.value, t);
          a.gain.gain.linearRampToValueAtTime(0, t + 0.03);
          a.source.stop(t + 0.05);
        } catch { /* déjà arrêté */ }
      }
      actifs.clear();
    },
    pret: () => preparation,
    etat: () => ({ contexte: ctx?.state ?? null, pret, erreur, sons: pcm.size, tampons: tampons.size, actifs: actifs.size, journal: journal.map((e) => ({ ...e })) }),
  };
}

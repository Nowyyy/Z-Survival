// Lot 14a — Cinématiques : catalogue et timeline (Docs/ref/cinematique.md). Logique pure : ni Three.js, ni DOM, ni horloge, ni stockage, ni
// hasard du navigateur ; le temps arrive en paramètre, le hasard décoratif (secousse de caméra) par rng.js à partir de la graine de la timeline.
// Même t → même état. Les fonctions ne modifient jamais leurs arguments et ne lèvent pas d'exception sur des données hostiles.
import { createRng, nextFloat } from '../rng.js';
import { PLAYER_ANIMS, ZOMBIE_ANIMS } from '../pose-v2.js';

export const SCHEMA = 1;
export const DECORS = Object.freeze(['vol', 'carte']);
export const INTERPOLATIONS = Object.freeze(['coupe', 'lineaire', 'douce']);
export const MODELES = Object.freeze(['perso', 'zombie', 'avion-intact', 'arme', 'bloc']);
export const SOURCES_SONS = Object.freeze(['jeu', 'menu']);
export const DEBLOCAGES = Object.freeze(['toujours', 'monde', 'manche']);
export const TYPES_ZOMBIES = Object.freeze(['marcheur', 'petit', 'voute', 'grand']);
export const PLACES_AVION = Object.freeze(['pilote', 'arriere']);
export const DUREE_PLAN_MAX = 60;
const ID_PLAN = /^p\d{2}-[a-z0-9-]{1,40}$/;
const ID_SIMPLE = /^[a-z0-9][a-z0-9-]{0,40}$/;
const ID_VARIANTE = /^[a-z][A-Za-z0-9-]{0,40}$/;
// Nom du fichier d'une timeline, capturé sans son extension (aucune chaîne en « .json » : le build réécrirait une telle forme avec ?v=, lot 9f).
const FICHIER = /^([a-z0-9][a-z0-9-]{0,40})\.json$/;
const CLE_I18N = /^[a-z][A-Za-z0-9.-]{1,120}$/;
const DEG = Math.PI / 180;

const estObjet = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const fini = (v) => typeof v === 'number' && Number.isFinite(v);
const vec3 = (v) => Array.isArray(v) && v.length === 3 && v.every(fini);
const borne = (v, a, b) => Math.min(b, Math.max(a, v));
const lerp = (a, b, u) => a + (b - a) * u;
const lerp3 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
const douce = (u) => u * u * (3 - 2 * u);
const dist3 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
// Écart d'angle le plus court (degrés), dans ]-180, 180].
const ecartAngle = (a, b) => {
  const d = (((b - a) % 360) + 540) % 360 - 180;
  return d === -180 ? 180 : d;
};

// ---------- Catalogue (data/cinematique/index.json) ----------

// → { ok, erreurs: [texte], valeur: { schema, cinematiques: [...] triées par ordre } | null }.
export function validerCatalogue(json) {
  const erreurs = [];
  if (!estObjet(json)) return { ok: false, erreurs: ['catalogue : objet attendu'], valeur: null };
  if (json.schema !== SCHEMA) erreurs.push(`catalogue : schema ${SCHEMA} attendu`);
  const liste = Array.isArray(json.cinematiques) ? json.cinematiques : [];
  if (liste.length === 0) erreurs.push('catalogue : au moins une cinématique');
  const ids = new Set();
  const ordres = new Set();
  const cinematiques = [];
  liste.forEach((c, i) => {
    const ou = `cinematiques[${i}]`;
    if (!estObjet(c)) {
      erreurs.push(`${ou} : objet attendu`);
      return;
    }
    if (typeof c.id !== 'string' || !ID_SIMPLE.test(c.id)) erreurs.push(`${ou} : id invalide`);
    else if (ids.has(c.id)) erreurs.push(`${ou} : id en double (${c.id})`);
    else ids.add(c.id);
    if (typeof c.titre !== 'string' || !CLE_I18N.test(c.titre)) erreurs.push(`${ou} : titre (clé i18n) invalide`);
    if (typeof c.fichier !== 'string' || FICHIER.exec(c.fichier)?.[1] !== c.id) erreurs.push(`${ou} : fichier invalide (« <id>.json »)`);
    if (!Number.isInteger(c.ordre) || c.ordre < 1) erreurs.push(`${ou} : ordre entier ≥ 1 attendu`);
    else if (ordres.has(c.ordre)) erreurs.push(`${ou} : ordre en double (${c.ordre})`);
    else ordres.add(c.ordre);
    const d = c.deblocage;
    if (!estObjet(d) || !DEBLOCAGES.includes(d.type)) erreurs.push(`${ou} : deblocage.type parmi ${DEBLOCAGES.join(', ')}`);
    else if (d.type !== 'toujours' && (!Number.isInteger(d.n) || d.n < 1)) erreurs.push(`${ou} : deblocage.n entier ≥ 1 attendu`);
    if ('auPremierLancement' in c && typeof c.auPremierLancement !== 'boolean') erreurs.push(`${ou} : auPremierLancement booléen`);
    cinematiques.push({ id: c.id, titre: c.titre, fichier: c.fichier, ordre: c.ordre, deblocage: estObjet(d) ? { type: d.type, ...(fini(d.n) ? { n: d.n } : {}) } : null, auPremierLancement: c.auPremierLancement === true });
  });
  if (erreurs.length > 0) return { ok: false, erreurs, valeur: null };
  return { ok: true, erreurs, valeur: { schema: SCHEMA, cinematiques: cinematiques.sort((a, b) => a.ordre - b.ordre) } };
}

// Déblocage (lot 14d) : faits = { monde: meilleur monde terminé, manche: meilleure manche } ; rien n'est stocké pour le déblocage.
export function estDebloquee(entree, faits = {}) {
  const d = entree?.deblocage;
  if (!estObjet(d)) return false;
  if (d.type === 'toujours') return true;
  const v = d.type === 'monde' ? faits?.monde : d.type === 'manche' ? faits?.manche : null;
  return fini(v) && fini(d.n) && v >= d.n;
}

// ---------- Timeline (data/cinematique/<id>.json) ----------

function validerCles(cles, ou, duree, erreurs, verif) {
  if (!Array.isArray(cles) || cles.length === 0) {
    erreurs.push(`${ou} : au moins une clé`);
    return [];
  }
  let avant = -Infinity;
  return cles.map((k, i) => {
    const o = `${ou}[${i}]`;
    if (!estObjet(k) || !fini(k.t)) {
      erreurs.push(`${o} : t attendu`);
      return null;
    }
    if (k.t < 0 || k.t > duree) erreurs.push(`${o} : t hors du plan (0 à ${duree})`);
    if (k.t < avant) erreurs.push(`${o} : clés non triées`);
    avant = k.t;
    if ('interpolation' in k && !INTERPOLATIONS.includes(k.interpolation)) erreurs.push(`${o} : interpolation parmi ${INTERPOLATIONS.join(', ')}`);
    verif(k, o);
    return k;
  }).filter(Boolean);
}

function validerActeurDef(id, a, erreurs, defs) {
  const ou = `acteurs.${id}`;
  if (!ID_SIMPLE.test(id)) erreurs.push(`${ou} : id invalide`);
  if (!estObjet(a) || !MODELES.includes(a.modele)) {
    erreurs.push(`${ou} : modele parmi ${MODELES.join(', ')}`);
    return;
  }
  if ((a.modele === 'perso' || a.modele === 'zombie') && (typeof a.variante !== 'string' || !ID_VARIANTE.test(a.variante))) erreurs.push(`${ou} : variante attendue`);
  if (a.modele === 'zombie' && !TYPES_ZOMBIES.includes(a.type)) erreurs.push(`${ou} : type parmi ${TYPES_ZOMBIES.join(', ')}`);
  if ('figurant' in a && (!Number.isInteger(a.figurant) || a.figurant < 0)) erreurs.push(`${ou} : figurant entier ≥ 0`);
  if (a.modele === 'avion-intact' && !(fini(a.echelle) && a.echelle > 0 && a.echelle <= 60)) erreurs.push(`${ou} : echelle (unités par mètre) attendue`);
  if (a.modele === 'arme' && typeof a.arme !== 'string') erreurs.push(`${ou} : arme attendue`);
  if (a.modele === 'bloc' && !(vec3(a.dimensions) && a.dimensions.every((v) => v > 0))) erreurs.push(`${ou} : dimensions [largeur, profondeur, hauteur] attendues`);
  if (a.modele === 'bloc' && (typeof a.libelle !== 'string' || !CLE_I18N.test(a.libelle))) erreurs.push(`${ou} : libelle (clé i18n) attendu`);
  if ('attache' in a) {
    const p = a.attache;
    if (!estObjet(p) || typeof p.parent !== 'string' || !PLACES_AVION.includes(p.place)) erreurs.push(`${ou} : attache { parent, place parmi ${PLACES_AVION.join(', ')} }`);
    else if (defs[p.parent]?.modele !== 'avion-intact') erreurs.push(`${ou} : attache.parent doit être un avion-intact`);
  }
}

// → { ok, erreurs, valeur } ; valeur : copie normalisée (début de chaque plan, durée totale), null si une erreur.
export function validerTimeline(json) {
  const erreurs = [];
  if (!estObjet(json)) return { ok: false, erreurs: ['timeline : objet attendu'], valeur: null };
  if (json.schema !== SCHEMA) erreurs.push(`timeline : schema ${SCHEMA} attendu`);
  if (typeof json.id !== 'string' || !ID_SIMPLE.test(json.id)) erreurs.push('timeline : id invalide');
  const graine = Number.isInteger(json.graine) ? json.graine : 1;
  const defs = estObjet(json.acteurs) ? json.acteurs : {};
  if (!estObjet(json.acteurs)) erreurs.push('timeline : acteurs (objet) attendu');
  for (const [id, a] of Object.entries(defs)) validerActeurDef(id, a, erreurs, defs);
  const reduit = estObjet(json.reduit) ? json.reduit : {};
  const vitesseMax = fini(reduit.vitesseMax) && reduit.vitesseMax > 0 ? reduit.vitesseMax : 400;
  const angleMax = fini(reduit.angleMax) && reduit.angleMax > 0 ? reduit.angleMax : 60;
  const brumeDefaut = estObjet(json.brume) && fini(json.brume.pres) && fini(json.brume.loin) ? { pres: json.brume.pres, loin: json.brume.loin, nappes: json.brume.nappes !== false } : { pres: 800, loin: 3000, nappes: true };
  const fig = estObjet(json.figurants) ? json.figurants : {};
  const figurants = Object.fromEntries(['faible', 'moyen', 'eleve'].map((p) => [p, Number.isInteger(fig[p]) && fig[p] >= 0 ? fig[p] : null]));
  const fenetreDefaut = estObjet(json.fenetre) && typeof json.fenetre.id === 'string' ? { id: json.fenetre.id, planches: Number.isInteger(json.fenetre.planches) ? json.fenetre.planches : 4 } : { id: 'F4', planches: 4 };
  const plans = Array.isArray(json.plans) ? json.plans : [];
  if (plans.length === 0) erreurs.push('timeline : au moins un plan');
  const ids = new Set();
  let debut = 0;
  const sortie = plans.map((p, i) => {
    const ou = `plans[${i}]`;
    if (!estObjet(p)) {
      erreurs.push(`${ou} : objet attendu`);
      return null;
    }
    if (typeof p.id !== 'string' || !ID_PLAN.test(p.id)) erreurs.push(`${ou} : id invalide (pNN-nom)`);
    else if (ids.has(p.id)) erreurs.push(`${ou} : id en double`);
    else ids.add(p.id);
    if (typeof p.nom !== 'string' || !CLE_I18N.test(p.nom)) erreurs.push(`${ou} : nom (clé i18n) attendu`);
    const duree = fini(p.duree) && p.duree > 0 && p.duree <= DUREE_PLAN_MAX ? p.duree : null;
    if (duree === null) erreurs.push(`${ou} : duree de 0 à ${DUREE_PLAN_MAX} s attendue`);
    const d = duree ?? 1;
    if (!DECORS.includes(p.decor)) erreurs.push(`${ou} : decor parmi ${DECORS.join(', ')}`);
    const cameras = validerCles(p.cameras, `${ou}.cameras`, d, erreurs, (k, o) => {
      if (!vec3(k.position) || !vec3(k.cible)) erreurs.push(`${o} : position et cible [x, y, h] attendues`);
      if (!(fini(k.focale) && k.focale >= 10 && k.focale <= 300)) erreurs.push(`${o} : focale de 10 à 300 mm`);
      if ('secousse' in k && !(estObjet(k.secousse) && fini(k.secousse.amplitude) && fini(k.secousse.frequence) && k.secousse.frequence > 0)) erreurs.push(`${o} : secousse { amplitude, frequence }`);
    });
    const acteurs = {};
    for (const [id, cles] of Object.entries(estObjet(p.acteurs) ? p.acteurs : {})) {
      const def = defs[id];
      if (!def) {
        erreurs.push(`${ou}.acteurs.${id} : acteur inconnu`);
        continue;
      }
      const poses = def.modele === 'perso' ? PLAYER_ANIMS : def.modele === 'zombie' ? ZOMBIE_ANIMS : null;
      acteurs[id] = validerCles(cles, `${ou}.acteurs.${id}`, d, erreurs, (k, o) => {
        if ('position' in k && !vec3(k.position)) erreurs.push(`${o} : position [x, y, h]`);
        for (const c of ['cap', 'tangage', 'roulis', 'phase', 'vitesse']) if (c in k && !fini(k[c])) erreurs.push(`${o} : ${c} numérique`);
        if ('visible' in k && typeof k.visible !== 'boolean') erreurs.push(`${o} : visible booléen`);
        if ('pose' in k && (!poses || !poses.includes(k.pose))) erreurs.push(`${o} : pose inconnue pour ${def.modele} (${k.pose})`);
      });
      if (acteurs[id].length > 0 && !vec3(acteurs[id][0].position)) erreurs.push(`${ou}.acteurs.${id}[0] : la première clé donne la position`);
    }
    const sons = (Array.isArray(p.sons) ? p.sons : []).map((s, j) => {
      const o = `${ou}.sons[${j}]`;
      if (!estObjet(s) || !fini(s.t) || s.t < 0 || s.t > d) erreurs.push(`${o} : t dans le plan`);
      if (typeof s?.son !== 'string' || !ID_SIMPLE.test(s.son)) erreurs.push(`${o} : son attendu`);
      const source = s?.source ?? 'jeu';
      if (!SOURCES_SONS.includes(source)) erreurs.push(`${o} : source parmi ${SOURCES_SONS.join(', ')}`);
      return estObjet(s) ? { t: s.t, son: s.son, variante: s.variante ?? 0, gain: fini(s.gain) ? borne(s.gain, 0, 1) : 1, source, provisoire: s.provisoire === true } : null;
    }).filter(Boolean);
    const courbe = (v, nom) => {
      if (v === undefined) return [];
      if (!Array.isArray(v) || !v.every((q) => Array.isArray(q) && q.length === 2 && q.every(fini))) {
        erreurs.push(`${ou}.${nom} : liste de [t, valeur]`);
        return [];
      }
      return v.map(([t, x]) => [t, borne(x, 0, 1)]);
    };
    const fenetre = (Array.isArray(p.fenetre) ? p.fenetre : []).filter((k) => estObjet(k) && fini(k.t) && Number.isInteger(k.planches));
    if (p.fenetre !== undefined && fenetre.length !== (Array.isArray(p.fenetre) ? p.fenetre.length : -1)) erreurs.push(`${ou}.fenetre : clés { t, planches, reparation? }`);
    const provisoire = Array.isArray(p.provisoire) ? p.provisoire : [];
    if (!provisoire.every((k) => typeof k === 'string' && CLE_I18N.test(k))) erreurs.push(`${ou}.provisoire : clés i18n`);
    const brume = estObjet(p.brume) && fini(p.brume.pres) && fini(p.brume.loin) ? { pres: p.brume.pres, loin: p.brume.loin, nappes: p.brume.nappes !== false } : brumeDefaut;
    const plan = { index: i, id: p.id, nom: p.nom, duree: d, debut, decor: p.decor, cameras, acteurs, sons, noir: courbe(p.noir, 'noir'), feu: courbe(p.feu, 'feu'), epave: courbe(p.epave, 'epave'), fenetre, provisoire: [...provisoire], brume, grain: fini(p.grain) ? borne(p.grain, 0, 1) : fini(json.grain) ? borne(json.grain, 0, 1) : 0, defilement: fini(p.defilement) ? p.defilement : 0 };
    debut += d;
    return plan;
  }).filter(Boolean);
  if (erreurs.length > 0) return { ok: false, erreurs, valeur: null };
  return { ok: true, erreurs, valeur: { schema: SCHEMA, id: json.id, graine, acteurs: { ...defs }, reduit: { vitesseMax, angleMax }, figurants, fenetreDefaut, plans: sortie, duree: debut } };
}

// ---------- Évaluation : t → état ----------

export const dureeTotale = (tl) => (fini(tl?.duree) ? tl.duree : 0);

// Indice du plan au temps t (t borné à la timeline ; la fin appartient au dernier plan).
export function planIndexA(tl, t) {
  const plans = tl?.plans ?? [];
  if (plans.length === 0) return -1;
  const x = borne(fini(t) ? t : 0, 0, dureeTotale(tl));
  for (let i = plans.length - 1; i >= 0; i -= 1) if (x >= plans[i].debut) return i;
  return 0;
}
export const debutPlan = (tl, i) => tl?.plans?.[borne(Math.trunc(fini(i) ? i : 0), 0, Math.max(0, (tl?.plans?.length ?? 1) - 1))]?.debut ?? 0;
// Plan suivant : début du plan d'après (fin de la timeline au dernier plan).
export function planSuivant(tl, t) {
  const i = planIndexA(tl, t);
  return i < 0 ? 0 : i + 1 < tl.plans.length ? tl.plans[i + 1].debut : dureeTotale(tl);
}
// Plan précédent : début du plan courant si l'on y est depuis plus de `marge` s, sinon début du plan d'avant.
export function planPrecedent(tl, t, marge = 0.5) {
  const i = planIndexA(tl, t);
  if (i < 0) return 0;
  const x = borne(fini(t) ? t : 0, 0, dureeTotale(tl));
  return x - tl.plans[i].debut > marge || i === 0 ? tl.plans[i].debut : tl.plans[i - 1].debut;
}

// Segment de clés autour de t : { k0, k1, u (0 à 1, déjà adouci), mode }.
function segment(cles, t) {
  if (cles.length === 1 || t <= cles[0].t) return { k0: cles[0], k1: cles[0], u: 0, mode: 'coupe' };
  const last = cles[cles.length - 1];
  if (t >= last.t) return { k0: last, k1: last, u: 0, mode: 'coupe' };
  let i = 0;
  while (i + 1 < cles.length && cles[i + 1].t <= t) i += 1;
  const k0 = cles[i];
  const k1 = cles[i + 1];
  const mode = k1.interpolation ?? 'lineaire';
  const brut = k1.t > k0.t ? (t - k0.t) / (k1.t - k0.t) : 1;
  const u = mode === 'coupe' ? 0 : mode === 'douce' ? douce(brut) : brut;
  return { k0, k1, u, mode };
}

function courbeA(points, t, defaut = 0) {
  if (points.length === 0) return defaut;
  if (t <= points[0][0]) return points[0][1];
  for (let i = 0; i + 1 < points.length; i += 1) {
    const [t0, v0] = points[i];
    const [t1, v1] = points[i + 1];
    if (t < t1) return t1 > t0 ? lerp(v0, v1, (t - t0) / (t1 - t0)) : v1;
  }
  return points[points.length - 1][1];
}

// Bruit lisse dans [-1, 1] (valeurs tirées par rng.js aux instants entiers, interpolées).
function bruit(graine, x) {
  const i = Math.floor(x);
  const f = x - i;
  const v = (n) => nextFloat(createRng((graine * 7919 + n * 104729) >>> 0)).value * 2 - 1;
  return lerp(v(i), v(i + 1), douce(f));
}

function cameraA(tl, plan, t, reduit) {
  let { k0, k1, u, mode } = segment(plan.cameras, t);
  if (reduit && mode !== 'coupe' && k1 !== k0) {
    // Mouvement réduit : un mouvement rapide (déplacement ou rotation de la visée) devient une coupe franche vers la clé d'arrivée.
    const dt = Math.max(1e-6, k1.t - k0.t);
    const dir = (k) => Math.atan2(k.cible[1] - k.position[1], k.cible[0] - k.position[0]) / DEG;
    const rapide = dist3(k0.position, k1.position) / dt > tl.reduit.vitesseMax || Math.abs(ecartAngle(dir(k0), dir(k1))) / dt > tl.reduit.angleMax;
    if (rapide) {
      mode = 'coupe';
      u = 0;
    }
  }
  const position = lerp3(k0.position, k1.position, u);
  const cible = lerp3(k0.cible, k1.cible, u);
  const focale = lerp(k0.focale, k1.focale, u);
  const s = k0.secousse;
  if (!reduit && s && s.amplitude !== 0) {
    const g = tl.graine + plan.index * 131;
    const x = (t - k0.t) * s.frequence;
    position[0] += s.amplitude * bruit(g, x);
    position[1] += s.amplitude * bruit(g + 1, x);
    position[2] += s.amplitude * 0.6 * bruit(g + 2, x);
  }
  return { position, cible, focale, mode };
}

function acteurA(def, id, cles, t, maxFigurants) {
  const { k0, k1, u, mode } = segment(cles, t);
  // Clés partielles : chaque valeur manquante reprend la dernière valeur connue avant elle.
  const connue = (nom, k) => {
    for (let i = cles.indexOf(k); i >= 0; i -= 1) if (nom in cles[i]) return cles[i][nom];
    return undefined;
  };
  const v0 = (nom, d) => connue(nom, k0) ?? d;
  const v1 = (nom, d) => connue(nom, k1) ?? d;
  const position = lerp3(v0('position', [0, 0, 0]), v1('position', [0, 0, 0]), u);
  const cap0 = v0('cap', 0);
  const cap = cap0 + ecartAngle(cap0, v1('cap', cap0)) * u;
  const tangage = lerp(v0('tangage', 0), v1('tangage', 0), u);
  const roulis = lerp(v0('roulis', 0), v1('roulis', 0), u);
  const pose = v0('pose', def.modele === 'zombie' ? 'attente' : def.modele === 'perso' ? 'repos' : null);
  // Phase (cycles) : une vitesse la fait avancer depuis la dernière phase donnée, sans saut aux clés qui ne la redonnent pas ; sans vitesse,
  // la phase va d'une clé à la suivante (gestes ponctuels : relevage, effondrement).
  let phase = 0;
  let tRef = 0;
  let vitesse = null;
  for (let i = 0; i <= cles.indexOf(k0); i += 1) {
    const c = cles[i];
    if ('phase' in c) {
      phase = c.phase;
      tRef = c.t;
    } else if (fini(vitesse)) {
      phase += vitesse * (c.t - tRef);
      tRef = c.t;
    }
    if ('vitesse' in c) vitesse = c.vitesse;
  }
  if (fini(vitesse)) phase += vitesse * Math.max(0, t - tRef);
  else if (mode !== 'coupe' && 'phase' in k1 && k1 !== k0) phase = lerp(phase, k1.phase, u);
  const figurantCache = Number.isInteger(def.figurant) && Number.isInteger(maxFigurants) && def.figurant >= maxFigurants;
  const visible = v0('visible', true) && !figurantCache;
  return { id, ...def, position, cap: ((cap % 360) + 360) % 360, tangage, roulis, pose, phase, visible };
}

// État complet au temps t. options : { reduit (mouvement réduit), maxFigurants (préréglage) }.
export function etatA(tl, t, { reduit = false, maxFigurants = null } = {}) {
  const i = planIndexA(tl, t);
  if (i < 0) return null;
  const plan = tl.plans[i];
  const tg = borne(fini(t) ? t : 0, 0, dureeTotale(tl));
  const tl0 = borne(tg - plan.debut, 0, plan.duree);
  const acteurs = Object.entries(plan.acteurs).map(([id, cles]) => acteurA(tl.acteurs[id], id, cles, tl0, maxFigurants));
  const fen = segment(plan.fenetre.length ? plan.fenetre : [{ t: 0, planches: tl.fenetreDefaut.planches }], tl0);
  const rep0 = fini(fen.k0.reparation) ? fen.k0.reparation : 0;
  const rep1 = fini(fen.k1.reparation) ? fen.k1.reparation : rep0;
  return {
    t: tg,
    duree: dureeTotale(tl),
    plan: { index: i, id: plan.id, nom: plan.nom, t: tl0, duree: plan.duree, debut: plan.debut, decor: plan.decor, provisoire: [...plan.provisoire], brume: { ...plan.brume }, defilement: plan.defilement, parcours: plan.defilement * tl0 },
    camera: cameraA(tl, plan, tl0, reduit),
    acteurs,
    noir: borne(courbeA(plan.noir, tl0, 0), 0, 1),
    grain: plan.grain,
    feu: borne(courbeA(plan.feu, tl0, 0), 0, 1),
    // Épave du jeu (carte) affichée : cachée avant l'impact du plan 5 (l'avion de la cinématique arrive à sa place) ; montrée par défaut.
    epave: courbeA(plan.epave, tl0, 1) >= 0.5,
    fenetre: { id: tl.fenetreDefaut.id, planches: borne(fen.k0.planches, 0, 4), reparation: borne(lerp(rep0, rep1, fen.mode === 'coupe' ? 0 : fen.u), 0, 1) },
  };
}

// Événements sonores dont le temps global est dans ]t0, t1] (t0 < 0 : ceux de l'instant 0 compris), dans l'ordre.
export function sonsEntre(tl, t0, t1) {
  const out = [];
  if (!fini(t0) || !fini(t1) || t1 <= t0) return out;
  for (const p of tl?.plans ?? []) {
    for (const s of p.sons) {
      const tg = p.debut + s.t;
      if (tg > t0 && tg <= t1) out.push({ ...s, t: tg, plan: p.id });
    }
  }
  return out.sort((a, b) => a.t - b.t);
}

// Liste des sons (source, id) utilisés : pour ne calculer que ceux-là.
export function sonsUtilises(tl) {
  const vus = new Map();
  for (const p of tl?.plans ?? []) for (const s of p.sons) vus.set(`${s.source}:${s.son}`, { source: s.source, son: s.son });
  return [...vus.values()];
}

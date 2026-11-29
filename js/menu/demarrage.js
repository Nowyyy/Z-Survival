// Lot 8a : démarrage de jeu.html (Docs/ref/menu-principal.md). Balise de jeu.html avant boot.js : décide « menu » ou « partie directe » d'après
// l'adresse autorisée (choixDemarrage de js/core/graphics.js, sur pageSearch()).
// - Partie directe (?test=1 sans menu=1, ou un paramètre de « Partie ») : js/game/main.js est importé tout de suite (avant le lot 8a, c'était une
//   balise de jeu.html) ; le jeu démarre exactement comme avant.
// - Menu : seul le menu se charge (feuille css/menu.css, écran de chargement E7 « menu », puis menu E8) ; au clic sur « JOUER », l'écran de
//   chargement revient (phase « jeu », chute du Z rejouée) et main.js est importé : Three.js, données, textures, sons et création du jeu se chargent à ce moment-là,
//   avec leur progression réelle (menuProgres, appelé par main.js ; sans effet en partie directe).
import { choixDemarrage, introAuDemarrage, REPERE_RETOUR } from '../core/graphics.js';
import { adresseRechargement, pageCanal, pageSearch, versionEmbarquee, versionPerimee } from './adresse.js'; // lot 9d : sans js/game/graphics-boot.js (préréglage, carte) au démarrage du menu
import { browserStorage, createDeviceSettings } from '../save/device-settings.js';

export const modeMenu = choixDemarrage(pageCanal(), pageSearch()) === 'menu';

// Lot 8g : introduction du studio au vrai lancement seulement (introAuDemarrage, js/core/graphics.js) ; le repère #retour posé par menuRetour la fait
// sauter, puis il est retiré aussitôt de l'adresse affichée (#plein-ecran, lui, est lu et retiré par le menu). Aucun stockage.
const fragment = globalThis.location?.hash ?? '';
export const avecIntro = introAuDemarrage(pageCanal(), pageSearch(), fragment);
if (fragment === REPERE_RETOUR) globalThis.history?.replaceState(null, '', `${location.pathname}${location.search}`);

// Lot 9f (Docs/ref/cache.md) : vérification de version. Canaux dev et release (site construit : jeu.html porte sa version, <meta name="zs-version">) :
// build-info.json lu sans cache (cache: 'no-store', adresse unique) et comparé ; version différente : un seul rechargement vers la même adresse
// (rv=1 dans l'adresse, retiré et noté sur <html> par le script en ligne de jeu.html : jamais de boucle, aucune écriture), jamais une fois la partie
// demandée (« JOUER », partie directe lancée). La même lecture donne le texte de version de l'écran de chargement (même nombre de fichiers).
// Source et tests locaux : aucune version embarquée, aucune lecture. Archives (figées) et production : aucune vérification.
const versionPage = ['dev', 'release'].includes(pageCanal()) ? versionEmbarquee() : null;
const dejaRecharge = globalThis.document?.documentElement?.getAttribute('data-zs-rv') === '1';
let jeuDemande = false;
export function lireDeploiement() {
  return fetch(`build-info.json?r=${Date.now()}`, { cache: 'no-store' }).then((r) => (r.ok ? r.json() : null)).catch(() => null);
}
const deploiement = versionPage ? lireDeploiement() : null;
function rechargerSiPerimee(info) {
  if (jeuDemande || dejaRecharge || !versionPerimee(versionPage, info)) return false;
  location.replace(adresseRechargement(location, Date.now()));
  return true;
}

// Lot 9f : retour au menu (sans rechargement, lot 9d) : nouvelle lecture de build-info.json, sans cache (lireDeploiement : cache no-store, adresse
// unique). Lot 9m (décision du propriétaire, remplace le bandeau du lot 9f) : version plus récente déployée → message « Une nouvelle version est
// disponible », court compte à rebours puis rechargement automatique vers la version déployée (une seule fois : rv=1), « Recharger maintenant »
// (js/menu/bandeau-version.js, chargé seulement alors) ; jamais pendant une partie (jeuDemande) ; retiré à « JOUER ». Page déjà rechargée une fois
// pour sa version (rv=1 noté par jeu.html) : message et bouton seulement, aucun rechargement automatique (pas de boucle). Les gains de la partie
// sont déjà écrits (fin de partie : bank.runEnd) avant le retour au menu.
const modeTest = new URLSearchParams(pageSearch()).get('test') === '1';
const MINUTERIE_ARRETEE = Object.freeze({ setInterval: () => null, clearInterval: () => {} });
let bandeau = null;
let bandeauPret = null; // { avancer, etat, retirer } du message affiché (tests : window.__zsMaj sous ?test=1)
function verifierAuRetour() {
  if (!versionPage) return;
  lireDeploiement().then((info) => {
    if (jeuDemande || bandeau || !versionPerimee(versionPage, info)) return;
    bandeau = import('./bandeau-version.js').then((m) => (jeuDemande ? null : m.afficherBandeauVersion({
      auto: !dejaRecharge,
      enPartie: () => jeuDemande,
      // Tests (?test=1) : compte à rebours avancé seulement par window.__zsMaj.avancer (même chemin), jamais par l'horloge réelle.
      minuterie: modeTest ? MINUTERIE_ARRETEE : globalThis,
      // Rechargement vers la version déployée ; #plein-ecran (repris au premier geste, comme le filet du lot 9d) ou #retour (sans introduction).
      recharger: () => location.replace(adresseRechargement(location, Date.now(), document.fullscreenElement ? REPERE_PLEIN_ECRAN : REPERE_RETOUR)),
    }))).then((x) => {
      bandeauPret = x;
      return x;
    }).catch(() => null);
  });
}
function retirerBandeau() {
  const b = bandeau;
  bandeau = null;
  bandeauPret = null;
  b?.then((x) => x?.retirer());
}

// Lot 8b : option de démarrage de la partie, posée par le menu (« JOUER » : histoire ; « Jouer » de l'onglet Infini : infini), lue par main.js
// (optionPartie) ; sans paramètre d'adresse, donc sans lecture seule de la sauvegarde. Partie directe : histoire, le bâtiment, sans stats.
let partie = Object.freeze({ mode: 'histoire', monde: 'batiment' });
export const optionPartie = () => partie;

// Lot 8c : son et volume choisis dans les Options du menu ; main.js les applique à l'audio de la partie (« JOUER » ne recharge pas la page).
// volume : null = défaut de data/game/audio.json. Lot 8i : volume = volume du jeu (effets) ; musique = volume de la musique (musique des menus,
// mélodie d'annonce de vague), null = même défaut. Lot 8h : gardés dans l'appareil (zs.device.v1, champ son { coupe, jeu, musique } :
// js/save/device-settings.js ; mémoire sous ?test=1 sans store=local) : relus au chargement de la page (menu et partie directe), écrits à chaque
// changement (Options du menu et de la pause : main.js appelle poserSon).
const appareil = (() => {
  try {
    return createDeviceSettings({ search: pageSearch(), storage: browserStorage() });
  } catch {
    return null;
  }
})();
const garde = (() => {
  try {
    return appareil?.read()?.son ?? null;
  } catch {
    return null;
  }
})();
let son = Object.freeze({ coupe: garde?.coupe === true, volume: garde?.jeu ?? null, musique: garde?.musique ?? null });
export const reglagesSon = () => son;
export function poserSon({ coupe = son.coupe, volume = son.volume, musique = son.musique } = {}) {
  const borner = (n, avant) => (n === null || !Number.isFinite(Number(n)) ? avant : Math.min(100, Math.max(0, Math.round(Number(n)))));
  const avant = son;
  son = Object.freeze({ coupe: coupe === true, volume: borner(volume, son.volume), musique: borner(musique, son.musique) });
  if (son.coupe !== avant.coupe || son.volume !== avant.volume || son.musique !== avant.musique) {
    try {
      appareil?.writeSon({ coupe: son.coupe, jeu: son.volume, musique: son.musique });
    } catch {
      // stockage bloqué : le réglage vaut pour la page
    }
  }
  return son;
}

// Avancées arrivées avant l'écran de chargement (import en cours) : gardées puis rejouées dans l'ordre.
const attente = [];
let ecran = null;
let chargementMenu = null; // lot 9d : écran de chargement de la phase « menu » en cours (son module des sons, le réglage de l'option)
let chargerMenu = null; // lot 9d : (contexteAudio) → écran de chargement du menu neuf (même appel qu'au lancement de la page)

export function menuProgres(etape, fraction) {
  if (!modeMenu) return;
  if (ecran) ecran.progres(etape, fraction);
  else attente.push([etape, fraction]);
}

// Fin de la chute du Z de l'écran de chargement en cours (main.js, mode menu : la partie n'est créée qu'ensuite, pour ne pas tourner cachée).
export function menuChute() {
  return ecran?.chute ?? Promise.resolve();
}

// Retour au menu par rechargement de jeu.html sans les paramètres de « Partie » (menu=1 sous ?test=1) ; l'argent a déjà été écrit (bank.runEnd).
// Lot 9d : seulement pour la partie directe (l'adresse change) et pour le filet de sécurité de menuQuitter (libération en échec) ; sinon, le
// retour se fait sans rechargement.
// Retour du propriétaire (« au retour au menu, le jeu sort du plein écran ») : un rechargement fait toujours quitter le plein écran (règle des
// navigateurs) ; en plein écran, l'adresse porte le repère #plein-ecran, et le menu le reprend au premier toucher (creerMenu, menu.js).
// Lot 8g (précision du propriétaire) : sinon, le repère #retour : l'introduction du studio ne se rejoue pas au retour (les deux repères valent retour).
export const REPERE_PLEIN_ECRAN = '#plein-ecran';
export async function menuRetour(loc = globalThis.location, doc = globalThis.document, hist = globalThis.history) {
  const { adresseRetour } = await import('../core/menu-etat.js');
  const search = adresseRetour(loc.search);
  const hash = doc?.fullscreenElement ? REPERE_PLEIN_ECRAN : REPERE_RETOUR;
  const adresse = `${loc.pathname}${search}${hash}`;
  if (search === loc.search) {
    if (hash !== loc.hash) hist?.replaceState(null, '', adresse);
    loc.reload();
  } else loc.replace(adresse);
}

// Feuille des écrans du menu (css/menu.css), une seule fois par page : chargée au démarrage en mode menu ; lot 8c : aussi par les Options de la
// partie (composant partagé avec le menu, js/game/options-menu.js), à leur première ouverture en partie directe (main.js la donne à ui.js).
let feuille = null;
export function feuilleMenu(doc = globalThis.document) {
  feuille ??= new Promise((resolve) => {
    if (doc.querySelector('link[rel="stylesheet"][href="css/menu.css"]')) {
      resolve();
      return;
    }
    const css = doc.createElement('link');
    css.rel = 'stylesheet';
    css.href = 'css/menu.css';
    css.addEventListener('load', resolve, { once: true });
    css.addEventListener('error', resolve, { once: true });
    doc.head.append(css);
  });
  return feuille;
}

// Chargement du jeu : Three.js préchargé (avant le lot 8a : balises modulepreload de jeu.html ; lot 9d : une seule fois par page), puis le graphe
// de main.js, puis la partie (lot 9d : demarrerPartie(), rappelable dans la même page ; avant, l'import seul lançait la partie).
let partieEnCours = null;
async function lancerJeu() {
  jeuDemande = true; // lot 9f : plus de rechargement de version ni de bandeau pendant la partie
  for (const href of ['vendor/three/three.module.js', 'vendor/three/three.core.js']) {
    if (document.head.querySelector(`link[rel="modulepreload"][href="${href}"]`)) continue;
    const link = document.createElement('link');
    link.rel = 'modulepreload';
    link.href = href;
    document.head.append(link);
  }
  const { demarrerPartie } = await import('../game/main.js');
  partieEnCours = await demarrerPartie();
  return partieEnCours;
}

// Lot 9d : fin d'une partie (« Quitter » confirmé, « Revenir au menu principal ») ; quittee : { liberer() } rendu par demarrerPartie. Mode menu :
// sons du menu repris dans le geste, partie détruite (main.js), puis un menu neuf est chargé dans la page (écran de chargement, comme au
// lancement) : le plein écran reste. Filet de sécurité :
// libération en échec (exception, contexte WebGL perdu, mémoire), le cas est écrit dans la console, puis retour par rechargement comme avant
// (#plein-ecran ou #retour). Partie directe (aucun menu dans la page, adresse à changer) : rechargement.
let derniereLiberation = null;
let echecForce = false; // tests (?test=1) : libération forcée en échec
export function menuQuitter(quittee = partieEnCours) {
  // Partie directe (aucun menu dans la page) : rechargement. Lot 9l : option à l'essai du lot 9d retirée (décision 17).
  if (!modeMenu || !quittee || !chargementMenu) return menuRetour();
  chargementMenu.revenirSons(); // dans le geste (« Quitter », « Revenir au menu principal ») : contexte audio du menu repris ou recréé
  try {
    if (echecForce) throw new Error('libération forcée en échec (test)');
    derniereLiberation = quittee.liberer();
  } catch (e) {
    console.error('[Z-Survival] Retour au menu : libération incomplète, retour par rechargement (filet de sécurité).', e);
    return menuRetour();
  }
  if (partieEnCours === quittee) partieEnCours = null;
  jeuDemande = false; // lot 9f : de retour au menu
  // Menu neuf : écran de chargement (chute du Z, barre, astuce), sauvegarde relue, onglet Jouer, comme au lancement de la page (sans
  // introduction) ; le menu d'avant a été détruit à « JOUER ».
  chargerMenu(null);
  verifierAuRetour();
  return chargementMenu;
}

// Lot 9d : tests (?test=1) : libération directe de la partie en cours et nouvelle partie dans la même page (dix cycles de la garantie 3).
// liberer() → rapport (mémoire Three.js avant la perte du contexte, contexte perdu) ; demarrer() → promesse de la nouvelle partie.
if (new URLSearchParams(pageSearch()).get('test') === '1') {
  globalThis.__zsCycle = {
    liberer: () => {
      const p = partieEnCours;
      partieEnCours = null;
      return p ? p.liberer() : null;
    },
    demarrer: () => lancerJeu().then(() => true),
    echec: (oui = true) => {
      echecForce = oui === true;
    },
    derniereLiberation: () => derniereLiberation,
  };
  // Lot 9m : message de nouvelle version (lecture seule, et compte à rebours avancé sans attendre : même chemin que la minuterie).
  globalThis.__zsMaj = {
    etat: () => bandeauPret?.etat() ?? null,
    avancer: (n = 1) => bandeauPret?.avancer(n),
  };
}

if (!modeMenu) {
  document.documentElement.classList.remove('zs-attente'); // lot 8g : écran de préparation (jeu.html) montré en partie directe seulement
  // Lot 9f : site construit : la version est vérifiée avant le lancement (jamais de rechargement pendant une partie).
  if (deploiement) deploiement.then((info) => rechargerSiPerimee(info) || lancerJeu());
  else lancerJeu();
} else {
  if (deploiement) deploiement.then(rechargerSiPerimee); // lot 9f : avant « JOUER » seulement
  document.documentElement.classList.add('zs-mode-menu');
  // Tests (?test=1&menu=1) : état de l'écran de chargement en cours et du menu (phase, pourcentages affichés, onglet…), lecture seule.
  // Lot 8g : intro() : état de l'introduction du studio (null quand elle ne se joue pas).
  let introEcran = null;
  if (new URLSearchParams(pageSearch()).get('test') === '1') window.__zsMenu = { etat: () => ecran?.etat() ?? null, intro: () => introEcran?.etat() ?? null };
  // Police du titre préchargée (fichier hébergé existant) : la chute du Z part dès l'apparition de l'écran de chargement.
  const police = document.createElement('link');
  police.rel = 'preload';
  police.as = 'font';
  police.type = 'font/woff2';
  police.crossOrigin = 'anonymous';
  police.href = 'fonts/rubik-wet-paint-latin-400-normal.woff2';
  document.head.append(police);
  const styles = feuilleMenu();
  // Lot 8g : introduction (js/menu/intro.js, chargé seulement quand elle se joue). Retour du propriétaire (léger freeze à l'apparition du logo, écran
  // de chargement sauté) : le logo se joue seul, rien du menu ne se charge pendant ; à sa fin (début du fondu), l'écran de chargement complet (chute du
  // Z, barre réelle, astuce) apparaît dessous et charge le menu. Introduction indisponible : l'écran de chargement démarre aussitôt.
  const intro = avecIntro
    ? import('./intro.js').then(async (i) => {
      await styles;
      introEcran = i.jouerIntro({ coupe: son.coupe }); // lot 8h : « Son coupé » gardé : logo sans son
      return introEcran.fin;
    }).catch(() => {})
    : Promise.resolve();
  intro.then(() => import('./chargement.js')).then(async (m) => {
    await styles;
    // « JOUER » : écran de chargement du jeu (Z posé), réglages graphiques relus (l'écran Options du menu a pu les changer), puis le jeu.
    // Option déjà validée par le menu (lireOptionDemarrage, js/core/menu-etat.js) : seuls ses champs connus sont gardés. Lot 8d : stats (niveaux
    // effectifs de l'équipement et du personnage, pour cette partie seulement ; main.js les met à la place de ceux de la sauvegarde, sauf ?lvl=).
    const jouer = async (option) => {
      jeuDemande = true; // lot 9f
      retirerBandeau();
      partie = Object.freeze({ mode: 'histoire', monde: 'batiment' }); // lot 9d : chaque « JOUER » repart de l'option par défaut (même page)
      if (option?.mode === 'infini' && typeof option.monde === 'string') partie = Object.freeze({ mode: 'infini', monde: option.monde });
      if (option?.stats && typeof option.stats === 'object') partie = Object.freeze({ ...partie, stats: Object.freeze({ ...option.stats }) });
      ecran = m.creerChargement({ phase: 'jeu' });
      for (const [e, f] of attente.splice(0)) ecran.progres(e, f);
      (await import('../game/graphics-boot.js')).graphicsReboot(); // lot 9d : importé ici seulement (démarrage du menu allégé)
      lancerJeu();
    };
    // Lot 8i : contexte audio de l'introduction (créé dans le geste), donné aux sons du menu.
    chargerMenu = (contexteAudio) => {
      ecran = m.creerChargement({ phase: 'menu', jouer, son: { lire: reglagesSon, poser: poserSon }, contexteAudio, info: deploiement }); // lot 9f : info
      chargementMenu = ecran;
    };
    chargerMenu(introEcran?.contexte?.() ?? null);
  }).catch(() => {
    // Écran de chargement indisponible : la partie démarre comme avant le menu (écran de préparation #loading).
    document.documentElement.classList.remove('zs-mode-menu', 'zs-attente');
    lancerJeu();
  });
}

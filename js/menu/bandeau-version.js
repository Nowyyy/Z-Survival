// Lot 9f (Docs/ref/cache.md), lot 9m : message « Une nouvelle version est disponible », montré au retour au menu (lot 9d, sans rechargement) quand
// build-info.json, lu sans cache, annonce une version plus récente que celle de la page (demarrage.js). Lot 9m (décision du propriétaire) : il
// remplace le bandeau du lot 9f ; court compte à rebours, puis la page se recharge d'elle-même, une seule fois (recharger(), fourni par
// demarrage.js : rv=1) ; « Recharger maintenant » recharge tout de suite. Jamais pendant une partie : enPartie() vrai (« JOUER ») → rien ; le
// message est retiré à « JOUER » (retirer(), qui arrête le compte à rebours). auto faux (page déjà rechargée une fois pour sa version) : message et
// bouton seulement, aucun rechargement automatique (pas de boucle). Chargé seulement quand il sert ; textes de fr.json (game.menu.majDispo.*),
// posés par textContent ; styles .maj-bandeau de css/menu.css (jetons existants). Aucun stockage.
import { fmt, loadDict } from '../game/texts.js';
import { translate } from '../i18n.js';

export const SECONDES_AVANT_RECHARGEMENT = 5;

// Renvoie une promesse de { element, retirer(), avancer(n), etat() } ; le message est ajouté à la page une fois ses textes posés (aucune boîte vide).
// avancer(n) : n secondes du compte à rebours (la minuterie l'appelle chaque seconde ; les tests, sous ?test=1, sans attendre).
export function afficherBandeauVersion({ recharger = () => {}, auto = true, secondes = SECONDES_AVANT_RECHARGEMENT, enPartie = () => false,
  doc = globalThis.document, minuterie = globalThis } = {}) {
  return loadDict().catch(() => ({})).then((dict) => {
    let reste = Math.max(1, Math.floor(secondes));
    let fini = false;
    let horloge = null;
    const boite = doc.createElement('div');
    boite.className = 'maj-bandeau';
    boite.id = 'maj-bandeau';
    const textes = doc.createElement('div');
    textes.className = 'maj-bandeau-textes';
    const texte = doc.createElement('p');
    texte.className = 'maj-bandeau-texte';
    texte.setAttribute('role', 'status');
    texte.textContent = translate(dict, 'game.menu.majDispo.texte');
    textes.append(texte);
    const compte = doc.createElement('p');
    compte.className = 'maj-bandeau-compte';
    compte.id = 'maj-bandeau-compte';
    const poserCompte = () => {
      compte.textContent = fmt(translate(dict, 'game.menu.majDispo.compte'), { n: reste });
    };
    if (auto) {
      poserCompte();
      textes.append(compte);
    }
    const bouton = doc.createElement('button');
    bouton.type = 'button';
    bouton.className = 'maj-bandeau-bouton';
    bouton.id = 'maj-bandeau-recharger';
    bouton.textContent = translate(dict, 'game.menu.majDispo.recharger');
    const arreter = () => {
      if (horloge !== null) minuterie.clearInterval(horloge);
      horloge = null;
    };
    const lancer = () => {
      if (fini || enPartie()) return;
      fini = true; // un seul rechargement (bouton et compte à rebours)
      arreter();
      recharger();
    };
    bouton.addEventListener('click', lancer);
    boite.append(textes, bouton);
    doc.body.append(boite);
    const avancer = (n = 1) => {
      if (!auto || fini) return;
      reste = Math.max(0, reste - Math.max(0, Math.floor(n)));
      if (reste === 0) lancer();
      else poserCompte();
    };
    if (auto) horloge = minuterie.setInterval(() => avancer(1), 1000);
    return {
      element: boite,
      retirer: () => {
        fini = true;
        arreter();
        boite.remove();
      },
      avancer,
      etat: () => ({ auto, reste, fini }),
    };
  });
}

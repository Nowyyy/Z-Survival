// Lot 9l (fin de la V0.9, décision 13 de Docs/ref/fin-v09-audit.md) : fichiers gelés par les tests d'hygiène des lots précédents que ce lot a le
// droit de changer (retrait de code mort, sans changement de règle). Chaque test d'hygiène les retire de sa liste (hors9l) ; l'équivalent est vérifié
// dans tests/unit/lot9l-gel.test.js : seule la ligne retirée diffère de la V0.8 (versions.json).
export const PERMIS_9L = Object.freeze({
  'js/core/synth.js': 'export LAYER_TYPES retiré (jamais lu) ; aucune autre ligne changée',
});
export const hors9l = (list) => (Array.isArray(list) ? list.filter((f) => !Object.hasOwn(PERMIS_9L, f)) : list);

// Garde-fou de Docs/seed.md (lot 5b) : le fichier appartient au propriétaire, qui le met à jour lui-même (commits « Update seed.md » sur dev).
// Le comparer à un commit figé (main, c166e53…) échoue donc à chaque mise à jour du propriétaire sans qu'un lot y ait touché. Règle vérifiée
// à la place : depuis sa création (lot 0-A), chaque commit qui le modifie est du propriétaire (aucun auteur « Claude »), et aucune modification
// n'attend dans l'arbre de travail. Sans dépôt git ni historique : rien à vérifier (null), comme les comparaisons qu'il remplace.
import { execSync } from 'node:child_process';
import { createHash } from 'node:crypto';

const run = (args) => {
  try {
    return execSync(`git ${args}`, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).split('\n').filter(Boolean);
  } catch {
    return null;
  }
};

// Lot 9m : seule exception, décidée par le propriétaire (prompt du lot 9m, « Seed de publication : écrit par toi ») : le seed 0.45 de publication,
// écrit par l'agent en appliquant le script fourni par le propriétaire, dans ce seul commit ; il n'est accepté que si le fichier à ce commit a
// exactement l'empreinte attendue par ce script. Toute autre modification par Claude reste un problème.
export const EXCEPTIONS_SEED = Object.freeze([
  Object.freeze({ commit: '4d11a44', empreinte: 'dbd047727d8ada7ddc14f74be57028d50460ef7103002a40e329bfb3d0c6c75d' }),
]);
const empreinteSeed = (commit) => {
  try {
    return createHash('sha256').update(execSync(`git show ${commit}:Docs/seed.md`, { stdio: ['ignore', 'pipe', 'ignore'] })).digest('hex');
  } catch {
    return null;
  }
};
const exception = (commit, empreinte) => EXCEPTIONS_SEED.some((e) => commit.startsWith(e.commit) && empreinte(commit) === e.empreinte);

// Renvoie la liste des problèmes (vide : règle tenue), ou null si git n'est pas disponible.
export function seedProblems(git = run, empreinte = empreinteSeed) {
  const edits = git('log --diff-filter=M --format=%h%x09%an -- Docs/seed.md');
  const pending = git('status --porcelain -- Docs/seed.md');
  if (edits === null || pending === null) return null;
  return [
    ...edits.filter((l) => l.split('\t')[1] === 'Claude' && !exception(l.split('\t')[0], empreinte)).map((l) => `modifié par Claude : ${l.split('\t')[0]}`),
    ...pending.map((l) => `modification non validée : ${l.trim()}`),
  ];
}

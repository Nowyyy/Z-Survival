import { describe, it, expect } from 'vitest';
import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { PERMIS_9L } from './helpers/lot9l.js';

// Lot 9l : équivalent des tests d'hygiène des lots précédents pour js/core/synth.js (helpers/lot9l.js) : par rapport à la V0.8 (commit de
// versions.json), seule la ligne de l'export LAYER_TYPES (jamais lu) est retirée. Sans historique git (CI superficielle) : rien à comparer.
const REF_V08 = JSON.parse(readFileSync('versions.json', 'utf8')).versions.find((v) => v.id === 'v0.8').ref;
const diff = (path) => {
  try {
    return execSync(`git diff -U0 ${REF_V08} -- ${path}`, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).split('\n').filter((l) => /^[-+](?![-+])/.test(l));
  } catch {
    return null;
  }
};

describe('lot 9l : code mort retiré des fichiers gelés', () => {
  it('js/core/synth.js : seule la ligne de l\'export LAYER_TYPES diffère de la V0.8', () => {
    expect(Object.hasOwn(PERMIS_9L, 'js/core/synth.js')).toBe(true);
    expect(readFileSync('js/core/synth.js', 'utf8')).not.toContain('LAYER_TYPES');
    const lignes = diff('js/core/synth.js');
    if (lignes === null) return;
    expect(lignes).toEqual(["-export const LAYER_TYPES = Object.freeze(['osc', 'noise', 'ring', 'voice']);"]);
  });
  it('les fichiers permis sont nommés avec leur raison', () => {
    for (const [f, why] of Object.entries(PERMIS_9L)) {
      expect(f).toMatch(/^(js\/core|data\/game)\//);
      expect(why.length).toBeGreaterThan(10);
    }
  });
});

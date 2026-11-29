// Lot 4c-A : schéma de versions.json (scripts/versions/schema.mjs) et cohérence avec data/changelog.json → versions (lot 5g : liste supprimée, voir OLD_VERSIONS).
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import {
  checkChangelogConsistency, compareIds, isSafeRelativePath, isValidBranch, isValidDate, labelOf, STATUSES, validateVersions, versionPath,
} from '../../scripts/versions/schema.mjs';

const real = JSON.parse(readFileSync('versions.json', 'utf8'));
const changelog = JSON.parse(readFileSync('data/changelog.json', 'utf8'));
// Lot 5g : la liste « versions » de data/changelog.json est supprimée (journal des versions retiré) ; checkChangelogConsistency (scripts/versions/,
// inchangé) est encore vérifiée sur cette liste figée, celle du journal avant le lot 5g.
const OLD_VERSIONS = [{ version: 'V0.1', lot: 'lot-1' }, { version: 'V0.2', lot: 'lot-1d' }, { version: 'V0.3', lot: 'lot-2c' }, { version: 'V0.4', lot: 'lot-3e' }, { version: 'V0.5', lot: 'lot-4b', enCours: true }];
const oldChangelog = { ...changelog, versions: OLD_VERSIONS };
// Lot 5f : V0.6 publiée (actuelle, branche dev), V0.5 archivée. La liste figée d'avant le lot 5g décrit V0.1 à V0.5 (V0.5 en cours) : elle est comparée
// à versions.json tel qu'il était avant la publication de V0.6 (même fichier sans V0.6, V0.5 actuelle et latest).
// Lot 5p : V0.7 publiée ; avantV06 retire aussi V0.7 (avant : V0.6 seulement). Lot 8m : V0.8 publiée ; avantV06 retire aussi V0.8. Lot 9m : V0.9 publiée ; avantV06 retire aussi V0.9.
const avantV06 = { ...real, latest: 'v0.5', versions: real.versions.filter((v) => !['v0.6', 'v0.7', 'v0.8', 'v0.9'].includes(v.id)).map((v) => (v.id === 'v0.5' ? { ...v, status: 'actuelle' } : v)) };
const FUSION_4B = 'e6cf00e0392250d1125e4c14c11a91837fca29db'; // fusion de lot-4b dans main (Pull Request #20), ancien ref de V0.5
const clone = () => structuredClone(real);
const errorsOf = (data) => validateVersions(data).errors.join('\n');

describe('versions.json du dépôt', () => {
  it('est valide', () => {
    expect(validateVersions(real)).toEqual({ ok: true, errors: [] });
  });

  // Lot 5f : avant « V0.1 à V0.5, V0.5 actuelle et latest » ; après : V0.6 ajoutée (branche dev), actuelle et latest, V0.5 archive.
  // Lot 5p : avant « V0.1 à V0.6, V0.6 actuelle et latest, V0.1 à V0.5 archivées » ; après : V0.7 ajoutée (branche dev), actuelle et latest, V0.6 archive.
  // Lot 8m : avant « V0.1 à V0.7, V0.7 actuelle et latest, V0.1 à V0.6 archivées » ; après : V0.8 ajoutée (branche dev), actuelle et latest, V0.7 archive.
  // Lot 9m : avant « V0.1 à V0.8, V0.8 actuelle et latest, V0.1 à V0.7 archivées » ; après : V0.9 ajoutée (branche dev), actuelle et latest, V0.8 archive.
  it('liste V0.1 à V0.9 dans l\'ordre, V0.9 actuelle et latest, V0.1 à V0.8 archivées', () => {
    expect(real.versions.map((v) => [v.id, v.branch])).toEqual([['v0.1', 'lot-1'], ['v0.2', 'lot-1d'], ['v0.3', 'lot-2c'], ['v0.4', 'lot-3e'], ['v0.5', 'lot-4b'], ['v0.6', 'dev'], ['v0.7', 'dev'], ['v0.8', 'dev'], ['v0.9', 'dev']]);
    expect(real.latest).toBe('v0.9');
    expect(real.versions.filter((v) => v.status === 'actuelle').map((v) => v.id)).toEqual(['v0.9']);
    expect(real.versions.filter((v) => v.status === 'archive').map((v) => v.id)).toEqual(['v0.1', 'v0.2', 'v0.3', 'v0.4', 'v0.5', 'v0.6', 'v0.7', 'v0.8']);
    expect(validateVersions(avantV06)).toEqual({ ok: true, errors: [] });
  });

  // Lot 5g : avant, cohérence avec changelog.versions dans les deux sens ; après : la liste n'existe plus, chaque version désigne un lot du journal
  // et la liste figée d'avant reste cohérente avec versions.json.
  // Lot 5f : V0.6 vient de la branche dev (pas d'un lot) ; avant : chaque version (V0.1 à V0.5) désignait un lot. V0.1 à V0.5 le font toujours.
  // Lot 5p : V0.7 vient aussi de la branche dev (avant : V0.6 seulement).
  // Lot 8m : V0.8 vient aussi de la branche dev (avant : V0.6 et V0.7).
  // Lot 9m : V0.9 vient aussi de la branche dev (avant : V0.6 à V0.8).
  it('chaque version désigne un lot du journal (data/changelog.json → lots), sauf V0.6 à V0.9 (branche dev) ; plus de liste « versions » ; liste d\'avant le lot 5g toujours cohérente', () => {
    expect(changelog.versions).toBeUndefined();
    for (const v of real.versions.filter((x) => !['v0.6', 'v0.7', 'v0.8', 'v0.9'].includes(x.id))) expect(changelog.lots.map((e) => e.name), v.id).toContain(v.branch);
    expect(real.versions.find((v) => v.id === 'v0.6').branch).toBe(real.dev.branch);
    expect(real.versions.find((v) => v.id === 'v0.7').branch).toBe(real.dev.branch);
    expect(real.versions.find((v) => v.id === 'v0.8').branch).toBe(real.dev.branch);
    expect(real.versions.find((v) => v.id === 'v0.9').branch).toBe(real.dev.branch);
    expect(checkChangelogConsistency(avantV06, oldChangelog)).toEqual({ ok: true, errors: [] });
    expect(avantV06.versions.map((v) => v.label)).toEqual(OLD_VERSIONS.map((v) => v.version));
    expect(real.versions.map((v) => v.label)).toEqual([...OLD_VERSIONS.map((v) => v.version), 'V0.6', 'V0.7', 'V0.8', 'V0.9']);
  });

  // Lot 5f : avant « V0.5 : fusion de lot-4b dans main (2 parents) » ; après : V0.5 = tête de main archivée (descend de cette fusion, qui a 2 parents),
  // V0.6 = fusion dans dev (2 parents) qui descend de V0.5.
  // Lot 5p : V0.6 = tête de main archivée (fusion de la Pull Request #46, 2 parents ; avant : cef11b3, fusion dans dev, 2 parents), qui descend de cef11b3 ;
  // V0.7 = fusion dans dev (2 parents) qui descend de V0.6.
  // Lot 8m : V0.7 = tête de main archivée (fusion de la Pull Request #65, 2 parents ; avant : 3740ffd, fusion dans dev, 2 parents), qui descend de 3740ffd ;
  // V0.8 = tête de dev au départ du lot 8m (commit du seed, 1 parent : la fusion de lot-8l, 2 parents), qui descend de V0.7.
  // Lot 9m : V0.8 = tête de main archivée (fusion de la Pull Request #143, 2 parents ; avant : df723e8, commit du seed, 1 parent), qui descend de df723e8 ;
  // V0.9 = tête de dev au départ du lot 9m (fusion de lot-9l, 2 parents), qui descend de V0.8.
  const ANCIEN_V08 = 'df723e89372e9a5d93b4ac184181b3532aacd0aa'; // ancien ref de V0.8 (lot 8m)
  const CEF_V06 = 'cef11b3158b0e62156aef2fb8187d44d9e8508e6'; // ancien ref de V0.6 (lot 5f)
  const ANCIEN_V07 = '3740ffd05fdb4e0a97680862711a392e4568a2f3'; // ancien ref de V0.7 (lot 5p)
  it('gèle des hash qui existent dans le dépôt et désignent la bonne branche (V0.1 à V0.4 : tête de la branche ; V0.5 : tête de main issue de la fusion de lot-4b ; V0.6 à V0.8 : tête de main ; V0.9 : fusion de lot-9l dans dev)', () => {
    let history = true;
    try {
      execFileSync('git', ['cat-file', '-e', `${real.versions[0].ref}^{commit}`], { stdio: 'ignore' });
    } catch {
      history = false; // clone superficiel (CI) : rien à vérifier ici
    }
    if (!history) return;
    for (const v of real.versions) {
      execFileSync('git', ['cat-file', '-e', `${v.ref}^{commit}`]);
      const parents = execFileSync('git', ['log', '-1', '--format=%P', v.ref], { encoding: 'utf8' }).trim().split(' ');
      if (['v0.6', 'v0.7', 'v0.8', 'v0.9'].includes(v.id)) expect(parents, v.id).toHaveLength(2); // lot 9m : v0.8 (avant : 1 parent, le seed) et v0.9
    }
    const ref = (id) => real.versions.find((v) => v.id === id).ref;
    expect(execFileSync('git', ['log', '-1', '--format=%P', FUSION_4B], { encoding: 'utf8' }).trim().split(' ')).toHaveLength(2);
    execFileSync('git', ['merge-base', '--is-ancestor', FUSION_4B, ref('v0.5')]);
    execFileSync('git', ['merge-base', '--is-ancestor', ref('v0.5'), ref('v0.6')]);
    execFileSync('git', ['merge-base', '--is-ancestor', CEF_V06, ref('v0.6')]);
    execFileSync('git', ['merge-base', '--is-ancestor', ref('v0.6'), ref('v0.7')]);
    execFileSync('git', ['merge-base', '--is-ancestor', ANCIEN_V07, ref('v0.7')]);
    execFileSync('git', ['merge-base', '--is-ancestor', ref('v0.7'), ref('v0.8')]);
    execFileSync('git', ['merge-base', '--is-ancestor', ANCIEN_V08, ref('v0.8')]); // lot 9m
    execFileSync('git', ['merge-base', '--is-ancestor', ref('v0.8'), ref('v0.9')]); // lot 9m
  });

  it('dev : branche dev servie à next/', () => {
    expect(real.dev).toEqual({ branch: 'dev', path: 'next/' });
  });
});

describe('validateVersions : champs', () => {
  it.each(['id', 'label', 'title', 'date', 'branch', 'ref', 'entry', 'status', 'note'])('champ manquant : %s', (key) => {
    const data = clone();
    delete data.versions[1][key];
    expect(errorsOf(data)).toContain(`champ « ${key} » manquant`);
  });

  it('champ inconnu refusé (version et racine)', () => {
    const data = clone();
    data.versions[0].extra = 1;
    data.autre = true;
    expect(errorsOf(data)).toMatch(/champ inconnu « extra »/);
    expect(errorsOf(data)).toMatch(/champ inconnu « autre »/);
  });

  it('schema autre que 1 refusé', () => {
    expect(errorsOf({ ...clone(), schema: 2 })).toContain('schema');
  });

  it('versions vide ou absente refusée', () => {
    expect(errorsOf({ ...clone(), versions: [] })).toContain('au moins une version');
    expect(errorsOf({ ...clone(), versions: 'v0.1' })).toContain('tableau attendu');
  });

  it('libellé incohérent avec l\'identifiant refusé', () => {
    const data = clone();
    data.versions[0].label = 'V0.9';
    expect(errorsOf(data)).toContain('label invalide');
  });

  it('date impossible refusée', () => {
    for (const date of ['2026-13-01', '2026-02-30', '26-10-26', '2026-10-26T00:00:00Z', 20261026]) {
      const data = clone();
      data.versions[0].date = date;
      expect(errorsOf(data), String(date)).toContain('date invalide');
    }
  });

  it('identifiant au mauvais format refusé', () => {
    for (const id of ['V0.1', '0.1', 'v0.1.2', 'v01.1', 'v0.x', '', null]) {
      const data = clone();
      data.versions[0].id = id;
      expect(errorsOf(data), String(id)).toContain('id invalide');
    }
  });
});

describe('validateVersions : cohérence', () => {
  it('doublon d\'identifiant refusé', () => {
    const data = clone();
    data.versions[1].id = 'v0.1';
    data.versions[1].label = 'V0.1';
    expect(errorsOf(data)).toContain('id en double « v0.1 »');
  });

  it('doublon de hash refusé', () => {
    const data = clone();
    data.versions[2].ref = data.versions[1].ref;
    expect(errorsOf(data)).toContain('ref en double');
  });

  it('latest inexistant refusé', () => {
    expect(errorsOf({ ...clone(), latest: 'v0.10' })).toContain('latest : identifiant de version inexistant');
  });

  it('latest qui n\'est pas la version actuelle refusé', () => {
    expect(errorsOf({ ...clone(), latest: 'v0.4' })).toContain('latest : doit désigner la version « actuelle »');
  });

  it('zéro ou deux versions actuelles refusées', () => {
    const none = clone();
    none.versions[none.versions.findIndex((v) => v.status === 'actuelle')].status = 'archive'; // lot 5f : avant versions[4] (V0.5), aujourd'hui V0.6
    expect(errorsOf(none)).toContain('exactement une version « actuelle » (trouvé 0)');
    const two = clone();
    two.versions[3].status = 'actuelle';
    expect(errorsOf(two)).toContain('(trouvé 2)');
  });

  it('statut inconnu refusé', () => {
    const data = clone();
    data.versions[0].status = 'publiée';
    expect(errorsOf(data)).toContain('status inconnu');
    expect(STATUSES).toEqual(['actuelle', 'archive', 'indisponible']);
  });

  it('version indisponible sans raison refusée, avec raison acceptée', () => {
    const data = clone();
    data.versions[0].status = 'indisponible';
    expect(errorsOf(data)).toContain('donne sa raison');
    data.versions[0].note = 'Le build échoue : paquet introuvable.';
    expect(validateVersions(data).ok).toBe(true);
  });

  it('ordre non chronologique refusé ; v0.10 après v0.9', () => {
    const data = clone();
    data.versions.reverse();
    expect(errorsOf(data)).toContain('ordre chronologique');
    expect(['v0.10', 'v0.9', 'v1.0', 'v0.2'].sort(compareIds)).toEqual(['v0.2', 'v0.9', 'v0.10', 'v1.0']);
    expect(() => compareIds('x', 'v0.1')).toThrow(RangeError);
  });

  it('hash invalide refusé (court, majuscules, non hexadécimal, branche à la place)', () => {
    for (const ref of ['1ffbf76', '1FFBF76E8521A8CFC384B603E90D422842D5D8E3', 'z'.repeat(40), 'lot-1', '', 42]) {
      const data = clone();
      data.versions[0].ref = ref;
      expect(errorsOf(data), String(ref)).toContain('ref invalide');
    }
  });

  it('dev invalide refusé', () => {
    expect(errorsOf({ ...clone(), dev: { branch: 'dev', path: '/next/' } })).toContain('dev.path invalide');
    expect(errorsOf({ ...clone(), dev: { branch: 'dev', path: 'next' } })).toContain('dev.path invalide');
    expect(errorsOf({ ...clone(), dev: { branch: '-x', path: 'next/' } })).toContain('dev.branch invalide');
    expect(errorsOf({ ...clone(), dev: null })).toContain('dev : objet attendu');
  });
});

describe('validateVersions : entrées hostiles', () => {
  it('ne lève jamais d\'exception', () => {
    for (const bad of [null, undefined, 0, 'x', [], [1], { versions: [null, 1, 'a', []] }, { versions: [{ id: { toString: null } }] }, Object.create(null)]) {
      expect(() => validateVersions(bad)).not.toThrow();
      expect(validateVersions(bad).ok).toBe(false);
    }
  });

  it('entrée de page hostile refusée (absolue, remontée, schéma, protocole relatif, barre inverse, encodage)', () => {
    for (const entry of ['/jeu.html', '../jeu.html', 'a/../../b', 'javascript:alert(1)', '//evil.example/x', 'https://evil.example/', 'a\\b', '%2e%2e/x', 'jeu.html?x=<script>', '', ' jeu.html', 'dossier/']) {
      const data = clone();
      data.versions[0].entry = entry;
      expect(errorsOf(data), entry).toContain('entry invalide');
    }
  });

  it('textes avec caractères de contrôle ou trop longs refusés', () => {
    const data = clone();
    data.versions[0].title = 'a\u0000b';
    data.versions[1].note = 'x'.repeat(301);
    expect(errorsOf(data)).toContain('title invalide');
    expect(errorsOf(data)).toContain('note invalide');
  });

  it('nom de branche hostile refusé', () => {
    for (const branch of ['-rf', '../main', 'a..b', 'main.lock', 'a b', 'x/', '', 'refs//heads']) expect(isValidBranch(branch), branch).toBe(false);
    for (const branch of ['main', 'dev', 'lot-1d', 'archive', 'release/v1']) expect(isValidBranch(branch), branch).toBe(true);
  });

  it('__proto__ et clés inattendues ne polluent rien', () => {
    const data = JSON.parse(JSON.stringify(real).replace('"schema":1', '"__proto__":{"polluted":true},"schema":1'));
    validateVersions(data);
    expect({}.polluted).toBeUndefined();
  });
});

describe('aides', () => {
  it('labelOf, isValidDate, isSafeRelativePath', () => {
    expect(labelOf('v0.4')).toBe('V0.4');
    expect(labelOf('x')).toBe('');
    expect(isValidDate('2026-11-02')).toBe(true);
    expect(isSafeRelativePath('next/', { allowDir: true })).toBe(true);
    expect(isSafeRelativePath('next/')).toBe(false);
    expect(isSafeRelativePath('pages/menu.html')).toBe(true);
  });

  it('versionPath : racine pour l\'actuelle, v0.N/ pour une archive, null si indisponible', () => {
    expect(versionPath(real.versions.find((v) => v.id === real.latest))).toBe(''); // lot 5f : avant versions[4] (V0.5), aujourd'hui V0.6
    expect(versionPath(real.versions[0])).toBe('v0.1/');
    expect(versionPath(real.versions.find((v) => v.id === 'v0.5'))).toBe('v0.5/');
    expect(versionPath({ ...real.versions[0], status: 'indisponible' })).toBeNull();
    expect(versionPath(null)).toBeNull();
    expect(versionPath({ id: '../x', status: 'archive' })).toBeNull();
  });

  // Lot 5f : comparé à versions.json d'avant V0.6 (avantV06), comme la liste figée ; avant : versions.json réel.
  it('cohérence avec le journal : écarts détectés dans les deux sens', () => {
    const extra = { ...changelog, versions: [...OLD_VERSIONS, { version: 'V0.6', lot: 'lot-5' }] };
    expect(checkChangelogConsistency(avantV06, extra).errors).toContain('V0.6 : absente de versions.json');
    const fewer = { ...changelog, versions: OLD_VERSIONS.slice(1) };
    expect(checkChangelogConsistency(avantV06, fewer).errors).toContain('v0.1 : absente de changelog.versions');
    const moved = { ...changelog, versions: OLD_VERSIONS.map((v) => (v.version === 'V0.2' ? { ...v, lot: 'lot-1c' } : v)) };
    expect(checkChangelogConsistency(avantV06, moved).errors.join()).toContain('v0.2 : branche lot-1d ≠ lot lot-1c');
    const otherCurrent = { ...changelog, versions: OLD_VERSIONS.map((v) => ({ ...v, enCours: v.version === 'V0.4' })) };
    expect(checkChangelogConsistency(avantV06, otherCurrent).ok).toBe(false);
    expect(checkChangelogConsistency(null, null)).toEqual({ ok: true, errors: [] });
  });
});

// Lot 9m : mécanisme de publication planifiée (.github/workflows/publier.yml, Docs/ref/publication-planifiee.md) : contrat avec le site (déclencheurs,
// champs, run-name), droits minimaux par job, actions épinglées, aucun secret, groupes de concurrence (id, pages), aucune interpolation ${{ }}
// dans un script, variables qui ne croisent pas celles de l'assembleur, pages.yml inchangé. Lecture du fichier seulement (aucun réseau).
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';

const WF = readFileSync('.github/workflows/publier.yml', 'utf8');
const PAGES = readFileSync('.github/workflows/pages.yml', 'utf8');
const lignes = WF.split('\n');
// Blocs « run: | » (texte des scripts) : lignes plus indentées que la clé run.
function scripts() {
  const out = [];
  for (let i = 0; i < lignes.length; i += 1) {
    const m = /^(\s*)(?:- )?run: (\|)?(.*)$/.exec(lignes[i]);
    if (!m) continue;
    if (!m[2]) {
      out.push(m[3]);
      continue;
    }
    const base = m[1].length;
    const bloc = [];
    for (i += 1; i < lignes.length && (lignes[i].trim() === '' || lignes[i].search(/\S/) > base); i += 1) bloc.push(lignes[i]);
    i -= 1;
    out.push(bloc.join('\n'));
  }
  return out;
}

describe('publier.yml (lot 9m)', () => {
  it('déclencheurs : repository_dispatch « publier-version », workflow_dispatch (mêmes champs), workflow_call (essais : cible et base en plus) ; run-name « Publication <version> <id> »', () => {
    expect(WF).toContain('name: Publication\n');
    expect(WF).toContain('run-name: Publication ${{ github.event.client_payload.version || inputs.version }} ${{ github.event.client_payload.id || inputs.id }}');
    expect(WF).toMatch(/repository_dispatch:\n\s+types: \[publier-version\]/);
    const dispatch = WF.slice(WF.indexOf('  workflow_dispatch:'), WF.indexOf('  workflow_call:'));
    const appel = WF.slice(WF.indexOf('  workflow_call:'), WF.indexOf('permissions: {}'));
    for (const champ of ['version', 'pr', 'sha', 'heure', 'essai', 'id']) {
      expect(dispatch, champ).toMatch(new RegExp(`\\n\\s+${champ}: \\{[^}]*required: true`));
      expect(appel, champ).toMatch(new RegExp(`\\n\\s+${champ}: \\{[^}]*required: true`));
    }
    expect(dispatch).toMatch(/essai: \{[^}]*type: boolean, default: true/); // à la main : essai par défaut
    for (const champ of ['cible', 'base']) {
      expect(appel).toContain(`${champ}: {`);
      expect(dispatch).not.toContain(`${champ}: {`);
    }
    expect(WF).not.toMatch(/^\s+(push|pull_request|pull_request_target|schedule):/m);
  });

  it('droits : aucun par défaut ; par job, au plus contents write, pages write, id-token write, pull-requests write, actions read', () => {
    expect(WF).toContain('\npermissions: {}\n');
    const permis = new Set(['contents: read', 'contents: write', 'pages: write', 'id-token: write', 'pull-requests: read', 'pull-requests: write', 'actions: read']);
    const blocs = [...WF.matchAll(/\n {4}permissions:\n((?: {6}[a-z-]+: [a-z]+\n)+)/g)].map((m) => m[1].trim().split('\n').map((l) => l.trim()));
    expect(blocs).toHaveLength(3);
    for (const b of blocs) for (const d of b) expect(permis.has(d), d).toBe(true);
    expect(WF).not.toMatch(/actions: write|checks: write|statuses: write|administration|secrets\./);
    expect(WF).not.toContain('pull_request_target');
  });

  it('actions épinglées par commit complet, les mêmes que pages.yml', () => {
    const uses = [...WF.matchAll(/uses: ([^\s#]+)/g)].map((m) => m[1]);
    expect(uses.length).toBeGreaterThan(5);
    for (const u of uses) expect(u, u).toMatch(/^actions\/[a-z-]+@[0-9a-f]{40}$/);
    for (const u of uses) expect(PAGES.includes(u), u).toBe(true);
  });

  it('aucune interpolation ${{ }} dans un script (champs passés par env, validés) ; aucune variable de l\'assembleur (SITE_*, MAIN_SHA, MAIN_DATE, DEV_SHA, DEV_DATE) dans l\'environnement', () => {
    const s = scripts();
    expect(s.length).toBeGreaterThan(10);
    for (const t of s) expect(t, t.slice(0, 80)).not.toContain('${{');
    const envs = [...WF.matchAll(/^\s+([A-Z][A-Z0-9_]*): /gm)].map((m) => m[1]);
    for (const n of ['MAIN_SHA', 'MAIN_DATE', 'DEV_SHA', 'DEV_DATE', 'ZS_BUILD_SHA']) expect(envs, n).not.toContain(n);
    expect(envs.filter((n) => n.startsWith('SITE_'))).toEqual([]);
    expect(WF).toContain('[[ "$id" =~ ^[A-Za-z0-9._-]{1,64}$ ]]');
    expect(WF).toContain('[[ "$sha" =~ ^[0-9a-f]{40}$ ]]');
    expect(WF).toContain('[[ "$CIBLE" =~ ^essai/publication-[0-9]+-cible$ ]]');
  });

  it('concurrence : contrôle par id, publication dans le groupe « pages » de pages.yml (jamais annulée), essai à part', () => {
    expect(WF).toContain('group: publier-${{ github.event.client_payload.id || inputs.id }}');
    expect(WF).toContain("group: ${{ needs.controle.outputs.essai == 'true' && format('publier-essai-{0}', needs.controle.outputs.id) || 'pages' }}");
    expect(WF.match(/cancel-in-progress: false/g)).toHaveLength(2);
    expect(PAGES).toMatch(/concurrency:\n {2}group: pages\n {2}cancel-in-progress: false/);
  });

  it('déroulé : demande déjà reçue, vérifications, fusion préparée une fois, construction comme pages.yml, attente, bascule revérifiée, mise en ligne relancée une fois, compte rendu avec l\'id', () => {
    const ordre = ['id: double', 'id: verifier', 'id: fusion', 'id: construire', 'id: envoi', 'id: lisible', 'id: attente', 'id: bascule', 'id: d1', 'id: d2', 'id: enligne'];
    const pos = ordre.map((o) => WF.indexOf(o));
    expect(pos.every((p) => p > 0)).toBe(true);
    expect([...pos].sort((a, b) => a - b)).toEqual(pos);
    expect(WF).toContain('merge --no-ff --no-edit -m "Merge pull request #${PUB_PR} from ${GITHUB_REPOSITORY_OWNER}/${PUB_TETE}" -m "$PUB_TITRE" "$PUB_SHA"');
    expect(WF).toContain('git push origin "${fusion}:refs/publication/${PUB_ID}"');
    expect(WF).toContain('git push origin "${PUB_FUSION}:refs/heads/${PUB_CIBLE}"');
    expect(WF).not.toMatch(/--force|-f origin|\+refs/);
    // Même construction que le job deploy de pages.yml.
    expect(WF).toContain('(cd main && npm ci && npm run build)');
    expect(WF).toContain('(cd dev && npm ci && npm run build)');
    expect(WF).toContain('node main/scripts/assemble.mjs --main main/_site --versions main/versions.json --out _site --dev dev/_site --archive archive');
    expect(PAGES).toContain("'main' }}/scripts/assemble.mjs --main main/_site --versions main/versions.json --out _site");
    // Vérifications.
    for (const t of ['tête de la Pull Request', 'vérifications en cours', 'aucune exécution Tests réussie', 'latest de versions.json', "n'est pas un ancêtre", '.github diffère', 'heure passée', 'heure trop proche', 'heure trop lointaine', "main a changé pendant l'attente", "sha a changé pendant l'attente"]) expect(WF, t).toContain(t);
    expect(WF).toContain('[ "$ecart" -ge 600 ]');
    expect(WF).toContain('[ "$ecart" -le 18000 ]');
    expect(WF).toContain('timeout-minutes: 340');
    // Compte rendu : commentaire sur la Pull Request, toujours, commençant par « Publication <version> <id> ».
    expect(WF).toContain('entete="Publication ${VERSION:-?} ${ID:-?}"');
    expect(WF).toContain('gh api "repos/${GITHUB_REPOSITORY}/issues/${PR}/comments" -f body="$corps"');
    for (const t of ['Demande déjà reçue', 'Essai réussi : prêt pour', 'OK : ${VERSION} en ligne', 'Annulée', 'Échec à l\'étape']) expect(WF, t).toContain(t);
  });

  it('mise en ligne seulement en réel (ni essai, ni essai de bascule) ; environnement github-pages seulement alors', () => {
    expect(WF).toContain("environment: ${{ needs.controle.outputs.essai == 'false' && needs.controle.outputs.essai_publication == 'non' && 'github-pages' || '' }}");
    expect(WF).toMatch(/- id: d1\n\s+name: Mise en ligne\n\s+if: env\.PUB_ESSAI == 'false' && env\.PUB_REELLE == 'true'/);
    expect(WF.match(/uses: actions\/deploy-pages@/g)).toHaveLength(2);
  });
});

// Lot 9m : seed 0.45 de publication écrit par l'agent (exception décidée par le propriétaire) : le garde-fou du seed n'accepte que ce commit, et
// seulement si le fichier y a l'empreinte attendue par le script du propriétaire.
import { EXCEPTIONS_SEED, seedProblems } from './helpers/seed.js';

describe('seed 0.45 : exception nominative du garde-fou (lot 9m)', () => {
  const journal = (lignes) => (args) => (args.startsWith('log') ? lignes : []);
  it('un seul commit accepté, à l\'empreinte du script ; toute autre modification par Claude reste un problème', () => {
    expect(EXCEPTIONS_SEED).toEqual([{ commit: '4d11a44', empreinte: 'dbd047727d8ada7ddc14f74be57028d50460ef7103002a40e329bfb3d0c6c75d' }]);
    const bonne = () => EXCEPTIONS_SEED[0].empreinte;
    expect(seedProblems(journal(['4d11a44\tClaude', 'd96f101\tNowyyy']), bonne)).toEqual([]);
    expect(seedProblems(journal(['4d11a44\tClaude']), () => 'autre')).toEqual(['modifié par Claude : 4d11a44']);
    expect(seedProblems(journal(['abc1234\tClaude']), bonne)).toEqual(['modifié par Claude : abc1234']);
    expect(seedProblems(journal([]), bonne)).toEqual([]);
  });
});

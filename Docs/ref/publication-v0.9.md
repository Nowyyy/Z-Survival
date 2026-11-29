# Publication de la V0.9 (lot 9m) : relevé et plan

Base : `origin/dev` `a30acaf` (bilan 9l, seed 0.44, bloc `[v0.9]`, `main` `e6550bf` ancêtre de `dev`, CI de `dev` verte). Mécanisme : `Docs/ref/publication-planifiee.md`.

## Étape 1 — relevé (partie A)
- **Contrôle `--avant`** (`a30acaf`) : PAS PRÊT, 3 KO, **tous attendus** : `versions.json` (V0.9 non déclarée, V0.8 non archivée : partie B) ; évolutions (8 lots v0.9 : vidées quand `latest` = v0.9) ; palier complet (`essai/complet-6` ancien : partie C, sur l'instantané). ATTENTION `CLAUDE.md` (marge 34 en octets) : **à corriger** (consolidation, partie B). Le reste OK (CI, `main` ancêtre, noms, seed, construction, workflows, branches, dépendances).
- **Branche par défaut : `main`** (`gh api repos/Nowyyy/Z-Survival` → `default_branch`) : `repository_dispatch` et `workflow_dispatch` lisent `publier.yml` sur `main` seulement → branche `outil/publier` (ce seul fichier) à fusionner par le propriétaire avant la sortie (partie B, point 7).
- **`pages.yml`** : `push` de `main`, `dev` et `workflow_dispatch` ; groupe `pages` au niveau du workflow, `cancel-in-progress: false` ; `quick` (lint + Vitest, ≈ 3 min), puis `deploy` : extractions de `main` (au commit s'il déclenche, sinon sa tête), `dev`, `archive` ; `npm ci && npm run build` dans `main` (≈ 5 s) et `dev` (≈ 4 s) ; `assemble.mjs` de la branche qui déclenche (< 1 s) ; `upload-pages-artifact` (≈ 3 s) ; `deploy-pages` (≈ 7 s) ; exécution `46308861397` : `deploy` 30 s, après 4 min d'attente dans le groupe.
- **Protections** : `main` non protégée (`branches/main/protection` : 404), aucun ensemble de règles (`rulesets` : `[]`) ; environnement `github-pages` et réglages Pages **non lisibles** par le mandataire de la session (403) : d'après `publication-versions.md`, branches autorisées `main` et `dev` ; un `repository_dispatch` tourne sur `refs/heads/main` (accepté).
- **Version en ligne (lot 9f)** : `jeu.html` embarque `<meta name="zs-version">` ; `demarrage.js` lit `build-info.json?r=<maintenant>` en `cache: 'no-store'` au démarrage (un seul rechargement `rv=1`, jamais une fois la partie demandée) et au retour au menu (bandeau « Nouvelle version disponible », sans rechargement imposé). L'écran de chargement réutilise la lecture du démarrage. `site-info.json` (accueil) garde le cache normal.
- **Caches** (`curl -I`, 29/11 21 h 30 UTC) : `cache-control: max-age=600`, `etag`/`last-modified` du déploiement, CDN (Fastly) purgé à chaque déploiement : seul le navigateur garde 10 min ; `no-store` et `r=` contournent ce cache. **La V0.8 de la Recette n'a pas le lot 9f** : une page de la Recette ouverte avant la sortie ne verra aucun message (mesurable seulement sur `/dev/`).
- Mesure du jour : `/Recette/build-info.json` `e6550bf` (V0.8), `/dev/build-info.json` `a30acaf`.

## Gestes (H = heure de sortie choisie dans l'admin, heure de Paris)
1. Agent (étape 1) : partie B sur `lot-9m`, fusion dans `dev` ; `outil/publier` poussée. Propriétaire : PR `outil/publier` → `main` (« Create a merge commit »), puis l'agent : PR `main` → `dev`. Seed 0.45 sur `dev` (agent, exception du lot). Propriétaire : correctif en cours fusionné dans `dev`, puis « GO complet ».
2. Agent (étape 2) : instantané `publication/v0.9` = `essai/complet-<n>` = `origin/dev` ; palier complet ; `--avant` sur l'instantané ; PR « Publication V0.9 » `publication/v0.9` → `main` (jamais fusionnée par l'agent) ; ligne `PRÊT À PLANIFIER version=v0.9 sha=<40>`.
3. Propriétaire, dans l'admin : changement de l'accueil du site à H ; « Récupérer la version prête », essai à blanc (`essai: true`), « ESSAI FAIT » ; agent : lecture de l'essai (étape 3).
4. Admin : planification au moins 40 min avant H ; à **H − 30 min**, `repository_dispatch` `publier-version` ; le mécanisme vérifie, construit (≈ 2 min), attend ; à **H** : poussée du commit de fusion préparé sur `main` (PR « fusionnée »), mise en ligne de la construction prête (≈ 10 à 30 s) ; V0.9 en ligne avant **H + 1 min** ; contrôle `--apres`, commentaire sur la PR.
5. Agent (étape 4, après « PUBLIÉ ») : vérifications, PR `main` → `dev`, bilan.
- Rien n'est poussé sur `publication/v0.9` ni sur `main` entre l'étape 2 et la sortie ; `dev` reste libre (sa mise en ligne attend la fin de la bascule dans le groupe `pages`).

## `versions.json`, archive, `CLAUDE.md`
- V0.8 : `archive`, `ref` = tête de `main` `e6550bf` (archivée par `archiver.mjs --id v0.8 --ref e6550bf…`, `--dry-run --keep` vérifié par `verifier.mjs --dir`, puis la branche `archive`) ; V0.9 : `actuelle`, `branch: "dev"`, `ref` = `a30acaf` (tête de `dev` au départ du lot, comme aux lots 5f et 5p) ; `latest: "v0.9"`. Le contenu publié est l'instantané (ce `ref` plus le seed, le correctif et ce lot).
- `CLAUDE.md` : avant 8 366 octets / 8 188 caractères ; après : projet du lot 9l (8 242 / 8 067) revu, ligne du mécanisme comprise (mesures en partie B).

## Plan du mécanisme et de ses essais
- `publier.yml` : `repository_dispatch` (`publier-version`), `workflow_dispatch` (mêmes champs) et `workflow_call` (essais seulement : `cible` et `base` de test, mise en ligne simulée) ; jobs `controle` (demande déjà reçue, vérifications ; groupe `publier-<id>`), `publier` (groupe `pages` : fusion préparée, construction, envoi, attente, bascule, mise en ligne), `compte-rendu` (toujours : résumé, commentaire avec l'`id`, contrôle `--apres`).
- Essais (jamais `main`) : lanceur `essai/publication-<n>` (lot-9m + un workflow d'appel), cible `essai/publication-<n>-cible` copiée de `dev`, Pull Request de test = celle de `lot-9m` → `dev` (ouverte pendant les essais) : bascule complète, `sha` faux, cible changée pendant l'attente, heure passée, essai, même `id` renvoyé et deux envois simultanés, annulation ; artefact comparé à une construction locale selon `pages.yml`.

## Étape 1 — préparation et essais (partie B)
- Archive V0.8 : `--dry-run --keep` (346 fichiers, 6,3 Mo, 0 lien non relatif) vérifié par `verifier.mjs --dir`, puis `archive` `5cd4337` → `bcc28cb` (seul `v0.8/` ajouté) ; `verifier.mjs` : 8 entrées propres, 404 connue de l'index `site-info.json` pour `/v0.6/` à `/v0.8/` ; `v0.8/build-info.json` : `archive`, `e6550bf`.
- `CLAUDE.md` : 8 366 → **8 240 octets** (marge 160), 8 188 → **8 071 caractères** (marge 329) ; lignes réécrites ou retirées copiées mot pour mot dans `conventions.md` (consolidation du lot 9m), avec les lignes des bilans 9a à 9l.
- Essais du mécanisme (lanceurs `essai/publication-<n>` = `lot-9m` `1c61961` + `publier.yml` + un workflow d'appel ; cibles `essai/publication-<n>-cible` = `e5719ee` ; Pull Request de test #209, base `dev`) :

| Essai | Résultat (commentaire sur #209) |
|---|---|
| S1, S13 : bascule complète (H + 11 min) | commit de fusion préparé, construit, envoyé, attente, **poussé 2,6 s et 2,4 s après H** sur la cible (= `refs/publication/<id>`), mise en ligne simulée, « OK » |
| S2, S8 : essai à blanc | « Essai réussi : prêt pour <heure> », rien poussé hors de `refs/publication/<id>` |
| S7 : S2 renvoyé (même `id`) | « Demande déjà reçue » |
| S11 + S12 : même `id`, poussés ensemble (même seconde) | S12 attend le contrôle de S11 (groupe `publier-<id>`), puis « Demande déjà reçue » ; S11 refusé (cible déplacée par S1 : « main a changé ») |
| S31 : `sha` ≠ tête de la PR | « sha a changé » |
| S4, S5 : heure passée, heure à 4 min | « heure passée », « heure trop proche » |
| S10 : cible au `.github` différent | « .github diffère » (piège du droit « workflows ») |
| S6 : cible poussée pendant l'attente | « main a changé pendant l'attente : rien poussé » |
| S14 : annulation pendant l'attente | « Annulée avant la bascule », cible intacte |

- **Même construction que `pages.yml`** (S13) : empreinte SHA-256 des 2 363 fichiers publiée par le mécanisme, comparée à une construction locale selon `pages.yml` (Recette = commit de fusion `459d60b`, `dev` `a30acaf`, `archive` `bcc28cb`) : 2 362 identiques, `Recette/site-info.json` identique hors de `genere`. **Écart trouvé et corrigé** (S6) : la variable `MAIN_SHA` du job était lue par l'assembleur (`--main-sha`) : `Recette/build-info.json` désignait la cible ; variables renommées `PUB_*`, contrôle ajouté (`build-info.json` = commit de fusion).
- Non essayé en réel (jamais `main`) : `deploy-pages` dans le mécanisme (mêmes actions et environnement que `pages.yml`), son relancement, et `repository_dispatch` (le fichier n'est pas encore sur `main`) ; essai à blanc de l'admin (étape 3) avant la sortie.

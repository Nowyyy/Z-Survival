# Publication planifiée (lot 9m)

`.github/workflows/publier.yml` publie une version à une heure précise, lancé par l'admin du site vitrine (`Nowyyy/Z-Survival-Website`) ou à la main. Il ne lit que le fichier de la **branche par défaut** (`main`). Plan et essais de la V0.9 : `Docs/ref/publication-v0.9.md`.

## Contrat
- Déclencheurs : `repository_dispatch` de type `publier-version` ; `workflow_dispatch` (mêmes champs) ; `workflow_call` pour les essais seulement (champs `cible` et `base` de test, mise en ligne simulée, jamais `main`).
- `run-name` : `Publication <version> <id>` ; champs (`client_payload` ou entrées) : `version` (`v0.9`, = `latest` de `versions.json` de l'instantané), `pr` (Pull Request `publication/v0.N` → `main`), `sha` (40 caractères, tête validée de l'instantané), `heure` (ISO 8601 avec fuseau, `2026-12-05T19:00:00+01:00`), `essai` (`true` : tout vérifier et construire, rien fusionner ni mettre en ligne), `id` (lettres, chiffres, `.`, `_`, `-` ; un id par demande, essai compris).
- `controle` (groupe `publier-<id>`) : demande déjà reçue (une exécution plus ancienne porte ce `run-name` : arrêt aussitôt, « Demande déjà reçue ») ; Pull Request ouverte vers `main`, du dépôt, tête = `sha` ; exécutions du `sha` : aucune en cours ni en échec, un « Tests » réussi ; version ; `main` ancêtre du `sha` et `.github` identique ; heure entre 10 min et 5 h (essai : format, fuseau, futur, et avis « acceptée / refusée si le déclenchement réel avait lieu maintenant ») ; en réel, attente que `pages.yml` soit libre.
- `publier` (groupe `pages`, partagé avec `pages.yml` ; essai : groupe propre ; environnement `github-pages` en réel) : commit de fusion « Create a merge commit » (`Merge pull request #N from Nowyyy/publication/v0.N`, titre de la PR) préparé une fois, poussé sur `refs/publication/<id>` ; construction comme `pages.yml` après la fusion (Recette = ce commit, `/dev/` = tête de `dev`, archives = `archive`), envoi de l'artefact, artefact relu (sinon renvoyé) ; attente de l'heure ; bascule : `main` et la PR revérifiées, **ce commit** poussé sur `main` (la PR passe « fusionnée »), mise en ligne de la construction prête (relancée une fois en cas d'échec).
- `compte-rendu` (toujours) : vérifications en ligne (`/Recette/build-info.json` = commit de fusion, `site-info.json`, `/`, `/Recette/jeu.html`, `/v0.N/` remplacée, `/dev/jeu.html`), résumé de l'exécution et **commentaire sur la PR** commençant par `Publication <version> <id>` : « OK : … en ligne », « Échec à l'étape … : raison », « Annulée … », « Demande déjà reçue », « Essai réussi : prêt pour <heure> ».

## Appel (jeton du site)
```
POST https://api.github.com/repos/Nowyyy/Z-Survival/dispatches
Authorization: Bearer <jeton du site> · Accept: application/vnd.github+json
{"event_type":"publier-version","client_payload":{"version":"v0.9","pr":"212","sha":"<40>","heure":"2026-12-05T19:00:00+01:00","essai":false,"id":"adm-20261205-1900"}}
```
- Réponse 204, sans numéro d'exécution : la retrouver par `GET /repos/Nowyyy/Z-Survival/actions/runs?event=repository_dispatch&per_page=20` (`display_title` = `Publication v0.9 <id>`), puis `GET .../actions/runs/{run_id}` (`status`, `conclusion`) et les commentaires de la PR (`GET .../issues/{pr}/comments`, celui qui contient l'`id`).
- **Annulation avant l'heure** : `POST /repos/Nowyyy/Z-Survival/actions/runs/{run_id}/cancel` ; rien n'est poussé sur `main` ; commentaire « Annulée avant la bascule ». Une nouvelle demande prend un **nouvel `id`**.
- Jeton du site : *fine-grained*, créé par le propriétaire (jamais par un agent), limité au seul dépôt `Nowyyy/Z-Survival`, droits **Contents : Read and write** (envoi de `repository_dispatch`), **Actions : Read and write** (lecture des exécutions, annulation) et **Pull requests : Read-only** (commentaires) ; date d'expiration notée et renouvelée ; gardé dans les secrets du serveur Cloud Run, jamais dans un dépôt. Aucun secret dans ce dépôt : le mécanisme n'utilise que `GITHUB_TOKEN` (`contents: write`, `pages: write`, `id-token: write`, `pull-requests: write`, `actions: read`, par job).

## Repli
- Admin indisponible : Actions → « Publication » → « Run workflow » (branche `main`), mêmes champs (`essai` d'abord), à H − 30 min ; ou fusionner la PR soi-même (« Create a merge commit ») à l'heure voulue : `pages.yml` publie alors comme au lot 8m (environ 4 min).

## Pièges GitHub (traités)
- Une poussée faite avec `GITHUB_TOKEN` ne lance aucun workflow : `pages.yml` ne tourne pas après la bascule, le mécanisme met en ligne lui-même ; `--apres` l'accepte (contrôle 2, exécution « Publication » dont la durée encadre la date du commit de `main`).
- `repository_dispatch` et `workflow_dispatch` lisent le fichier sur `main` seulement : `publier.yml` doit être sur `main` avant la sortie (branche `outil/publier`, fusionnée par le propriétaire).
- `GITHUB_TOKEN` n'a pas le droit « workflows » : si `.github` diffère entre `main` et l'instantané, la poussée serait refusée à l'heure ; le contrôle l'exige identique.
- Groupe `pages` : un job **en attente** dans un groupe est annulé par le suivant qui arrive ; le contrôle attend que `pages.yml` soit libre avant d'y entrer, puis le job tient le groupe de la construction à la mise en ligne (une mise en ligne de `dev` attend et reprend `main` à sa tête : jamais l'ancienne Recette).
- `main` sans protection ni ensemble de règles (relevé du lot 9m) ; environnement `github-pages` : branches `main` et `dev` (un `repository_dispatch` tourne sur `main`). Durée d'un job : 6 h au plus (`timeout-minutes: 340`, heure à 5 h au plus). « Fetching artifact metadata failed » : artefact relu avant l'heure et renvoyé, mise en ligne relancée une fois.

## Pour les joueurs
- À H : `/Recette/` passe à la nouvelle version en moins d'une minute (CDN purgé à la mise en ligne). Une page ouverte avant garde sa version jusqu'au retour au menu (lot 9m : message « Une nouvelle version est disponible », rechargement unique, jamais pendant une partie) ; la V0.8 n'a pas ce message (une page V0.8 ouverte reste en V0.8 jusqu'à son rechargement).
- Plus tard, avec la base de données (lots 7b et suivants) : le serveur refusera les écritures d'une version trop ancienne avec ce même message ; rien à faire maintenant.

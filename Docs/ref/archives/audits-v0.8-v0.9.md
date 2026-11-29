# Fiches archivées de Docs/ref

> Fiches terminées de `Docs/ref/` (audits, plans, relevés d'anciens lots), regroupées par `scripts/docs/archiver-ref.mjs` et recopiées **mot pour mot** (aucune modification). Chaque fiche est encadrée par deux commentaires ; le premier donne son ancien fichier, sa taille en octets et l'empreinte SHA-256 de son texte. Les chemins qu'elles citent sont ceux de leur époque. Renvoi : `<ce fichier>#<nom>`.

## Sommaire

- [fin-v08-audit — Audit de fin de V0.8 (lot 8l-A, lecture seule)](#fin-v08-audit) (ancien fichier `Docs/ref/fin-v08-audit.md`)
- [publication-v0.8 — Publication de la V0.8 (lot 8m) : plan et relevé](#publication-v0.8) (ancien fichier `Docs/ref/publication-v0.8.md`)
- [nettoyage-audit — Audit de nettoyage (lots 5c-A et 5c-A2)](#nettoyage-audit) (ancien fichier `Docs/ref/nettoyage-audit.md`)
- [nettoyage-docs-decisions](#nettoyage-docs-decisions) (ancien fichier `Docs/ref/nettoyage-docs-decisions.md`)
- [claude-md-consolidation — Consolidation de `CLAUDE.md` (lot 4g)](#claude-md-consolidation) (ancien fichier `Docs/ref/claude-md-consolidation.md`)
- [claude-md-v06 — `CLAUDE.md` pour V0.6 (lot 5f)](#claude-md-v06) (ancien fichier `Docs/ref/claude-md-v06.md`)
- [claude-md-v07 — `CLAUDE.md` pour V0.7 (lot 5p)](#claude-md-v07) (ancien fichier `Docs/ref/claude-md-v07.md`)
- [tests-decisions](#tests-decisions) (ancien fichier `Docs/ref/tests-decisions.md`)
- [tests-audit-annexe — Audit des tests — annexe (générée)](#tests-audit-annexe) (ancien fichier `Docs/ref/tests-audit-annexe.md`)
- [fusion-3k — Manifeste de fusion du lot 3k (atelier de l'interface)](#fusion-3k) (ancien fichier `Docs/ref/fusion-3k.md`)
- [passation-interface-4b — Passation : intégrer l'interface retenue dans le jeu (lot 4b, rework de l'interface)](#passation-interface-4b) (ancien fichier `Docs/ref/passation-interface-4b.md`)
- [integration-interface — Plan d'intégration de l'interface (pour le lot 4b)](#integration-interface) (ancien fichier `Docs/ref/integration-interface.md`)
- [sons-actuels — Sons actuels : inventaire mesuré (lot 3h)](#sons-actuels) (ancien fichier `Docs/ref/sons-actuels.md`)
- [debut-v09 — Début de la V0.9 (lot 9a) : relevé et plan](#debut-v09) (ancien fichier `Docs/ref/debut-v09.md`)
- [retour-menu-demontage — Démonter le retour au menu sans rechargement (lot 9d)](#retour-menu-demontage) (ancien fichier `Docs/ref/retour-menu-demontage.md`)

<a id="fin-v08-audit"></a>
<!-- fiche: fin-v08-audit | ancien: Docs/ref/fin-v08-audit.md | octets: 20162 | sha256: 34c82251db8de21c63aabca3987a1507816b81103feec215d840811552ee55ad -->
# Audit de fin de V0.8 (lot 8l-A, lecture seule)

> Relevé le 2026-11-15 sur `origin/dev` `7a49475` (seed 0.34, bilan 8k présent, `main` `4be0796` ancêtre de `dev`, CI de `dev` verte). Rien n'a été modifié hors de ce fichier. Les décisions sont en fin de fichier (§ 5) : le propriétaire répond « GO 8l », « GO 8l sauf … » ou modifie des numéros.

## 1. Tests
**Totaux** : Vitest 160 fichiers, 3 488 tests écrits, 10 103 assertions, **7 259 tests exécutés** (tous verts, 1 min 43 s en local) ; Playwright 67 fichiers, 761 tests écrits, 4 715 assertions ; **complet 1 620 exécutions** (bureau et mobile), **standard 565 exécutions** (bureau). Décompte : `scripts/tests/compter.mjs` (texte), exécutions : `budget.mjs`.

**CI standard de `dev`** (`tests.yml`, rejeu total à chaque fusion d'un lot : `tokens.css`, `helpers.js` ou `selection.json` touchés) : 5 dernières **450, 447, 436, 477, 449 s** ; médiane des 48 dernières réussies **439 s (7 min 19 s)**, 2 échecs sur 50. **Seuil du propriétaire (standard sur `dev` ≤ 7 min) dépassé.** Référence du lot 5n : rejeu total 6 min 31 s en 5 tranches. Dernière exécution (`43660442667`) : 7 tranches de 275 à **399 s** pour 258 s projetées : **déséquilibre**, car **237 exécutions du bureau sur 565 n'ont pas de durée mesurée** (toutes celles du menu, lots 8a à 8k : `studio` 32, `personnage` 31, `boutique` 24, `argent` 20, `menu-onglets` 19, `menu` 16, `options-menu` 11…) ; 161 en mobile. `pages.yml` : `quick` puis `deploy`, 141 à 196 s.

**Budget** (`tests/budget.json`, `budget-mesure.json`) : complet projeté 123,2 min cumulées, 11 tranches minimales (16 utilisées), 4,6 min ; **écart de +1 073 s avec la référence du lot 5n (6 320 s)**, au-delà de l'ajout maximal de 90 s par lot (cumul des lots 5q à 8k, en partie estimé).

| Zone | Vitest (tests / assertions) | e2e standard | e2e complet | Durée mesurée bureau standard / complet (s) |
|---|---|---|---|---|
| noyau, textes, outillage-tests | 751/1 821 ; 166/490 ; 218/827 | — | — | — |
| carte, siège, vagues, étages | 1 430/3 665 ; 740/1 899 ; 791/1 885 ; 425/1 078 | — | 67/226 ; 35/100 ; 24/135 ; 59/242 | 0 / 1 301 |
| combat, économie | 327/829 ; 328/892 | 4/17 ; 83/428 | 22/69 ; — | 328 / 469 |
| personnages, sons, rendu | 226/555 ; 338/831 ; 441/1 275 | 25/64 ; 20/112 ; 25/142 | 20/49 ; 27/118 ; 63/238 | 726 / 1 895 |
| interface, graphismes | 81/265 ; 80/465 | 153/941 ; 19/260 | 49/213 ; — | 1 516 / 1 814 |
| **menu** | 211/1 099 | **124/1 697** | — | **non mesurée** |
| jeu, accueil, publication, pages techniques | 198/450 ; 194/497 ; 204/646 ; 169/445 | 33/97 ; 29/225 ; 33/260 ; 4/39 | 48/187 (pages) | 511 / 779 |

(Vitest compté par zone : un fichier de plusieurs zones compte dans chacune ; aucun seuil par zone n'existe, seuls les seuils globaux ci-dessus.)

**Doublons certains** (même état de page chargé deux fois ; [n] = assertions) :
- **A** `menu.spec.js:86` (en-tête, onglets, Jouer, 44 px, axe) [13] et `menu-onglets.spec.js:51` (garde-fou : scène, bandeau, record, portes, 44 px, axe) [19] : mêmes 3 tailles, même adresse, même état ; deux axe identiques. Fusion dans `menu-onglets:51` (boîtes et 44 px de A gardés, un seul axe) : 32 → 31 ; −3 tests, −3 chargements.
- **B** `menu.spec.js:72` et `menu-onglets.spec.js:227` (garde-fou) : même chargement en mouvement réduit à 932 × 430 ; fusion dans `menu-onglets:227` : 8 → 7 ; −1 test, −1 chargement.
- **C** `sons-volumes.spec.js:183` [2] ⊂ `options-menu.spec.js:169` (garde-fou) [14] : même suite (couper, retour, JOUER, `getState().audio`) ; l'assertion des gains `{effets:0, musique:0}` passe dans `options-menu:169` : 16 → 15 ; −1 test, −1 lancement de partie.
- **D** fichiers chargés au démarrage de la partie : `graphismes.spec.js:495` [12], `lampes.spec.js:147` (premier segment) [7] et `perf.spec.js:32` [4] chargent la même partie (`&nospawn=1&lum=off`, 667 × 375) et vérifient la même liste (123 fichiers, ni lampes ni `?perf`). Tout dans `graphismes:495` (+ `lumieres.json`, panneau `#perf-panel` absent, `getState().perf` nul) : 23 → 19 sans perte ; −1 test, −2 chargements de partie.
- **F** (recouvrement fort) `sons-volumes.spec.js:48` (garde-fou par motif « tailles ») [16] et `options-menu.spec.js:51` (garde-fou, fichier entier) [37] : même écran Options du menu, même axe, à 932 et 667. Fusion dans `options-menu:51` (taille à encoche ajoutée à sa boucle) : 53 → 52 ; −2 chargements, −2 axe.
- **E** (non proposé) le compte des 36 fichiers du démarrage du menu est écrit trois fois (`boutique:276`, `personnage:197`, `studio:231`) mais chaque test a besoin de son chargement : aucun gain de temps, fichiers garde-fous : **garder**.
- **Recouvrements partiels gardés** : `menu:182`/`:340`, `menu-onglets:173/444/463`, `studio:502`, `boutique:566`, `options-menu:199`/`sons-volumes:196`, `sons-menu:98`/`sons-menu-musique:23`, `caisses-pitie:188`/`ouverture:141`, `argent`/`medailles`/`sauvegarde` (pages ou modes différents).

**Tests devenus inutiles** : **aucun certain**. Les « aucune écriture » restants sont des visites sans action (toujours vrais et utiles) ; les achats et gestes vérifient `zs.save.v2` depuis le lot 8h. `menu-garde.test.js` (aucune arme dans le menu) et les tests de `chutes` (statistique, plus objet) sont des garde-fous valides. `helpers/caisses-lot-8e.json` **reste nécessaire** (`caisses.test.js:14`, `ouverture.test.js:305` : moteur testé sur neuf caisses). `medailles:190` (sauvegarde v2 sans médailles, d'entre les lots 8h et 8k) : garder jusqu'après la publication (même domaine que `/dev/`). `persos-integres` (anciens fichiers du lot 5e jamais demandés) : garde-fou, garder. **Titres et raisons périmés** (texte seulement) : `studio:226` (« 33 … 34 » pour 36/37), `lampes:147` (« 115 » pour 123), `ouverture:141` (« aucune écriture »), raisons de `selection.json` pour `boutique`, `personnage`, `ouverture`, `sons-volumes`, `studio` (« prix jamais prélevés », « aucune écriture », « 31 fichiers »).

**`@instable`** : `interface-atelier-ecrans.spec.js:49`, `atelier-detail.spec.js:93` (palier complet seulement, pages techniques du lot 13). Aucun `fixme`, `only`, ni saut dû à un échec mobile ; sauts voulus (`menu-onglets:334` « défile au doigt » en mobile seulement, jamais vu par la CI standard).

**Gain estimé** : A à D et F : −6 tests, ≈ 9 chargements (dont 2 parties et 1 lancement), −7 axe, ≈ 25 à 40 s cumulées (≈ 5 s par tranche). **Le vrai gain est l'équilibre** : tranches mesurées (moyenne 351 s, la plus longue 399 s) → avec les durées réelles, ≈ 400 s au total (−50 s) en 7 tranches, ≈ 355 s (−95 s, sous 7 min) en 8 tranches.

## 2. Code et données morts
- **Six anciens dessins de caisses** (`bois`, `elite`, `recrues`, `legendes`, `mode`, `couture` ; les données n'utilisent que `militaire`, `veterans`, `tenues`) : `js/core/caisses.js:19` (`MODELES`, défaut `'bois'` l.90), `js/menu/boutique.js:53-108` (`DESSINS.bois/elite`, `POINTS`, `FORMES`), `js/menu/ouverture/modeles.js:68-130`, `js/menu/ouverture/scene.js:192-198` (`T.bois` reste : piles du hangar), `css/menu.css:3669-3694, 3925-3949, 4000-4013` (`.e3-bois`, `.e3-coffre*`, `.e3-caisse-recrues…`), `css/ouvertures.css:41-51`. Tests touchés : `caisses.test.js:35-53, 105` et `ouverture.test.js:305` (référence `caisses-lot-8e.json` gardée, ses dessins ramenés aux trois actuels). **Défaut trouvé** : `--ouv-couture` déclaré deux fois dans `.e3-ouverture` (l.51 couleur de caisse, inutilisée ; l.66 couture, qui l'emporte) : retirer l.51 ne change rien.
- **Moteur d'avant la pitié** (`tirerN`, `tirer`, `tirer10`, `bornes`, `resume`, `chances` de `caisses.js`) : lu seulement par `caisses.test.js` ; **garder** (référence du moteur, sauf avis contraire).
- **Exports jamais lus** (zéro référence, tests compris) : `js/game/skeleton.js` (`THIGH`, `SHIN`, `FOOT`, `UPPER`, `FORE`, `HAND`, `HIP_X`, `SHOULDER_X` ; seul `STRIDE` est lu ; en-tête qui cite `character.js` disparu), `character-v2.js:121-134` `rigidShared`, `caisses.js:293` `PITIE_DEFAUT`, `graphics.js:68` `ORIGINS`, `progression.js:18` `REFUS`, `synth.js:17` `LAYER_TYPES`.
- **Module mort** `js/lots.js` (journal de `/dev`, retiré au lot 5g) : aucune page ni script ne l'importe ; lu par `lots.test.js`, `atelier-hygiene.test.js`, listé par `structure.test.js:5`.
- **Armes** : aucune dans les données du menu ; restent des commentaires (`menu.css:2363`, `equipement-etat.js:41`) ; `e9-sil-arme` (fusil décoratif de la silhouette) est vivant. **Ancien nom « Monnaie bleue »** : plus dans aucun texte ; clés `game.end.bleu`, `game.hud.bleuManche`, `game.menu.debogage.bleus` (nom interne) : garder (lot 9b : renommées `game.end.medailles`, `game.hud.gainsManche`, `game.menu.debogage.medailles`). **Anciennes caisses dans les données** : aucune (seul le commentaire `_provisoire` de `caisses.json`).
- **Clés de textes orphelines** : 0 (`fr`, `en`, `accueil.*`) ; `en.json` (12 clés, jamais chargé) garde la règle des deux langues. Fichiers de données : tous lus. Liens morts vers les pages techniques : aucun.
- **`css/tokens.css`** (24 237 o) : non référencés **certains** `--game-repair-panel`, `-ring`, `-track`, `-text` (hors `NAMES` de `palette.js`), `--menu-lune`, `--menu-lune-halo` (`.menu-lune` lit `--e8-lune`), `--menu-ligne` : **514 o** → 23 723 o. Lus par `tokens.test.js` seulement : `--color-success-surface`, `--duration-fast` (62 o) : garder. Probables `--game-trousers`, `-zombie-clothes`, `-zombie-trousers`, `-tree` (exigés par `readPalette`) : garder.
- **`css/base.css`** (10 747 o, bloquant sur l'accueil) : bloc `.changelog*` l.408-506 mort depuis le lot 5g-B : **2 422 o**. **`css/ouvertures.css`** : `--ouv-mur`, `--ouv-pile-clair`, `--ouv-pile-sombre`, `--ouv-flamme-coeur` morts.

## 3. Documentation
- **Fiches à mettre à jour** : `menu-principal.md` (en-tête « lot 8a », 27/120 fichiers → 36/37 et 123 à 126, « aucun son », Lighthouse 79/89, mode d'emploi des données : six emplacements, `rarete`, trois caisses, `type`/`modele`/`pitie`, chances par rareté) ; `sauvegarde-v2.md` (« plan », clés `bleu.*` jamais créées, E2-7 et en-tête d'avant le lot 8k, six outils, prix en médailles) ; `options-graphiques.md` (E5 du menu, Son et deux volumes au pas de 1 % gardés dans `zs.device.v1` avec `son`, 14 options) ; `debug.md` (`tirtraverse`, `coups`, `ouverture`, outil de débogage du menu, « argent (vide : solde) ») ; `sons-menu.md` (« rien n'est fait », `js/core/synth.js`, 36/37) ; `lampes.md:50` (seuil des tirs : dessiné < 43) ; `tests-paliers.md` (19 zones, stockage `zs.save.v2` et `zs.device.v1`, job `e2e` de `pages.yml` retiré, « Publier une version » contraire à `dernier-complet.json` nul) ; `publication-versions.md` (job `e2e`, `/next/`, fin de version en deux lots, seed collé avant la Pull Request) ; `site-adresses.md` (`zs.save.v2`, textes `accueil.*.json`, `atelier-sons-menu.html`) ; `controle-publication.md:35` (contrôle 1 : `lot-5o.md` en dur, sinon le dernier bilan) ; `correctifs-8j.md:13-16` (tableau de la partie A marqué périmé, liste finale de `tirs-traversables.json`). `economie.md` : à jour.
- **Audits et plans terminés** (aucune lecture par le code) : `tests-audit*.md`, `tests-decisions*.md`, `tests-chargement.md`, `tests-allegement-*.md`, `nettoyage-*.md`, `docs-audit*.md`, `branches-audit.md`, `claude-md-*.md`, `fusion-3k.md`, `interface-actuelle.md`, `personnages-actuels.md`, `sons-actuels.md`, `integration-interface.md`, `integration-sons.md`, `passation-interface-4b.md`, `atelier-*.md`, `verification-versions.md`, `versions-correspondance.md`. **Lus par des tests ou écrits par des scripts** (restent) : `fusion-3j.md`, `integration-personnages.md`, `interface-a-integrer.md`, `interface-integree.md`, `personnages-integres.md`, `etage.md`, `environnement.md`, `ecarts-modele.md`, `sons-integres.md`, `passation-personnages-4b.md`, `sons-a-integrer.md`. `regrouper.mjs` ne traite que `Docs/lots` ; `conventions.md` (interdit ici), `publication-versions.md`, `tests-paliers.md` et le seed citent plusieurs de ces chemins (`claude-md-*`, `tests-decisions`, `affinage.md`).
- **Liens morts** (`auditer.mjs`) : 0 lien Markdown cassé ; 13 chemins introuvables : `fusion-3g.md` (bilans et audits historiques, non corrigé au lot 5m), `nettoyage-plan-ancien-annexe.md`, six gabarits `v0.N.md` (faux positifs) ; chemins de fichiers disparus dans `site-adresses.md`, `publication-versions.md`, `sons-menu.md`, `tests-paliers.md`.
- **Bilans** : `lot-5p.md` (publication de la V0.7) **encore séparé** ; essai à blanc `regrouper.mjs --version v0.7 --garder lot-5a --dry-run` : 7 bilans, supprimerait `lot-5p.md` (11 804 o) après vérification octet pour octet et SHA-256 ; aucun test ne lit son chemin. `lot-5a.md` reste séparé. Bilans de la V0.8 : séparés (après la publication).
- **Lignes fausses à reprendre au lot 8m** — `CLAUDE.md` (8 230 o, marge 170 o) : l.58 `zs.save.v1` partagée → `zs.save.v2` (`progression.js`, ZS2) ; l.60 « tout est conservé à la mort » → jaune remise à 0, diamants et médailles écrits au gain ; l.51 « aucun fichier audio » (MP3 du logo) et `atelier-sons-menu.html` ; l.30 exception `--ouv-*` (`ouvertures.css`) ; l.61 Options E5 du menu, son et volumes dans `zs.device.v1` ; l.44/46 « meubles … bloquent tout » (tirs au-dessus des meubles dessinés sous 43 et à travers les grilles) ; l.34 bleu des diamants et bronze des médailles ; aucune ligne « Menu principal » (le seed la croit présente). `conventions.md` : aucune ligne des bilans 5q et 8a à 8k reportée ; l.10 (`--ouv-*`), l.11 (`accueil.*.json`), l.50 et l.431 (`zs.save.v2`, `zs.device.v1` écrite aussi par le menu), l.466-467 (champ `son`, verrouillage en partie), l.478 (débogage du menu), l.481 (fin de version en deux lots), notes de péremption pour l.287, 293, 358, 380, 382, 383, 410, 461.

## 4. Branches (`git ls-remote --heads origin`, 15 têtes)
| Branche | Fusionnée dans `dev` | Version | Dernier commit | Proposition |
|---|---|---|---|---|
| `main`, `dev` | — | — | `4be0796` 09/11, `7a49475` 15/11 | protégées |
| `archive` | non (orpheline, normal) | V0.1 à V0.6 | `eab1a3f` 09/11 « Archive V0.6 » | protégée |
| `lot-5q` | oui (0 absent) | V0.8 | `a27be6d` 09/11 | garder (version en cours) |
| `lot-8a` à `lot-8k` (11) | oui (0 absent chacune) | V0.8 | `941acd2` 10/11 … `bb22fe8` 15/11 | garder (version en cours) |
| `lot-8l` | (ce lot) | V0.8 | — | garder |

**Aucune branche à supprimer** : celles de la V0.7 et d'avant, `essai/*` et `claude/*` sont déjà absentes du dépôt distant. Étiquettes `v0.2` à `v0.6` présentes (ni ajoutées ni retirées). La liste des commandes de suppression sera donc vide en partie D.

## 5. Décisions (réponse en une fois : « GO 8l », « GO 8l sauf n, m » ou numéros modifiés)
1. Fusion **A** : `menu.spec:86` dans `menu-onglets:51` (un seul axe) : −3 tests, −3 chargements, 32 → 31 assertions.
2. Fusion **B** : `menu.spec:72` dans `menu-onglets:227` : −1 test, −1 chargement, 8 → 7.
3. Fusion **C** : `sons-volumes:183` dans `options-menu:169` (assertion des gains reprise) : −1 test, −1 lancement de partie, 16 → 15.
4. Fusion **D** : `perf:32` et le premier segment de `lampes:147` dans `graphismes:495` : −1 test, −2 chargements de partie, 23 → 19.
5. Fusion **F** : `sons-volumes:48` dans `options-menu:51` (encoche ajoutée) : −2 chargements, −2 axe, 53 → 52.
6. Titres et raisons périmés corrigés (`studio:226`, `lampes:147`, `ouverture:141`, raisons de `selection.json`) : texte seulement, assertions inchangées.
7. **Mesurer les 398 exécutions sans durée** (237 bureau d'après le rapport JSON de la CI de `dev`, artefact `rapport-standard` ; 161 mobiles mesurées seules en local, méthode T4 du lot 5n) et les ajouter à `tests/budget-mesure.json` par `budget.mjs --completer-mesure` (fichier hors de la liste autorisée du prompt : à accepter explicitement) : tranches équilibrées, ≈ −50 s sur le standard.
8. Si, après 7, le rejeu total de la CI de `lot-8l` dépasse encore 7 min : `standardCibleSecondes` 400 → 340 (8 tranches, `tranchesMaxStandard` inchangé) : ≈ −45 s de plus, une tâche de plus par push.
9. Référence de durée du complet remise à la mesure après 7 (`--remettre-reference`, comme T6 du lot 5n ; « ce n'est pas un allègement ») : l'erreur « +1 073 s » disparaît, `ajoutMaxParLotSecondes` reste 90.
10. Retirer les six anciens dessins de caisses (code, `menu.css`, `ouvertures.css` dont la double déclaration de `--ouv-couture`) ; `caisses-lot-8e.json` gardé, ses dessins ramenés aux trois actuels (`caisses.test`, `ouverture.test` : mêmes assertions).
11. Retirer les exports morts (`skeleton.js` × 8 et son en-tête, `rigidShared`, `PITIE_DEFAUT`, `ORIGINS`, `REFUS`, `LAYER_TYPES`).
12. Retirer `js/lots.js` avec `lots.test.js` et ses lignes dans `atelier-hygiene.test.js` et `structure.test.js` (assertions comptées avant / après).
13. Retirer les 7 jetons morts de `tokens.css` (−514 o, rejeu total de la CI) et les 4 de `ouvertures.css`.
14. Retirer le bloc `.changelog*` de `base.css` (−2 422 o, fichier bloquant de l'accueil).
15. Commentaires périmés corrigés (`menu.css:2363`, `equipement-etat.js:41`, `_provisoire` de `caisses.json`) : aucun effet.
16. Mettre à jour les 11 fiches listées au § 3 (sans toucher `CLAUDE.md` ni `conventions.md`).
17. Regrouper les audits et plans terminés **non cités** par `CLAUDE.md`, `conventions.md` ou le seed et lus par aucun code dans `Docs/ref/archives/audits-v0.4-v0.7.md` (extension de `regrouper.mjs` avec la même vérification octet pour octet ; citations des fiches corrigées) ; les fichiers cités ou lus restent.
18. Regrouper `lot-5p.md` dans `Docs/lots/versions/v0.7.md` (`regrouper.mjs`, garantie 6) et corriger la citation de `controle-publication.md`.
19. Liens morts : corriger ceux des fiches mises à jour (16) ; `fusion-3g.md` et les gabarits `v0.N.md` laissés tels quels (bilans et documents historiques).
20. Branches : aucune suppression (aucune branche hors V0.8 sur le dépôt distant) ; liste vide notée en partie D.

## Décisions au GO
Réponse du propriétaire (2026-11-15) : « go 8l » : **décisions 1 à 20 acceptées**, aucune refusée ni modifiée (la 7 vaut accord explicite pour `tests/budget-mesure.json`). Question jointe : pourquoi ne pas supprimer les branches de la V0.8 une fois `lot-8l` dans `dev` ? Réponse : rien ne l'empêche techniquement (toutes fusionnées, 0 commit absent) ; la règle du seed les garde jusqu'à la fin de la version, et l'agent ne peut pas supprimer (serveur des sessions) : les commandes sont données en partie D, facultatives.

## Branches : commandes pour le propriétaire (partie D)
Décision 20 : **aucune branche hors V0.8** sur le dépôt distant, donc rien à supprimer selon la règle du seed (branches de la version en cours gardées). **Facultatif, à ta décision** (réponse à ta question au GO) : une fois `lot-8l` fusionné dans `dev` (CI verte), les branches de lot de la V0.8 n'ont plus aucun commit absent de `dev` ; tu peux les supprimer maintenant ou après la publication (lot 8m). Vérifie d'abord qu'aucune session n'y travaille. L'agent ne les supprime pas (le serveur des sessions refuse les suppressions). Une commande par ligne, depuis ton dépôt local ; ou sur GitHub : onglet « Code » → « Branches » → icône de corbeille de chaque branche. **Jamais** `main`, `dev` ni `archive`.
```
git fetch origin --prune
git push origin --delete lot-5q
git push origin --delete lot-8a
git push origin --delete lot-8b
git push origin --delete lot-8c
git push origin --delete lot-8d
git push origin --delete lot-8e
git push origin --delete lot-8f
git push origin --delete lot-8g
git push origin --delete lot-8h
git push origin --delete lot-8i
git push origin --delete lot-8j
git push origin --delete lot-8k
git push origin --delete lot-8l
```

<!-- fin de la fiche: fin-v08-audit -->

<a id="publication-v0.8"></a>
<!-- fiche: publication-v0.8 | ancien: Docs/ref/publication-v0.8.md | octets: 9002 | sha256: b437daae2b50fe6085019dc9cd5095bec16a79ed7de1c79c95579c9a70da715c -->
# Publication de la V0.8 (lot 8m) : plan et relevé

> Relevé le 2026-11-15 sur `origin/dev` `df723e8` (seed **0.35 déjà collé par le propriétaire**, commit « Update print statement… » qui ne touche que `Docs/seed.md` ; bilan 8l présent ; bloc `[v0.8]` présent), `main` `4be0796` ancêtre de `dev`, `archive` `eab1a3f` (V0.1 à V0.6). Procédé : `publication-versions.md` (étapes 0 à 8, leçons des lots 5f et 5p) et `controle-publication.md`. Rien ne change pour le joueur.

## Contrôle `--avant` de départ (partie A) : 5 KO, tous attendus
| Contrôle | Résultat | Classement |
|---|---|---|
| CI de dev | KO : Pages en cours sur `df723e8` ; Tests : dernier commit testé `2b31c7d`, depuis : `Docs/seed.md` (ignoré) | **attendu** (exécution Pages lancée par le seed, terminée verte `43724989699` juste après) |
| versions.json | KO : `latest` v0.7 comme sur `main` | **attendu** (partie B) |
| évolutions après publication | KO : 11 lots v0.8 | **attendu** (vides une fois `latest` = v0.8) |
| seed | KO : cite V0.8, `latest` v0.7 | **attendu** (le seed 0.35 est en avance ; OK après la partie B) |
| palier complet | KO : aucun palier ; `dernier-complet.json` nul | **attendu** (partie C) |
| fraîcheur, dev (bilan `lot-8l.md`), main ancêtre, Pull Requests, noms (`[v0.7]`), CLAUDE.md (8 049 c. / 8 230 o.), construction et site, workflows, branches, dépendances | OK | — |
> **Aucun ATTENTION ni NON VÉRIFIABLE.** Sortie complète : message du commit « Lot 8m-A ». Écart au prompt : le seed n'est plus un KO attendu en partie C (déjà collé) ; l'arrêt de l'étape 2 demandera seulement de confirmer qu'il est définitif.

## Ordre des gestes
1. **Agent, A** : ce relevé, commit, push de `lot-8m`.
2. **Agent, B** : archive de la V0.7 (`archive`) ; `versions.json` ; `CLAUDE.md` et `conventions.md` consolidés ; contrôle 1 généralisé ; entrée `lot-8m` du journal et bloc `[lot-8m]` (`afficher: non`) ; tests liés à `versions.json` ; garanties 1 et 4 ; CI standard de `lot-8m` ; push. **Arrêt 1.**
3. **Propriétaire** : fusion de `lot-8m` dans `dev` (« Create a merge commit »), « GO complet ».
4. **Agent, C** : branche `essai/complet-<n>` = `origin/dev` ; rien poussé sur `dev` pendant l'exécution ; contrôle `--avant`. **Arrêt 2.**
5. **Propriétaire** : seed définitif (déjà fait : 0.35), « GO contrôle ». **Agent, D** : contrôle `--avant` sans KO. **Arrêt 3.**
6. **Propriétaire** : Pull Request `dev` → `main` « V0.8 », « Create a merge commit » (vérifier la branche), `pages.yml` lancé par le push (aucun déclenchement manuel), « PUBLIÉ ». **Agent, E** : `--apres`, site, Lighthouse, bilan ; **propriétaire** : Pull Request `main` → `dev`.

## Archivage (V0.7 = tête de `main`, `4be0796`, même jeu que `3740ffd` : seul `data/changelog.json` diffère)
```
git fetch origin && node scripts/versions/archiver.mjs --id v0.7 --ref 4be0796d5e5058f1a5de1686878f29df8716dbe3 --dry-run --keep
node scripts/versions/verifier.mjs --dir <dossier stage de l'essai> --ids v0.7
node scripts/versions/archiver.mjs --id v0.7 --ref 4be0796d5e5058f1a5de1686878f29df8716dbe3
node scripts/versions/verifier.mjs && git ls-remote --heads origin archive
```
Essai à blanc fait en A : 268 fichiers, 5,2 Mo, 0 lien non relatif, `build-info.json` canal `archive`, `ref` `4be0796`. Le canal `archive` de `v0.7/jeu.html` est écrit par l'assembleur. L'outil pousse `archive` lui-même (seule exception à « `lot-8m` seule »).

## `versions.json`
`latest: "v0.8"` ; V0.7 `actuelle` → `archive`, `ref` `3740ffd` → `4be0796` (tête de `main` archivée, note réécrite) ; **V0.8** : `branch: "dev"`, `ref` `df723e89…` (« dernier commit de `dev` sans ce lot », comme aux lots 5f et 5p ; un seul parent : le commit du seed), `date: "2026-11-15"`, `entry: "jeu.html"`, `status: "actuelle"`, `title` = description de `[v0.8]` bornée à 120 (`cleanText`), `note` des thèmes. Tests adaptés : `versions-schema`, `versions-archiver`, `publication.test` (site-info réel : Recette V0.8, évolutions vides), `publication.spec` (évolutions fictives `v0.8` → `v0.9`) si nécessaire.

## `CLAUDE.md` (8 230 o / 8 049 c. → 8 240 o / 8 064 c. ; marges 160 et 336)
| Ligne | Avant | Après |
|---|---|---|
| 10, 22 | assemble « aperçu local, `site-info.json` : conventions (lot 5f) » ; Fin de version : allègement, nettoyage (`regrouper.mjs`), publication | « aperçu local : `conventions.md` » ; en deux lots, `publication-versions.md` |
| 30, 34 | aucune couleur hors `tokens.css` ; jaune (argent) | sauf `--ouv-*` de `css/ouvertures.css` ; + bleu (diamants), bronze (médailles) |
| 44, 46 | tirs « à travers les fenêtres » ; meubles « bloquent tout » | + grilles, meubles dessinés sous 43 (`correctifs-8j.md`) ; « (tirs : voir Tir) » |
| 51 | « aucun fichier audio » ; `sons.html` | seul fichier audio : MP3 du logo ; + `atelier-sons-menu.html` |
| 58, 60, 61 | `save.js`, `zs.save.v1` partagée ; « tout est conservé à la mort » ; Options (E2-12), `zs.device.v1 (v2)` | `progression.js`, `zs.save.v2`, ZS2, v1 ignorée, `sauvegarde-v2.md` ; jaune à 0 à chaque partie, diamants et médailles écrits au gain, `economie.md` ; + menu E5, son et volumes |
| 64 | index « Détails … lots 3e, 4g, 5f, 5p » | retiré (mot pour mot dans `conventions.md`) ; **ajout** « Menu principal (lots 8a et suivants) » |

## `conventions.md`
Anciennes lignes de `CLAUDE.md` mot pour mot dans une nouvelle section « consolidation du lot 8m » (lignes déplacées) ; nouvelle section « Lignes des bilans des lots 5q et 8a à 8l (V0.8) » ; notes *(Lot 8m : …)* de péremption aux lignes 10, 11, 50, 287, 293, 358, 380, 382, 383, 410, 431, 461, 466-467, 478, 481 (audit 8l § 3).

## Contrôle 1, bilans
Contrôle 1 : le bilan cité est **le dernier bilan séparé dans l'ordre des lots** (numéro, puis lettres : `lot-9z` < `lot-10a`, `lot-8z` < `lot-8aa`) ; plus aucun nom écrit en dur ; tests mis à jour. Bilans : **pas de regroupement de la V0.8** dans ce lot : `publication-versions.md` (note du lot 8l, étape 7) le place au nettoyage de la fin de version suivante (« bilans de la version précédemment publiée ») ; `lot-8m.md` et `lot-5a.md` restent séparés.

## Étape 2 (partie C, 2026-11-15)
- **Fusion** : `lot-8m` → `dev` par l'agent, **à la demande explicite du propriétaire** (« Fait la fusion et le merge commit puis Go complet ») : Pull Request [#142](https://github.com/Nowyyy/Z-Survival/pull/142), « Create a merge commit » → `dev` `87a957b` ; CI de `lot-8m` verte avant (`43729977258`), CI de `dev` verte après (Tests `43731295598` 5 min 38 s, Pages `43731295571`).
- **Palier complet** : `essai/complet-13` = `origin/dev` = `87a957b` (le dernier numéro employé était 12, lot 5p) ; exécution `43731906999` (création de la branche), **verte**, 7 min 09 s, 16 tranches (la plus longue : n° 1, 6 min 24 s), aucune relance ; rien poussé sur `dev` pendant l'exécution.
- **Contrôle `--avant`** sur `87a957b` : **PRÊT À PUBLIER**, aucun KO. Tous OK (bilan cité `lot-8l.md` ; CI de dev : tête testée ; `versions.json` : latest v0.8 (`df723e8`), v0.7 archivée (`4be0796`) ; `[v0.8]` « V0.8 » ; évolutions vides ; seed 0.35 « Recette citée V0.8 », dernier commit `df723e8` par le propriétaire ; `CLAUDE.md` 8 064 c. / 8 240 o. ; construction et site, canaux `release` et `dev`, dossiers `v0.1` à `v0.7` ; workflows identiques ; branches ; dépendances), sauf **une ATTENTION attendue** : palier complet, `tests/dernier-complet.json` vaut `null` (choix du propriétaire), `essai/complet-13` « même code que dev ».
- **Seed** : déjà collé (0.35, `df723e8`) avant ce lot : ce n'est plus un KO. Une fois le seed confirmé définitif, l'étape 3 refera le contrôle sur `dev`.

## Étape 3 (partie D, 2026-11-15)
- « GO contrôle » reçu ; `dev` inchangé depuis le palier complet (`87a957b`, fusion #142). Le dernier commit de `dev` n'est pas celui du seed (collé avant ce lot) : le dernier commit de `Docs/seed.md` reste `df723e8`, par le propriétaire (éditeur web), seed 0.35 « version publiée (Recette) : V0.8 ».
- **Contrôle `--avant` final** sur `87a957b` : **PRÊT À PUBLIER**, aucun KO. Deux ATTENTION, expliquées : (1) palier complet : `tests/dernier-complet.json` nul (choix du propriétaire), `essai/complet-13` même code que `dev` ; (2) branches : `lot-8m` (`e982c08`, commits de documentation C et D) pas encore dans `dev` : attendu, fusionné avec le bilan après la publication ; une branche `essai/*` (`essai/complet-13`, à supprimer par le propriétaire).
- **Gestes du propriétaire** : Pull Request `dev` → `main` « V0.8 », « Create a merge commit » (vérifier les branches : base `main`, comparée `dev`) ; aucun déclenchement manuel de `pages.yml` : la fusion le lance ; attendre `Pages` sur `main`, puis « PUBLIÉ ». Ensuite (partie E) : Pull Request `main` → `dev`, « Create a merge commit », sans « Resolve conflicts ».

<!-- fin de la fiche: publication-v0.8 -->

<a id="nettoyage-audit"></a>
<!-- fiche: nettoyage-audit | ancien: Docs/ref/nettoyage-audit.md | octets: 13937 | sha256: 78832a64cd41a63250eb17130ea5940d922205834f759239da5af3d7e8e1e321 -->
# Audit de nettoyage (lots 5c-A et 5c-A2)

Audit A : base `origin/dev` = `d18023c` (lots 5a et 5b), 5 novembre 2026. **Audit rafraîchi (A2)** : `origin/dev` = `20fa5c5` (lot 5d fusionné) intégré à `lot-5c` par le commit de fusion `c3a4379`, 6 novembre 2026, conteneur à 4 cœurs. Outil : `node scripts/nettoyage/auditer.mjs [--json <chemin hors dépôt>] [--court]` (Node natif, aucune dépendance, n'écrit rien dans le dépôt). Tableaux complets et preuves : `Docs/ref/archives/audits-v0.4-v0.7.md#nettoyage-audit-annexe`. Décisions du propriétaire : `Docs/ref/archives/audits-v0.4-v0.7.md#nettoyage-decisions` (`STATUT: VALIDE`). **Rien n'est supprimé en partie A ; aucun comportement du jeu ne change.**

## Rafraîchissement A2 (état fusionné `c3a4379`, avant toute suppression)
| Mesure | Valeur (A2) | Écart avec A |
|---|---|---|
| Fichiers suivis | 633 (js 164, css 16, data 55, scripts 77, tests 208, Docs 73, dev 2, fonts 8, vendor 5, 12 pages et `jeu.html`…) | +17 (lot 5d : oracles, harnais, tests d'identité, bilan) |
| Lignes | js 29 544 · css 4 888 · data 37 772 · scripts 8 157 · tests 42 968 · Docs 5 304 · pages 1 026 | js +585, scripts +923, tests +2 185 |
| `npm run build` | `_site/` : 263 fichiers, 5 328 665 o | +27 222 o |
| Site assemblé (`scripts/site/local.mjs --no-install`) | 929 fichiers, 21 588 359 o ; racine 267 fichiers, 5 332 295 o ; `next/` 265, 5 330 609 o | `next/` = `dev` 5d |
| JavaScript chargé par `jeu.html?test=1&seed=1` | 113 URL `.js`, aucune ressource en erreur ; ni `pose.js`, ni `character.js`, ni `sound-legacy.js` | = |
| `npm test` | 132 fichiers, 6 871 tests (6 861 réussis, 10 ignorés), 66 s | +3 fichiers, +30 tests |
| `npm run test:standard` | 1 021 s : lint 7,5 s, Vitest 63,2 s, Playwright 948,9 s (333 tests réussis ; fumée et 14 fichiers : rejeu total, `tests/selection.json` modifié par la partie A) | — |
| Appels / triangles (`budget-instant.mjs`) | eleve R1 62/38 479, R2 61/38 577, U1 67/39 635, U4 77/40 397 ; moyen 60/23 867, 59/23 965, 65/25 023, 75/25 785 ; faible 42/19 253, 42/19 351, 46/19 619, 54/20 377 | identiques |
| Six vues (`vues.mjs`) | R1 0,2195/419 · R2 0,2263/393 · U1 0,2144/224 · U4 0,2215/365 · voiture 0,2000/210 · hélico 0,2228/138 | identiques |
| Empreintes `trace-logique.mjs` (600 pas, finale / chaîne, 16 premiers caractères) | 1 `7e5fed6a1bcf6457`/`42afea80daaa3bbe` · 2 `3cab05cf38810eb6`/`00b7b38f31552fb3` · 3 `4b78adcd92477b6f`/`e5af31ead2954076` · 4 `dde468cb9e7f2fe7`/`f87dc57dd273be87` · 5 `42056a4014538ada`/`dc4e72e69f078252` · 6 `8a17408c5401a78a`/`c9e42519963901cd` | nouvelle référence (harnais du 5d) |
| Même harnais avec `--os` (exécution séparée) | 1 `7e5fed6a…` · 2 `3cab05cf…` · 3 `327e7ca1ff2fee1a` · 4 `dde468cb…` · 5 `42056a40…` · 6 `8a17408c…` ; os 38 à 209 par point | référence des matrices d'os |
| Lighthouse mobile `jeu.html` (5 passes) | 55, 38, 55, 55, 55 : **médiane 55** ; CLS 0,0016 | information seulement |

**Candidats après le lot 5d** : N1 inchangé (13 exports, 2 jetons, `tests/e2e/.gitkeep`). **`affine`** (`character-parts.js:98`) n'est plus réservé, mais reste **douteux** : `tests/unit/poses-identite.test.js:113` (garde-fou du 5d) exige que chaque export de l'oracle figé `tests/unit/helpers/oracle/character-parts.oracle.js` (intouchable) existe dans `character-parts.js` (accès calculé par `Object.keys` et `in`) ; le retirer casserait ce test : **non appliqué**. Les trois fichiers du 5d (`collision.js`, `pose-v2.js`, `character-parts.js`) n'ont aucun autre export mort. L'outil relève désormais ces accès calculés (`import * as X` puis `Object.keys(X)`, `k in X`, `X[k]`) : `atelier-analyse`, `collision-identite`, `lots`, `poses-identite` ; aucun des 13 exports de N1 n'est concerné. N2, N4, N5 : inchangés ; seuls les éléments approuvés par les décisions sont appliqués en partie B (N4 : 3 scripts sur 5 ; `planche-textures.mjs` et `stats-joueur.mjs` gardés). Aucun candidat nouveau. Phrases périmées (N5) : voir l'annexe F (numéros de ligne de l'état fusionné). Corrections de l'outil : liste des fichiers du 5d vidée (oracles « jamais candidats »), documents de l'audit ignorés sans plantage.

## Audit A (base `d18023c`, conservé pour comparaison)

## Étape 0 — refontes, compatibilité, graphe
1. Moteur 2D d'origine → Three.js (lot 1m) : le moteur 2D est parti ; il reste la salle du lot 1m (`world.json`, `decor.json`, `?map=salle`, `?empty=1`) : jamais candidate.
2. Ancien modèle de personnages : `js/core/pose.js` et `js/game/character.js` (434 lignes), importés si un personnage est « actuel » : `?perso=actuel`, ou repli quand `persos-choix.json` manque ou nomme une variante inconnue.
3. Ancien moteur de sons : `synth.js` reste le moteur des tirs, de la mélodie, des annonces, des impacts de décor et de l'interface ; seul le « pack d'avant » est mort en jeu (`sounds-legacy.json`, `sound-legacy.js`, `?sons=ancien`).
4. Anciennes textures : `?detail=0` (genres sans l'option `fine`, anciens blocs de portes, sans décor léger ni feux) ; le rendu « non fin » sert aussi au préréglage Faible.
5. Pages d'ateliers (lots 3g, 3h, 3j, 3k) : 9 pages techniques, plus `sauvegarde.html` (jamais candidate) ; `seed.md` les fait retirer au lot 13.
6. Compatibilité : `?perso=actuel`, `?sons=ancien`, `?detail=0`, `?murs=bas`, `?percee=0`, `?map=salle`, `?empty=1`.
7. Préréglages : `graphics.json` (personnages `A` ou `choix`, sang, VHS, ombres, `dprMax`, `texturesFines`, `decor`) ; code : `explicitParams` (`js/core/graphics.js:139-157` : `perso`, `sang`, `usure`, `detail`, `vhs`, `shadows`, `dpr`), `settingsFor` (`:160-194`), `presetSearch` (`:198-213`), `graphics-boot.js:15` (`gfx`).
8. Donc `?detail=`, `?vhs=`, `?shadows=`, `?dpr=` : **rien n'est proposé** (règle du lot). La valeur `actuel` n'est qu'acceptée par `PERSO_LOADS` (`graphics.js:11`) : aucun préréglage ne la choisit.
9. Graphe : `scripts/tests/lib/graphe.mjs` (imports statiques et dynamiques, `new URL`, chaînes `data/…json` et `css/…css`, `src`, `href` et importmap des pages), complété par l'outil : `url()` des CSS, chemins cités par les scripts et les tests, liens vers les pages.
10. « Dynamique » ici : `fetch`/`loadJson` à argument variable (enveloppes appelées avec des littéraux), gabarits `${mapDir}/…json`, `data/game/maps/${id}/…`, `${DIR}/…` (écarts), `${base}data/i18n/${lang}.json`, clés `` `game.gfx.${id}` ``, classes `` `p2-hit-${v}` ``, jetons `--game-${name}` (`palette.js`), énumérations `readdirSync` des tests. Aucun `import()` à argument variable dans `js/`, aucun accès calculé aux exports d'un module.
11. 568 constructions relevées (289 gabarits, 209 `readFileSync` de scripts et de tests, 23 `new URL`…) ; aucune ne vise un candidat proposé, sauf l'énumération de `scripts/sons/` (`atelier-sons-hygiene.test.js:98`), qui ne casse pas quand un fichier disparaît.
12. Réservés au lot 5d : `js/core/collision.js`, `pose-v2.js`, `character-parts.js` et les 16 fichiers de tests qui les importent (dont `persos-animations`, `persos-donnees`, `persos-variantes`, `lot1-regles`, `core-collision`).
13. Conséquence : `pose.js` est importé par `persos-animations.test.js` (lot 5d et garde-fou) ; `scripts/personnages/lib.mjs`, lu par 5 tests de personnages, importe aussi `pose.js`.
14. Le code « sans test » du lot 4e (`pose.js`, `character.js`, `?sons=ancien`, `?detail=0`) sert encore de **référence** à des garde-fous (budgets mesurés avec `&perso=actuel&sang=0&detail=0`, mur percé mesuré avec `&percee=0`).

## Références (avant toute modification, `origin/dev`)
| Mesure | Valeur |
|---|---|
| Fichiers suivis | 616 (js 164, css 16, data 55, scripts 74, tests 198, Docs 69, dev 2, fonts 8, vendor 5, 13 pages) |
| Lignes | js 28 959 · css 4 888 · data 37 768 · scripts 7 234 · tests 40 783 · Docs 4 890 · pages 1 026 |
| `npm run build` | `_site/` : 263 fichiers, 5 301 443 o |
| Site assemblé (`scripts/site/local.mjs --no-install`) | 929 fichiers, 21 533 915 o ; racine 266 fichiers, 5 305 073 o ; `next/` 265, 5 303 387 o |
| JavaScript chargé par `jeu.html` | 113 URL `.js` (114 avec `?fps=1`) ; le bilan du 5b disait 109 / 110 : ma mesure compte aussi les 2 fichiers de Three.js et le calculateur `sound-worker.js` |
| Paramètres d'URL | 31 (tableau C de l'annexe) |
| `npm test` | 129 fichiers, 6 841 tests (6 831 réussis, 10 ignorés), 81 s |
| `npm run test:standard` | 81 s (lint 7,5 s, Vitest 72,9 s ; aucun Playwright : rien de modifié) |
| Appels / triangles (`budget-instant.mjs`, ×2) | eleve R1 62/38 479, R2 61/38 577, U1 67/39 635, U4 77/40 397 ; moyen 60/23 867, 59/23 965, 65/25 023, 75/25 785 ; faible 42/19 253, 42/19 351, 46/19 619, 54/20 377 |
| Six vues (`vues.mjs`, luminance / couleurs) | R1 0,2195/419 · R2 0,2263/393 · U1 0,2144/224 · U4 0,2215/365 · voiture 0,2000/210 · hélico 0,2228/138 |
| Lighthouse mobile `jeu.html` (5 passes) | 34, 55, 55, 55, 55 : **médiane 55** ; CLS 0,0016 |
| `getState()` logique, graine 1, `wave=3`, 600 pas (copie `git worktree`) | empreinte `b2d813cc77707d0a` par défaut et sous `?gfx=faible` (7 zombies, 1 tué, t = 30 s) |

## Catégories (détail par candidat : annexe)
| Cat. | Candidats proposés | Octets | Lignes | Tests concernés | Risque | Recommandation |
|---|---|---|---|---|---|---|
| N1 | 13 exports morts (`runArena`, `activeCount`, `NATURES`, `ACTIONS`, `zombieSolidsOn`, `floorOfEnemy`, `gapToAll`, `MODES`, `LAYER_TYPES`, `EDGE`, `levelDbOf`, `stateById`, `screenPoint`), jetons `--space-8`, `--duration-normal`, `tests/e2e/.gitkeep` | ≈ 1 790 | ≈ 38 | aucun | faible | APPROUVER |
| N2 | `?murs=bas` (une condition de `js/game/main.js:126`, commentaires, combinaison `mursBas` de `scripts/tests/chargement.mjs:34`) | ≈ 60 | 1 | aucun | faible | APPROUVER |
| N3 | aucun (9 pages : garder jusqu'au lot 13) | (254 598 si tout) | (5 200) | 15 fichiers, tous avec des garde-fous | élevé | REFUSER |
| N4 | `scripts/modele/captures.mjs`, `plan-monde.mjs`, `planche-textures.mjs`, `scripts/sons/scene.mjs`, `stats-joueur.mjs` | 25 286 | 489 | aucun (3 listés comme sources dans `tests/selection.json`) | faible | au choix (outils ponctuels des lots 1b, 1c, 2b, 3g, 3i) |
| N5 | `Docs/ref/fusion-3g.md` (manifeste de fusion du lot 4b, cité par aucun fichier hors bilans) ; phrases périmées listées, non modifiées | 4 180 | 36 | aucun | nul | APPROUVER |
| N6 | liste seulement (annexe G) | — | — | — | — | rien à supprimer |
| N7 | aucun : les 8 paquets sont importés ou appelés | 0 | 0 | — | — | rien |
| N8 | douteux (ci-dessous) | — | — | — | — | garder |

**Gain estimé si N1, N2, N4, N5 sont approuvés** : 7 fichiers suivis en moins (616 → 609, sans compter les 4 ajoutés par ce lot), ≈ 560 lignes, ≈ 31 ko ; site publié : 0 fichier, ≈ −1,8 ko (seuls les exports de `js/` et les jetons sont publiés) ; JavaScript chargé par défaut : 113 → 113 ; tests retirés : 0 (0 min d'après `tests/budget-mesure.json`). Rendu, logique et Lighthouse : inchangés par construction (code jamais appelé).

## Douteux (N8) — preuve incomplète, non proposés
- **`?perso=actuel`, `pose.js`, `character.js`** (434 l., 20 291 o, plus l'aiguillage de `persos-loader.js`, `persos-params.js`, `persos-runtime.js`, `character-v2.js` et `game.js`) : `pose.js` importé par `persos-animations.test.js` et `scripts/personnages/lib.mjs` (tests du lot 5d) ; garde-fous mesurés avec `&perso=actuel&sang=0` (budgets de `atelier-carte`, `atelier-detail`, `argent` : plafond 30 000 / 240 de l'ancien modèle ; invariance de `persos-jeu` ; `persos-integres`) ; comparaison « actuel » d'`atelier-personnages.html` ; repli du chargeur sans table. Le retirer demande de remesurer ces références (lot à part, après le 5d).
- **`?sons=ancien`, `sound-legacy.js`, `sounds-legacy.json`** (700 l., 14 948 o) : garde-fous `sons-integres.test.js` (l. 33, 85-110, 247-278 : import dynamique exigé), `sons-integres-ambiances.test.js:71`, `atelier-sons-hygiene.test.js:76`, `data-sons*.test.js` (assistant `sons-anciens.js`) ; `atelier-sons.html` compare à ces recettes ; `scripts/sons/integrer.mjs` écrit le fichier. Même la seule partie « jeu » (≈ 45 l.) touche un garde-fou.
- **`?percee=0`** : garde-fou `atelier-retours.spec.js:26` (« aucun matériau transparent ») le prend pour référence.
- **Pages techniques** : `measure-dom.js` et `actuel.js` de l'atelier de l'interface servent aux garde-fous d'interface du jeu (`graphismes.spec.js`, contrastes, 44 px).
- 19 sélecteurs CSS, 4 jetons `--game-repair-*`, 212 clés de texte sans usage littéral : tous visés par un préfixe dynamique ; `fonts/README.txt` (licences OFL des polices) ; `Docs/ref/archives/audits-v0.4-v0.7.md#interface-actuelle`, `archives/audits-v0.4-v0.7.md#personnages-actuels`, `sons-actuels.md`, `fusion-3j.md`, `fusion-3k.md` (cités par d'autres documents ou par des garde-fous) ; `affine` de `character-parts.js` (mort dans le code, mais lu par `poses-identite.test.js:113` qui compare les exports à l'oracle figé : A2).
- Hors candidature : 231 exports utilisés seulement par des tests, 153 exports utilisés seulement dans leur fichier (code vivant).

## Recommandation
Approuver N1, N2, N5 ; N4 selon l'usage du propriétaire (outils jamais appelés depuis leur lot, aucun test) ; refuser N3 (garder les pages jusqu'au lot 13) ; N6 et N7 : rien. `?perso=actuel` et `?sons=ancien` : **ne pas les supprimer dans ce lot** (preuve incomplète) ; les rouvrir après le lot 5d dans un lot qui remesure les références des garde-fous. Partie B : rejouer la preuve, un commit par catégorie . Seule modification hors des quatre fichiers ajoutés : `scripts/nettoyage/**` rangé dans la zone « outillage-tests » de `tests/selection.json` (exigé par le test de la table, `tests-selection.test.js`).

<!-- fin de la fiche: nettoyage-audit -->

<a id="nettoyage-docs-decisions"></a>
<!-- fiche: nettoyage-docs-decisions | ancien: Docs/ref/nettoyage-docs-decisions.md | octets: 3450 | sha256: 99c9c3aa6b98f7910ee3560556d397e002bd70fffe460115d68de9065fcf9cfd -->
STATUT: VALIDE
## Documentation (APPROUVE ou REFUSE ; vide = REFUSE)
L1: APPROUVE   (regroupement par version, texte intégral ; V0.7 reste séparée ; exceptions ci-dessous)
R1: REFUSE
R2: APPROUVE   (seulement les 3 candidats de l'audit : nettoyage-plan-ancien-annexe.md, nettoyage-decisions.modele.md, nettoyage-plan-ancien-decisions.modele.md)
R3: REFUSE
R4: REFUSE
R5: REFUSE     (garder jusqu'au lot 13)
R6: REFUSE     (aucun candidat)
## Branches
Sources de V0.1 à V0.5 (lot-1, lot-1d, lot-2c, lot-3e, lot-4b) : GARDER
Branches « SÛRES » du rapport : APPROUVE   (sauf exceptions ci-dessous ; N attendu : 23, à recalculer par l'agent en partie C)
## Exceptions (chemin ou branche | garder / retirer | raison)
lot-5j | garder | lot de la V0.7 non publiée ; à supprimer au prochain nettoyage
lot-5k | garder | lot de la V0.7 non publiée ; une session peut encore y pousser
lot-5l | garder | lot de la V0.7 non publiée
Docs/lots/lot-5a.md | garder (séparé) | chemin cité par data/game/sounds-choix.json (dossier interdit)
Docs/lots/lot-3h.md | rattacher à V0.5 | preuve git : présent dans le commit gelé de V0.5 (le journal dit V0.4)
Docs/lots/lot-4c.md | rattacher à V0.5 | preuve git : présent dans le commit gelé de V0.5
Docs/lots/lot-1.md, lot-2.md, lot-2b.md, lot-2c.md, lot-3.md, lot-3a.md, lot-3b.md | retirer (regrouper) | douteux adaptables : tests/unit/zones-hygiene.test.js
Docs/lots/lot-3j.md | retirer (regrouper) | douteux adaptable : tests/unit/interface-integree-retours.test.js
Docs/lots/lot-3m.md | retirer (regrouper) | douteux adaptable : tests/unit/persos-integres-finitions.test.js
Docs/lots/lot-5g.md | retirer (regrouper) | douteux adaptable : tests/unit/publication.test.js (garde-fous inactifs)
tests de l'audit à adapter (data-changelog, persos-donnees, zones-hygiene, interface-integree-retours, persos-integres-finitions, publication) | adapter | même nombre d'assertions ; lecture par une aide commune qui trouve un bilan séparé ou groupé ; le texte du bilan est comparé à celui de main ; chaque test doit rester vert dans les DEUX états : avant la publication de la V0.7 (main contient encore les bilans séparés) et après (main contient les bilans regroupés) ; l'agent le démontre sur une copie jetable
Docs/ref/menu-debogage-proposition.md | retirer | proposition réalisée par le lot 5l (Docs/ref/debug.md la remplace) ; aucune référence entrante
Docs/ref/tests-audit-annexe.md, archives/audits-v0.4-v0.7.md#nettoyage-audit-annexe, nettoyage-audit.md, archives/audits-v0.4-v0.7.md#nettoyage-decisions, archives/audits-v0.4-v0.7.md#nettoyage-plan-ancien, archives/audits-v0.4-v0.7.md#nettoyage-plan-ancien-decisions | garder | lus par un script ou cités par un document qui reste
Docs/ref/fusion-3g.md (chemin cité mais absent) | ne pas corriger | renvois dans des bilans (intouchables) et des documents historiques
CLAUDE.md | corriger | réécrire la seule ligne « Une branche par lot : lot-N, jamais supprimée » pour dire que la branche d'un lot est supprimée au nettoyage de fin de version (sources de V0.1 à V0.4 et lots de la version en cours gardés) ; la longueur totale de CLAUDE.md ne doit pas augmenter (8 326 caractères mesurés, limite 8 400) : si la nouvelle ligne est plus longue, déplacer une ligne de détail vers Docs/ref/conventions.md (listée) pour compenser
Docs/seed.md | ne pas toucher | le propriétaire le réécrira à la publication de la V0.7

<!-- fin de la fiche: nettoyage-docs-decisions -->

<a id="claude-md-consolidation"></a>
<!-- fiche: claude-md-consolidation | ancien: Docs/ref/claude-md-consolidation.md | octets: 11563 | sha256: ff5a8b70f412fb7057b1a6c93b825b35ab21504b43c959d4ddb06811eefdc052 -->
# Consolidation de `CLAUDE.md` (lot 4g)

Écrit **avant** toute modification de `CLAUDE.md` (partie B du lot 4g). Base : `CLAUDE.md` de `origin/dev` (ccde5f3), **11300 caractères** pour une limite en vigueur de **8 400** (`Docs/seed.md`, ligne 157 : « consolide d'abord à 8 000 au plus, puis finit à 8 400 au plus ») ; le test `tests/unit/hygiene.test.js` ne vérifie que le garde-fou du lot 4b (moins de 12 000).

Règle appliquée : **aucune règle perdue**. Chaque ligne raccourcie, fusionnée ou déplacée est recopiée **mot pour mot** dans `Docs/ref/conventions.md`, section « Règles détaillées déplacées de `CLAUDE.md` (consolidation du lot 4g, aucune règle supprimée) » ; la version courte de `CLAUDE.md` en est le résumé fidèle. Seules deux lignes sont supprimées entièrement, parce que périmées (raison ci-dessous, texte d'origine en annexe). Règles nouvelles : seulement les deux lignes autorisées par le prompt (paliers de tests, CI), qui manquaient.

Numéros = lignes de `CLAUDE.md` à la base ; seules les lignes de règle (« - ») sont listées ; titres, phrase d'en-tête et lignes vides sont gardés.

| Ligne | Règle | Décision | Destination | Raison / détail |
|---|---|---|---|---|
| 8 | `npm ci` | raccourcir (texte intégral déplacé) | conventions.md | durées indicatives (~4 min, ~40 min) dans conventions.md |
| 9 | `npm run vendor:three` | garder | CLAUDE.md | identique |
| 10 | `npm run assemble` | supprimer (périmée) | — | ancien système d'aperçus : depuis le lot 4c, l'assembleur publie racine = main, next/ = dev, v0.N/ = archive et lots/ = page de renvoi (aucun _site/lots/<lot>/, aucun lots.json, aucune branche origin/lot-* lue) |
| 11 | `npm run lighthouse` | garder | CLAUDE.md | identique |
| 12 | Playwright | garder | CLAUDE.md | identique |
| 15 | URL | raccourcir (texte intégral déplacé) | conventions.md | fragment « /lots/lot-N/ = aperçu d'un lot » périmé (aperçus retirés au lot 4c) ; le reste gardé |
| 16 | `.github/workflows/pages.yml` | supprimer (périmée) | — | anciens déclencheurs et ancien job e2e : depuis le lot 4c, pages.yml ne tourne que sur push de main et dev (plus de PR ni de lot-*), et le job e2e est retiré au lot 4g ; remplacée par la ligne « CI » (nouvelle, autorisée par le prompt) |
| 17 | Droits minimaux, actions épinglées par SHA, ni ` | raccourcir (texte intégral déplacé) | conventions.md | fragment « (site valable sous /lots/…) » périmé (aperçus retirés au lot 4c) ; « Chemins relatifs » gardé |
| 20 | Une branche par lot | fusionner (texte intégral déplacé) | conventions.md | fusionnée avec la ligne 23 (première ligne « Git ») |
| 21 | Push de `lot-N` seulement, puis comparer `git re | garder | CLAUDE.md | identique |
| 22 | Jamais de force-push, jamais de fusion dans `mai | fusionner (texte intégral déplacé) | conventions.md | fusionnée avec la ligne 24 (troisième ligne « Git ») |
| 23 | Une branche de lot n'est jamais supprimée. Arbre | fusionner (texte intégral déplacé) | conventions.md | fusionnée avec la ligne 20 |
| 24 | Une seule partie par session, puis arrêt. | fusionner (texte intégral déplacé) | conventions.md | fusionnée avec la ligne 22 |
| 27 | Jetons | garder | CLAUDE.md | identique |
| 28 | Données | garder | CLAUDE.md | identique |
| 29 | Accessibilité | garder | CLAUDE.md | identique |
| 30 | Exception texte | garder | CLAUDE.md | identique |
| 31 | Style « sang noir » | garder | CLAUDE.md | identique |
| 32 | Polices (OFL, `fonts/` avec licence) | garder | CLAUDE.md | identique |
| 33 | Honnêteté | garder | CLAUDE.md | identique |
| 34 | `Docs/seed.md` | garder | CLAUDE.md | identique |
| 35 | La logique du jeu vit dans `js/core/`, sans Thre | garder | CLAUDE.md | identique |
| 36 | Le workflow `.github/workflows/pages.yml` n'est  | fusionner (texte intégral déplacé) | conventions.md | fusionnée dans la ligne « CI » (« modifiable seulement si le prompt du lot l'autorise ») |
| 37 | Rendu | garder | CLAUDE.md | identique |
| 38 | Coordonnées | garder | CLAUDE.md | identique |
| 39 | Caméra | garder | CLAUDE.md | identique |
| 40 | Animations | raccourcir (texte intégral déplacé) | conventions.md | détail (cinématique inverse ; pose.js pour « actuel ») dans conventions.md |
| 41 | Entrées | garder | CLAUDE.md | identique |
| 42 | Tir | garder | CLAUDE.md | identique |
| 43 | Tests | raccourcir (texte intégral déplacé) | conventions.md | liste complète des appels de window.__zs dans conventions.md |
| 44 | Monde | garder | CLAUDE.md | identique |
| 45 | Textures | garder | CLAUDE.md | identique |
| 46 | Personnages | fusionner (texte intégral déplacé) | conventions.md | fusionnée avec la ligne 47 (ligne « Personnages » courte) |
| 47 | Ancien modèle (pose.js, character.js) importé se | fusionner (texte intégral déplacé) | conventions.md | fusionnée dans la ligne « Personnages » |
| 48 | Sang | raccourcir (texte intégral déplacé) | conventions.md | fichiers blood.json, blood-fx.js et défaut « table de choix » dans conventions.md |
| 49 | Morts | raccourcir (texte intégral déplacé) | conventions.md | recul KICK 0,25 s et climb.t dans conventions.md |
| 50 | Tir et réparation | garder | CLAUDE.md | identique |
| 51 | Couleurs --perso-* et --sang-* (bloc du lot 3j d | raccourcir (texte intégral déplacé) | conventions.md | référence « bloc du lot 3j de tokens.css » dans conventions.md |
| 52 | Atelier des personnages | déplacer | conventions.md | atelier technique (lot 3j) |
| 53 | Sons | raccourcir (texte intégral déplacé) | conventions.md | audio.js, sound-director.js dans conventions.md |
| 54 | Atelier des sons (lot 3h) | déplacer | conventions.md | atelier technique à retirer au lot 13 (lot 3h) |
| 55 | Synthèse 2 | déplacer | conventions.md | détail de la synthèse 2 (lot 3h) |
| 56 | Sons de l'atelier (lot 3i) | déplacer | conventions.md | intégration des sons de l'atelier (lot 3i) |
| 57 | ?sons=choix\|ancien\|A\|B\|C | fusionner (texte intégral déplacé) | conventions.md | fusionnée avec la ligne 58 (ligne « ?sons= » courte) |
| 58 | Poids des sons | fusionner (texte intégral déplacé) | conventions.md | fusionnée dans la ligne « ?sons= » |
| 59 | Chargement | garder | CLAUDE.md | identique |
| 60 | Vagues | garder | CLAUDE.md | identique |
| 61 | Zombies | raccourcir (texte intégral déplacé) | conventions.md | createEnemy dans conventions.md |
| 62 | Statistiques | raccourcir (texte intégral déplacé) | conventions.md | effectiveWeapon, effectivePlayer dans conventions.md |
| 63 | Fenêtres | raccourcir (texte intégral déplacé) | conventions.md | windows.json dans conventions.md |
| 64 | Siège | raccourcir (texte intégral déplacé) | conventions.md | états du siège dans conventions.md |
| 65 | Chutes | raccourcir (texte intégral déplacé) | conventions.md | stats chutes et reparation dans conventions.md |
| 66 | Planches | raccourcir (texte intégral déplacé) | conventions.md | débris dans conventions.md |
| 67 | HUD (lot 3l) | raccourcir (texte intégral déplacé) | conventions.md | détail du HUD du lot 3l dans conventions.md |
| 68 | jeu.html | raccourcir (texte intégral déplacé) | conventions.md | « sans barres de Safari » dans conventions.md |
| 69 | Journal des versions | fusionner (texte intégral déplacé) | conventions.md | fusionnée avec la ligne 70 (ligne « Journal ») |
| 70 | Journal de /dev | fusionner (texte intégral déplacé) | conventions.md | fusionnée dans la ligne « Journal » |
| 71 | Effet VHS | garder | CLAUDE.md | identique |
| 72 | Budget, annonce de vague, nuit, cartes, zones, p | fusionner (texte intégral déplacé) | conventions.md | renvoi fusionné dans la dernière ligne (« Détails… : conventions.md (lots 3e et 4g) ») |
| 73 | Contrôle | déplacer | conventions.md | page de contrôle technique à retirer au lot 13 |
| 74 | Étages | raccourcir (texte intégral déplacé) | conventions.md | (floors, stairs, blocks) dans conventions.md |
| 75 | Escaliers physiques | raccourcir (texte intégral déplacé) | conventions.md | bloc de porte mince et renvoi au lot 4 dans conventions.md |
| 76 | Fondu | garder | CLAUDE.md | identique |
| 77 | Visibilité | raccourcir (texte intégral déplacé) | conventions.md | garde-corps et rez-de-chaussée toujours dessiné dans conventions.md |
| 78 | Portes | raccourcir (texte intégral déplacé) | conventions.md | fragment « budget étage 30 000 / 300 » périmé (ancienne limite de triangles : 45 000 triangles et 400 appels par vue depuis le lot 4b, ligne « Personnages ») ; « le lot 3d est reporté » dans conventions.md |
| 79 | Sauvegarde | raccourcir (texte intégral déplacé) | conventions.md | migrations, commitDelta, écriture par différences dans conventions.md |
| 80 | Mode essai | raccourcir (texte intégral déplacé) | conventions.md | reformulée plus court (mêmes paramètres) |
| 81 | Argent | raccourcir (texte intégral déplacé) | conventions.md | bounty, killAll/skipWave, bonus de manche, fin de monde dans conventions.md |
| 82 | Interface | raccourcir (texte intégral déplacé) | conventions.md | « remplacée au lot 7 » dans conventions.md |
| 83 | Atelier de l'interface (lot 3k) | déplacer | conventions.md | atelier technique (lot 3k) |
| 84 | Atelier de la carte (lot 3g) | déplacer | conventions.md | atelier de la carte (lot 3g) |
| 85 | Décor léger | raccourcir (texte intégral déplacé) | conventions.md | liste des modules et paramètres du décor léger dans conventions.md |
| 86 | Lot 4 | déplacer | conventions.md | renvoi au lot 4, repris par la dernière ligne |

## Comptage
- Avant : **73 lignes de règle** — gardées mot pour mot 25, raccourcies 26, fusionnées 12, déplacées entièrement 8, supprimées car périmées 2 (25 + 26 + 12 + 8 + 2 = 73).
- Après : **59 lignes de règle** dans `CLAUDE.md` (dont 2 nouvelles : « Tests : paliers… », « CI : … ») ; les 46 lignes raccourcies, fusionnées ou déplacées sont toutes présentes mot pour mot dans `conventions.md` (vérifié par script, voir le bilan du lot).

## Annexe : lignes supprimées (texte d'origine)
- Ligne 10 : `npm run assemble` : site complet = main + `_site/lots/<lot>/` par branche `origin/lot-*` + `_site/lots.json`.
- Ligne 16 : `.github/workflows/pages.yml` : lint + Vitest (job `quick`) sur PR et push de `main` ou `lot-*`, Playwright en 4 tranches (job `e2e`) sur PR ; `main` assemble et déploie.

## Fusion de `dev` dans `lot-4g` (après la partie B)
`dev` a reçu entre-temps deux commits du lot 4f (`b25ca0b`) qui réécrivent les lignes 8, 10, 15, 16 et 17 de `CLAUDE.md`. Résolution : gardées telles quelles depuis le lot 4f, la ligne `npm run assemble` (à jour : racine, `next/`, `v0.N/`), la ligne URL et la ligne « Droits minimaux » ; la ligne « CI » fusionne celle du lot 4f et celle du lot 4g, sans « `e2e` sur `dev` » (périmé) ; la ligne `npm ci` du lot 4f est remplacée (paliers : ligne « Tests » ; « `test:e2e` : suite rapide de `pages.yml` » périmé). Ces deux lignes du lot 4f sont recopiées mot pour mot dans `conventions.md`. Pour rester sous 8 400, sept lignes déjà raccourcies le sont un peu plus (Personnages, Sauvegarde, Décor léger, ?sons=, HUD, Animations, Visibilité : leur texte intégral était déjà dans `conventions.md`). Résultat : **8 371 caractères**, 60 lignes de règle ; vérification par script contre `ccde5f3` et contre `b25ca0b` : 0 ligne perdue.

<!-- fin de la fiche: claude-md-consolidation -->

<a id="claude-md-v06"></a>
<!-- fiche: claude-md-v06 | ancien: Docs/ref/claude-md-v06.md | octets: 11968 | sha256: 23691ec244db91fd9549e8cad96776cc52dab2d489a64ea49446627a16c0ca9b -->
# `CLAUDE.md` pour V0.6 (lot 5f)

Consolidation de `CLAUDE.md` à la publication de V0.6 : lignes des bilans 5a à 5h ajoutées, lignes déplacées vers `Docs/ref/conventions.md`, rien de perdu.

## Mesure
- Avant : **8 994 caractères** (`wc -m` en UTF-8, ou `[...texte].length`). Le prompt du lot attendait 8 287 : le lot 5g (commit `aa4e220`, « CLAUDE.md et conventions.md à jour ») a ajouté ses lignes sans retirer d'autres, d'où un dépassement de la limite de 8 400 (`Docs/seed.md`). Sans `LC_ALL` en UTF-8, `wc -m` compte les octets (9 191).
- Test qui la vérifie : `tests/unit/hygiene.test.js` exige seulement **moins de 12 000** ; la limite de 8 400 n'est vérifiée par aucun test (idée du lot 4g, toujours ouverte).
- Après : **8 140 caractères** (marge de 260 sous 8 400, au moins 150 exigés). 75 → 64 lignes ; 18 lignes retirées, 7 ajoutées ou réécrites.
- Vérification par script : chaque ligne de règle retirée de `CLAUDE.md` est présente mot pour mot dans `conventions.md` (section « consolidation du lot 5f ») : 0 ligne perdue.

## Lignes des bilans (ligne par ligne)

| Source | Texte (résumé fidèle ; texte intégral dans le bilan) | Décision |
|---|---|---|
| 4g | aucune section « Lignes à ajouter » (consolidation déjà faite) | rien à reprendre |
| 5a-1 | Épaves : `epaves.json` → `decor.json` par `npm run carte`, `js/core/epaves.js`, voiture en flammes, hélicoptère dans l'angle du L… | `conventions.md` seulement (« Lignes des bilans des lots 5a à 5e ») ; mot-clé « épaves » dans la ligne « V0.6 » de `CLAUDE.md` |
| 5a-2 | Couleurs `--game-wreck-*`, `--game-car-*`, `--game-crater-*`, `--game-smoke-light` | `conventions.md` seulement (la règle des jetons de `CLAUDE.md` couvre déjà le principe) |
| 5a-3 | `fire.js` : `spots`, `glow: false`, `flames: false`, `smoke { alpha, color, rise }` | `conventions.md` seulement |
| 5a-4 | Impact sur zombie : `impact-chair` (B) sous `impact-zombie` ; `?sons=ancien` = ancien « cling » ; douille −20,4 dB | `conventions.md` seulement, **sans** « `?sons=ancien` = ancien cling » (périmé : retiré au lot 5e ; noté en fin de ligne) |
| 5a-5 | `ringingPartials` / `ringMs` : aucun partiel au-dessus de 2 kHz plus long que la cible | `conventions.md` seulement |
| 5b-1 | Mesure : `?perf=1` (`profiler.js`, `perf-panel.js`, `perf-stats.js`), `?cap=`, `scripts/perf/` | `conventions.md` ; `?perf=1` cité dans la ligne « V0.6 » de `CLAUDE.md` |
| 5b-2 | Préréglages : `graphics.json` ; `?gfx=` > `zs.device.v1` > auto ; Auto baisse d'un cran, jamais de remontée | `conventions.md` ; priorité résumée dans la ligne « V0.6 » de `CLAUDE.md` |
| 5b-3 | Stockage : seules clés `zs.save.v1` et `zs.device.v1` | `conventions.md` ; `zs.device.v1` cité dans la ligne « V0.6 » |
| 5b-4 | Rendu : `renderer.compile` sous l'écran de préparation ; un préréglage ne touche jamais la logique ; seuils d'Auto | `conventions.md` ; « jamais d'effet sur la logique » dans la ligne « V0.6 » |
| 5b-5 | `?gfx=`, `?perf=`, `?cap=` hors de `readOnlyParams` | `conventions.md` seulement |
| 5c-1 | Nettoyage : `scripts/nettoyage/auditer.mjs`, preuve rejouée, fichiers figés jamais candidats | `conventions.md` seulement |
| 5c-2 | Notes de péremption : ligne gardée mot pour mot, correction en fin de ligne *(Lot N : …)* | `conventions.md` seulement (appliquée par ce lot) |
| 5d-1 | Allocations : `collision.js` et poses sans allocation ; variantes `Into` | `conventions.md` ; « allocations » dans la ligne « V0.6 » |
| 5d-2 | Optimisation de la logique : identité au bit près contre l'oracle (`tests/unit/helpers/oracle/`), `trace-logique.mjs` | `conventions.md` ; « identité au bit près, oracle » dans la ligne « V0.6 » |
| 5d-3 | V8 et champs flottants : lire chaque champ une fois | `conventions.md` seulement |
| 5d-4 | Poses `Into` : articulation absente = `undefined`, poses propres à chaque personnage | `conventions.md` seulement |
| 5d-5 | Mesure : `mesurer.mjs --gc`, `--ref-memes-reglages`, `synthese-allocations.mjs` | `conventions.md` seulement |
| 5e-1 | Repli des personnages : table absente ou variante inconnue → A ; `?perso=actuel` et `?sons=ancien` retirés | `conventions.md`, reformulée sans citer les valeurs retirées ; « repli en variante A » dans la ligne « V0.6 » |
| 5e-2 | Références de rendu des tests : variante A (`&perso=A&sang=0`), une par projet si le mobile diffère | `conventions.md` seulement (déjà en partie dans « Personnages v2 et sang → Budget ») |
| 5g-1 | Site : `/` en construction ; `/Recette/` = main ; `/dev/` = dev ; `/next/`, `/lots/` ; `/v0.N/` ; liens relatifs | **déjà présente** (ligne « URL » ajoutée au lot 5g), **fusionnée** avec 5h-3 dans la ligne « URL » réécrite ; détail dans « Site et publication (V0.6) » |
| 5g-2 | Accueil : `site-info.json` (assembleur) ; évolutions = lots de dev non publiés ; `textContent` | déjà présente ; **fusionnée** avec 5h-5 (ligne « Accueil » réécrite) |
| 5g-3 | Journal : chaque lot ajoute son entrée à `lots` avec `version: "<cible>"` (v0.N) et `date` ; plus de liste `versions` | déjà présente ; raccourcie (« plus de liste versions ni de page /dev/ » retiré : la page n'existe plus, rien à rappeler) et déplacée sous « Publication » |
| 5g-4 | `pages.yml` : assembleur de la branche qui déclenche ; jamais de déclenchement manuel sur `main` avant une publication | **déjà présente** (ligne « CI ») : gardée telle quelle |
| 5h-1 | Noms affichés : `noms-versions-et-lots.txt` l'emporte sur `versions.json` et `changelog.json` ; lu dans le build de dev, sinon de main | **ajoutée** à `CLAUDE.md` (ligne « Noms affichés », fusionnée avec 5h-2 et 5h-4) |
| 5h-2 | Les agents ne modifient jamais les textes du propriétaire ; un lot ajoute au plus son bloc | **ajoutée** (même ligne) |
| 5h-3 | `/recette/` (toute casse) → `/Recette/` par `404.html` ; jamais de dossier `recette/` | **ajoutée** à la ligne « URL » (remplace « `/recette/` (minuscules) : 404 ») ; « aucun chemin qui ne diffère que par la casse » dans `conventions.md` |
| 5h-4 | Une faute dans le fichier des noms fait échouer `noms.test` (quick) et bloque le déploiement de dev | **ajoutée** (ligne « Noms affichés ») |
| 5h-5 | Accueil : étiquette = `label` de `site-info.json` si valide (1 à 60, sans contrôle), sinon `V<id>` | **ajoutée** à la ligne « Accueil » |

Règles demandées par le prompt et où elles sont : adresses du site (ligne « URL »), `site-info.json` et la règle des évolutions (« Accueil »), entrée de chaque lot dans `lots` avec `version` et `date` (« Journal »), fichier des noms, priorité, branche lue et textes du propriétaire (« Noms affichés »), redirection `/recette/` (« URL »), étiquette (« Accueil »), faute → `noms.test` → déploiement bloqué (« Noms affichés »), assembleur de la branche qui déclenche et pas de déclenchement manuel (« CI »).

## Lignes de `CLAUDE.md` déplacées vers `conventions.md`

Destination : section « Règles détaillées déplacées de `CLAUDE.md` (consolidation du lot 5f, V0.6, aucune règle supprimée) », texte intégral ; la ligne de renvoi finale de `CLAUDE.md` les nomme (« vagues, stats, chutes, planches, HUD, escaliers, fondu, visibilité, portes, interface, décor : lot 5f »).

| Ligne d'avant | Sujet | Décision |
|---|---|---|
| 10 | `npm run assemble` | réécrite (raccourcie, avec l'aperçu local) ; texte d'avant dans la section |
| 11 | Aperçu local du menu (`npm run site`, `serve:site`, `e2e-site.mjs`) | fusionnée dans la ligne 10 ; détail (adresses de `e2e-site.mjs`) dans « Site et publication (V0.6) » |
| 17 | URL et adresses | réécrite (`/recette/` → `/Recette/` par `404.html`) ; texte d'avant, avec sa note de péremption |
| 53 | Vagues | déplacée |
| 55 | Statistiques | déplacée |
| 58 | Chutes | déplacée |
| 59 | Planches | déplacée |
| 60 | HUD | déplacée |
| 61 | `jeu.html` (apple-mobile-web-app-capable) | déplacée |
| 62 | Journal | réécrite (voir 5g-3) |
| 63 | Accueil | réécrite (voir 5g-2, 5h-5) |
| 66 | Escaliers | déplacée |
| 67 | Fondu | déplacée |
| 68 | Visibilité | déplacée |
| 69 | Portes | déplacée |
| 73 | Interface | déplacée |
| 74 | Décor léger | déplacée |
| 75 | Renvoi final vers `conventions.md` | réécrite (nomme les lignes déplacées) ; ligne « V0.6 (lots 5a à 5e) » ajoutée avant elle |

## Éléments périmés (aucune mention restante hors historique et bilans)

- `CLAUDE.md` : aucune mention de `?perso=actuel`, `?sons=ancien`, `?murs=bas`, « 12 pièces et 700 triangles », « 8 Mo », `/lots/lot-N/`, `/next/` comme build de développement (seulement la redirection `/next/` → `../dev/jeu.html`), journal par version, `changelog.json → versions`, « racine = version publiée ».
- `conventions.md` : ces mentions ne restent que dans des lignes historiques (consolidations, mot pour mot) suivies d'une note *(Lot N : …)*. Notes ajoutées par ce lot : « Journal des versions » (section « Jeu »), « Journal de `/dev` » (section du lot 4b), « Journal des versions : … dev.spec » (consolidation du lot 4g), ancienne ligne « URL » (consolidation du lot 5f : `/recette/` : 404).
- `Docs/ref/publication-versions.md`, `site-adresses.md` : les sections du lot 4c et le relevé du lot 5g décrivent l'état d'avant ; elles sont annoncées comme périmées en tête du document (bandeaux 5g, 5h et 5f).

## Passages du seed à réécrire par le propriétaire

`Docs/seed.md` (version 0.24, du propriétaire) n'est pas modifié. Passages périmés après ce lot, par sujet :

- **Version publiée et adresses** : l. 3 (« Site : …/Z-Survival/ — version publiée : V0.6 … `dev` (`…/next/`) ») : la racine affiche « en construction » ; la version publiée est sous `…/Recette/` ; le build de `dev` est `…/dev/jeu.html` (`/next/` n'est qu'une redirection). L. 53 (« **V0.6 (racine)** ») : V0.6 est servie sous `/Recette/`, la racine n'est plus une version.
- **Accueil et journal** : l. 40 (E1 : « `index.html` : accueil de version … versions précédentes, journal ») : plus de journal ; l'accueil lit `site-info.json` (Recette, dernier build de développement, évolutions en cours, versions précédentes).
- **Publication par versions** : l. 121 (« `main` = version publiée (racine du site) ; `dev` … publiée sur `/next/` ; `/dev/` = journal par version (`data/changelog.json` → `versions`) ; `/lots/` renvoie à la racine ; … le propriétaire dit quand une version est ajoutée ») : `main` → `/Recette/`, `dev` → `/dev/`, `/lots/` → `/Recette/`, journal par version et liste `versions` supprimés ; chaque lot porte `version` et `date` dans `lots` ; redirection `/recette/` par `404.html`.
- **`/next/`** : l. 137 (« Panneau `?perf=1` : à retirer ou limiter à `/next/` au lot 13 ») : le build de développement est `/dev/`.
- **Ancien modèle et ancien pack** : l. 162 (plan en lots, 5e) est historique et juste ; aucune autre mention trouvée dans la version 0.24.
- **`?perso=actuel`, `?sons=ancien`, `?murs=bas`** : l. 128 et 160 les citent comme anciennes valeurs ou comme travail fait (juste) ; à retirer seulement si le propriétaire veut une liste sans historique.
- **Fichier des noms** : absent du seed : `noms-versions-et-lots.txt` (noms et descriptions affichés, priorité sur `versions.json` et le journal, lu dans `dev`, une faute bloque le déploiement de `dev`).
- **Plan en lots** : l. 151 à 170 : les lots 5g (nouvelles adresses, accueil refait) et 5h (fichier des noms, redirection `/recette/`) manquent ; la ligne 5f (« `dev` vers `main`, archivage de V0.5, journal, documentation ») parle encore du journal (il n'y a plus que l'entrée de `lots`).
- **Limite de `CLAUDE.md`** : l. 130 (« limite 8 400 caractères ») est juste ; le test ne vérifie que 12 000 (voir « Mesure »).

<!-- fin de la fiche: claude-md-v06 -->

<a id="claude-md-v07"></a>
<!-- fiche: claude-md-v07 | ancien: Docs/ref/claude-md-v07.md | octets: 10385 | sha256: d16d67dc929310ff0d7f64a53586e9cd740245985aeab5398ebd6b86f82874c7 -->
# `CLAUDE.md` pour V0.7 (lot 5p)

Consolidation de `CLAUDE.md` à la publication de V0.7 : lignes des bilans 5j à 5o ajoutées (courtes) ou rangées dans `Docs/ref/conventions.md`, lignes déplacées vers `conventions.md`, rien de perdu.

## Mesure
- Avant : **8 312 octets** (`wc -c`) et **8 125 caractères** (`LC_ALL=C.UTF-8 wc -m`, ou `[...texte].length`) : marge de 88 octets sous 8 400 (le contrôle de publication la signalait).
- Cible du lot : au plus **8 250 octets et 8 250 caractères** (marge d'au moins 150 dans les deux mesures).
- Après : **8 230 octets** (marge 170) et **8 049 caractères** (marge 351). 63 → 64 lignes ; 3 lignes retirées, 4 ajoutées (« Fin de version », « Options », « Lampes », « Canal »), 8 réécrites ; les 11 lignes d'avant retirées ou réécrites sont recopiées mot pour mot dans `conventions.md` (vérifié par script : 11 sur 11).
- Vérification : chaque ligne retirée ou réécrite est recopiée mot pour mot dans `conventions.md`, section « Règles détaillées déplacées de `CLAUDE.md` (consolidation du lot 5p, V0.7, aucune règle supprimée) ».

## Lignes des bilans (ligne par ligne)

| Source | Texte (résumé fidèle ; texte intégral dans `Docs/lots/versions/v0.7.md`) | Décision |
|---|---|---|
| 5j-1 | Options : écran E2-12 (`options-menu.js`, import dynamique) ; options et vecteurs dans `graphics.json` ; manuel → Perso ; live / load ; `Docs/ref/options-graphiques.md` | **`CLAUDE.md`**, ligne « Options (E2-12) » (courte) ; texte intégral dans `conventions.md` (« Lignes des bilans des lots 5j à 5o ») |
| 5j-2 | `zs.device.v1` schéma 2 `{ v: 2, graphics, custom }` ; `?gfx=` verrouille et n'écrit rien | **fusionnée** dans la ligne « Options » (`zs.device.v1 (v2)`, priorité `?gfx=` > `zs.device.v1` > auto reprise de l'ancienne ligne V0.6) ; intégral dans `conventions.md` |
| 5j-3 | Ajouter une option graphique : `Docs/ref/options-graphiques.md` | `conventions.md` seulement |
| 5j-4 | Honnêteté : l'accueil n'a plus la mention « contenu provisoire » | `conventions.md` seulement (précision d'une décision du propriétaire ; la règle « Honnêteté » de `CLAUDE.md` reste entière ; marge) |
| 5j-5 | Pause : son et plein écran en icônes en haut à droite, 2 × 2 boutons | `conventions.md` seulement (détail d'interface) |
| 5k-1 | Lampes : `lampes.json` → `npm run carte`, toujours sur la carte ; options `lampes`, `lumieres` ; `?lum=` (off : `?test=1`) ; `Docs/ref/lampes.md` | **`CLAUDE.md`**, ligne « Lampes » (courte) ; intégral dans `conventions.md` |
| 5k-2 | Éclairage : PointLight fixes sans ombre ; `?test=1&lum=off` = rendu d'avant ; marge de 53 triangles | `?test=1&lum=off` **fusionné** dans la ligne « Lampes » ; le reste dans `conventions.md` avec une note : « sans ombre » et « 53 triangles » **périmés** (lot 5k-G : « Ombres des lumières », budget refait dans `lampes.md`) |
| 5k-3 | `lumieres.json` et jetons `--game-lamp-*` | `lumieres.json` cité dans la ligne « Lampes » ; intégral dans `conventions.md` (la règle des jetons de `CLAUDE.md` couvre le principe) |
| 5k-4 | Une lampe n'est jamais un obstacle | `conventions.md` seulement |
| 5k-5 | Références de rendu : `?lum=off` | **fusionnée** dans la ligne « Lampes » (« références de rendu : ?test=1&lum=off ») ; intégral dans `conventions.md` |
| 5k-6 | Lune selon les planches (`lune.planches`), lecture seule, aucun programme de plus | `conventions.md` seulement |
| 5l-1 | Canal : `<meta name="zs-canal">` ; `pageSearch()`, jamais `location.search` ; groupes G, T et test ; `Docs/ref/debug.md` | **`CLAUDE.md`**, ligne « Canal » (courte, avec `acces()`) ; intégral dans `conventions.md` |
| 5l-2 | Débogage : icône et menu E2-13 sur source, dev, release ; `?test=1` ignoré ailleurs | **fusionnée** dans la ligne « Canal » (« débogage : source, dev, release ») ; intégral (avec « `?test=1` ignoré ailleurs ») dans `conventions.md` |
| 5l-3 | Nouveau paramètre d'adresse : `PARAMS_G`, `PARAMS_T` ou `PARAMS_TEST` | `conventions.md` seulement |
| 5m-1 | Bilans : `scripts/docs/regrouper.mjs` → `Docs/lots/versions/v0.N.md` ; tests par `bilans.mjs` | **fusionnée** dans la nouvelle ligne « Fin de version » (`regrouper.mjs`) ; intégral dans `conventions.md` |
| 5m-2 | « aucune » | rien |
| 5n-1 | CI : standard sur `dev` sans `unitaires`, `lot-*`, PR vers `main` | **`CLAUDE.md`**, ligne « CI » réécrite (texte d'avant déplacé) |
| 5n-2 | Fin de version : allègement, nettoyage, publication | **`CLAUDE.md`**, nouvelle ligne « Fin de version » ; intégral dans `conventions.md` |
| 5o-1 | Sauvegarde entre onglets : relevés `BroadcastChannel`, gains absents réécrits (`save-merge.js`) ; `w` facultatif | **`CLAUDE.md`**, ligne « Sauvegarde » complétée (sans `w`) ; intégral dans `conventions.md` |
| 5o-2 | Contrôle de publication avant et après | **`CLAUDE.md`**, ligne « Fin de version » |
| 5o-3 | Preuves des deux onglets hors CI (`preuve-onglets.mjs`, `octets-sauvegarde.mjs`, `compat-onglets.mjs`) | `conventions.md` seulement |
| prompt 5p | Les agents ne suppriment pas de branches | **`CLAUDE.md`**, ligne « Une branche par lot » (« supprimée par le propriétaire en fin de version, jamais par un agent ») ; détail dans `conventions.md` |

## Lignes de `CLAUDE.md` déplacées ou réécrites (texte d'avant mot pour mot dans `conventions.md`, section « consolidation du lot 5p »)

| Ligne d'avant | Devenue | Où retrouver le détail |
|---|---|---|
| `npm run assemble` (avec la commande d'aperçu local) | courte, renvoie à `conventions.md` | `conventions.md` : consolidation 5p (texte d'avant) et section « Site et publication (V0.6) » (« Aperçu local avant publication ») |
| URL (toutes les adresses et la casse) | courte, renvoie à `site-adresses.md` | `conventions.md` : consolidation 5p ; `Docs/ref/site-adresses.md` |
| CI (`paliers en tranches`, `assembleur de la branche qui déclenche`) | réécrite (déclencheurs du lot 5n) | `conventions.md` : consolidation 5p ; section « Site et publication (V0.6) » (`pages.yml`, assembleur de la branche qui déclenche) |
| Accueil (étiquette = `label` valide de 1 à 60, sinon `V<id>`) | courte | `conventions.md` : consolidation 5p |
| Noms affichés (« une faute fait échouer `noms.test` ») | courte | `conventions.md` : consolidation 5p ; section « Site et publication (V0.6) » (fichier des noms) |
| Morts (`deathFor`, `muzzle()`) | retirée (pointeur « morts » dans la ligne « Détails ») | `conventions.md` : consolidation 5p |
| Couleurs `--perso-*` et `--sang-*` (contraste ≥ 3:1 sur la couleur vue) | retirée (pointeur dans la ligne « Détails » ; la ligne « Textures » garde le contraste ≥ 3:1 personnages / sol) | `conventions.md` : consolidation 5p |
| V0.6 (lots 5a à 5e) | remplacée par les lignes « Options », « Lampes », « Canal » ; la priorité des préréglages et « sans effet sur la logique » passent dans « Options » ; épaves, `?perf=1`, allocations, variante A : pointeur « V0.6 : lot 5f » de la ligne « Détails » | `conventions.md` : consolidation 5p et « Lignes des bilans des lots 5a à 5e (V0.6) » |

Lignes complétées sans perte : **CI** (voir ci-dessus), **Une branche par lot** (« supprimée au nettoyage de fin de version » → « supprimée par le propriétaire en fin de version, jamais par un agent »), **Sauvegarde** (ajout des onglets), **Détails** (ajout de « V0.6 : lot 5f ; morts, couleurs --perso-*, V0.7 : lot 5p »).

Éléments périmés : « sans ombre » et « 53 triangles de marge » (5k-2), notés en fin de ligne dans `conventions.md` ; aucune mention de ces deux éléments ne reste hors de l'historique et des bilans (`Docs/ref/lampes.md` décrit les ombres du lot 5k-G et le budget à jour).

## Passages du seed à réécrire par le propriétaire (`Docs/seed.md` 0.26, non modifié)
- **Version publiée** (ligne 3 et « Structure d'une partie et des versions », ligne 54) : « version publiée (Recette) : V0.6 » → V0.7 ; V0.6 archivée sous `/v0.6/`, V0.1 à V0.6 archivées.
- **V0.7** : contenu (menu Options et réglages séparés, lampes à huile et lumières dynamiques, ombres des lumières et lune selon les planches, menu de débogage et canaux, nettoyage, allègement des tests, sauvegarde sûre avec plusieurs onglets, contrôle de publication) ; nom et description du bloc `[v0.7]` de `noms-versions-et-lots.txt` (brouillon de ce lot, à relire).
- **Plan en lots** (lignes 159 à 174) : 5n « à lancer » → fait, V0.7 ; ajouter 5o (sauvegarde entre onglets, contrôle de publication) et 5p (publication de V0.7) ; ligne « Publication de V0.7 » → faite.
- **Déclencheurs et durées des tests** (ligne 132, « Workflows » ligne 131) : standard à chaque push de `dev` sans `unitaires`, de `lot-*` et pour les Pull Requests vers `main` seulement ; durées du lot 5n (rejeu total en 5 tranches) ; palier complet par `essai/complet-*`.
- **Ordre de fin de version** (ligne 128) : allègement des tests, nettoyage (bilans regroupés), **contrôle de publication** (`npm run publication:controle`), publication ; après : `-- --apres`.
- **Sauvegarde entre onglets** (« Stockage », ligne 134) : défaut des deux onglets corrigé au lot 5o (relevés `BroadcastChannel`, `save-merge.js`) ; preuve faite dans Chrome seulement (Firefox et Safari non vérifiés) ; perte encore possible si un onglet V0.5 ou V0.6 écrit en même temps qu'un onglet V0.7.
- **Budget de dessin** (ligne 99) : lampes et « Ombres des lumières » (Élevé, Dynamique, 1 ombre : U4 71 appels, 35 883 triangles ; pire cas du sang 41 183 : `Docs/ref/lampes.md`).
- **Cibles de lisibilité de l'éclairage** (« Lisibilité » ligne 117, « Décisions en attente » ligne 143) : contraste des personnages dans les zones sombres et sous la lumière des lampes, encore à décider d'après les essais sur téléphone.
- **Contrôle de publication** (« Stack, hébergement et publication ») : `scripts/publication/controler.mjs`, `Docs/ref/controle-publication.md`, avant et après la fusion `dev` → `main`.
- **`CLAUDE.md` consolidé** (ligne 137) : « environ 8 300 après le lot 5m, à consolider à la publication de la V0.7 » → consolidé au lot 5p : 8 230 octets, 8 049 caractères (limite 8 400 ; marge mesurée dans les deux unités).

<!-- fin de la fiche: claude-md-v07 -->

<a id="tests-decisions"></a>
<!-- fiche: tests-decisions | ancien: Docs/ref/tests-decisions.md | octets: 1383 | sha256: b468e349d0038b1469c573cc055898d047bcce2cb38cf9036d83d368842d3841 -->
STATUT: VALIDE
## Catégories
D: APPROUVE   (les tests de règles ne tournent plus que sur le projet bureau ; les tests G et P restent en mobile)
R: APPROUVE   (retirer les doublons e2e dont le test unitaire équivalent est identifié dans l'annexe de archives/audits-v0.4-v0.7.md#tests-audit ; exception : conserver au plus un fichier e2e d'intégration par zone)
F: APPROUVE   (retrait des détails non critiques)
T: APPROUVE   (retrait des tests propres aux pages techniques, sauf le chargement et l'axe tant que la page est publiée)
L: APPROUVE   (retrait des tests propres à l'ancien code ; le code reste ; liste du code sans test dans le bilan)
V: APPROUVE   (corriger les tolérances, aucun retrait)
I: APPROUVE   (étiqueter @instable)
E: APPROUVE   (corriger si la cause est dans le test ; si la cause est dans le jeu : quarantaine avec la raison, défaut listé dans le bilan, jeu non modifié)
Regroupements: G et P : regrouper les tests Playwright d'un même fichier qui chargent la même page avec la même configuration en un seul scénario (test.step), sans perdre aucune assertion (comptées avant et après) ; objectif : diviser par deux le nombre de chargements du jeu, en commençant par les fichiers les plus longs.
## Exceptions par fichier
(aucune)
## Objectifs de durée (minutes)
avant commit : 2
à chaque push : 8
complet en CI : 10 (16 tranches au plus)

<!-- fin de la fiche: tests-decisions -->

<a id="tests-audit-annexe"></a>
<!-- fiche: tests-audit-annexe | ancien: Docs/ref/tests-audit-annexe.md | octets: 64719 | sha256: 46deebe10da39ef119848ca24a26180b0b7eae25e1470be5e37ea1a858a2d125 -->
# Audit des tests — annexe (générée)

Généré par `node scripts/tests/resumer.mjs` depuis les mesures de `scripts/tests/mesurer.mjs` (sorties hors dépôt). Ne pas modifier à la main.

## Durées mesurées

| Étape | Durée | Code de sortie |
|---|---|---|
| lint | 0,1 min (7,5 s) | 0 |
| vitest | 1,4 min (81,4 s) | 1 |
| rapide | 11,5 min (687,7 s) | 0 |
| complet | 81,2 min (4869,7 s) | 1 |

## Vitest par fichier

139 fichiers, 7570 tests ; durée = somme des tests (la suite tourne en parallèle).

| Fichier | Tests | Échecs | Ignorés | Durée (s) | Cat. | Valeur | Reco. |
|---|---|---|---|---|---|---|---|
| atelier-scenes.test.js | 79 | 0 | 0 | 31,7 | T | page technique | garder (rapide) |
| maps-conversion.test.js | 60 | 0 | 0 | 23,9 | P | règle de jeu | garder |
| atelier-variantes.test.js | 267 | 0 | 0 | 14,4 | T | page technique | garder (rapide) |
| versions-archiver.test.js | 51 | 0 | 0 | 12,4 | G | garde-fou | garder |
| sons-integres-ambiances.test.js | 69 | 0 | 0 | 8,2 | P | règle de jeu | garder |
| zones-mobilier.test.js | 36 | 0 | 0 | 7,2 | P | règle de jeu | garder |
| zones-porte-chemin.test.js | 35 | 0 | 0 | 5,9 | G | garde-fou | garder |
| persos-variantes.test.js | 162 | 0 | 0 | 5,8 | P | règle de jeu | garder |
| sons-integres.test.js | 178 | 0 | 0 | 5,4 | P | règle de jeu | garder |
| etage-donnees.test.js | 54 | 0 | 0 | 4,9 | G | garde-fou | garder |
| etage-zombies.test.js | 41 | 0 | 0 | 4,1 | G | garde-fou | garder |
| maps-regles.test.js | 56 | 0 | 0 | 3,5 | G | garde-fou | garder |
| atelier-retours.test.js | 61 | 0 | 0 | 3,3 | P | règle de jeu | garder |
| core-monde-ia.test.js | 15 | 0 | 0 | 3,2 | I | instable | étiqueter @instable ; garde-fou (aucun zombie bloqué) : jamais retiré |
| atelier-textures.test.js | 65 | 0 | 0 | 2,5 | P | règle de rendu | garder |
| persos-page.test.js | 16 | 0 | 1 | 2,3 | T | page technique | garder (rapide) |
| atelier-synth.test.js | 95 | 0 | 0 | 2,3 | G | garde-fou | garder |
| core-texgen.test.js | 139 | 0 | 0 | 2,2 | G | garde-fou | garder |
| core-plank-layout.test.js | 78 | 0 | 0 | 1,9 | P | règle de jeu | garder |
| persos-animations.test.js | 1265 | 0 | 0 | 1,8 | P | règle de jeu | garder |
| atelier-carte.test.js | 31 | 0 | 0 | 1,7 | G | garde-fou | garder |
| atelier-decor.test.js | 42 | 0 | 0 | 1,6 | G | garde-fou | garder |
| core-vhs.test.js | 32 | 0 | 0 | 1,4 | V | valeurs exactes | garder (rapide) |
| persos-sang.test.js | 76 | 0 | 0 | 1,4 | G | garde-fou | garder |
| data-planches.test.js | 30 | 0 | 0 | 1,1 | G | garde-fou | garder |
| data-sons.test.js | 475 | 0 | 0 | 1,1 | P | règle de jeu | garder (cas du pack d'avant : L) |
| sauvegarde-schema.test.js | 219 | 0 | 0 | 1,0 | G | garde-fou | garder |
| core-synth.test.js | 78 | 0 | 0 | 1,0 | P | règle de jeu | garder |
| core-monde-ia-lot3.test.js | 41 | 0 | 0 | 0,9 | G | garde-fou | garder |
| core-siege.test.js | 46 | 0 | 0 | 0,9 | P | règle de jeu | garder |
| core-texgen-planche.test.js | 18 | 0 | 0 | 0,8 | G | garde-fou | garder |
| atelier-analyse.test.js | 75 | 0 | 0 | 0,7 | P | outillage des sons | garder |
| persos-integres.test.js | 90 | 0 | 0 | 0,7 | G | garde-fou | garder |
| core-zombie-voice.test.js | 24 | 0 | 0 | 0,7 | P | règle de jeu | garder |
| core-wave-splash.test.js | 57 | 0 | 0 | 0,6 | P | règle de jeu | garder |
| persos-jeu.test.js | 63 | 1 | 5 | 0,5 | G | garde-fou | garder ; corriger la comparaison à origin/lot-4b |
| lot1-regles.test.js | 12 | 0 | 0 | 0,5 | G | garde-fou | garder |
| persos-kit.test.js | 71 | 0 | 0 | 0,4 | P | règle de jeu | garder |
| core-sound-director.test.js | 34 | 0 | 0 | 0,3 | P | règle de jeu | garder (cas du pack d'avant : L) |
| zones.test.js | 61 | 0 | 0 | 0,3 | P | règle de jeu | garder |
| etage-floors.test.js | 49 | 0 | 0 | 0,3 | P | règle de jeu | garder |
| persos-actuels.test.js | 34 | 0 | 0 | 0,2 | L | ancien code | retirer si ?perso=actuel n'est plus voulu |
| core-tir-stats.test.js | 25 | 0 | 0 | 0,2 | P | règle de jeu | garder |
| core-enemy-factory.test.js | 34 | 0 | 0 | 0,2 | P | règle de jeu | garder |
| zones-directeur.test.js | 54 | 0 | 0 | 0,2 | P | règle de jeu | garder |
| data-annonce-sons.test.js | 85 | 0 | 0 | 0,2 | V | valeurs exactes | garder (rapide) |
| data-stats.test.js | 12 | 0 | 0 | 0,2 | P | règle de jeu | garder |
| core-texgen-grain.test.js | 13 | 0 | 0 | 0,2 | G | garde-fou | garder |
| atelier-sons-hygiene.test.js | 26 | 0 | 0 | 0,2 | G | garde-fou | garder |
| core-waves.test.js | 108 | 0 | 0 | 0,2 | P | règle de jeu | garder |
| atelier-releve.test.js | 42 | 0 | 0 | 0,2 | P | outillage de la carte | garder |
| sauvegarde-depots.test.js | 115 | 0 | 0 | 0,2 | G | garde-fou | garder |
| core-wave-director.test.js | 66 | 0 | 0 | 0,2 | P | règle de jeu | garder |
| persos-arene.test.js | 16 | 0 | 0 | 0,1 | T | page technique | garder (rapide) |
| publication.test.js | 54 | 0 | 4 | 0,1 | G | garde-fou | garder |
| game-windows-mesh.test.js | 38 | 0 | 0 | 0,1 | G | garde-fou | garder |
| core-ambiance-audio.test.js | 22 | 0 | 0 | 0,1 | L | ancien code | retirer si ?sons=ancien n'est plus voulu |
| core-spread.test.js | 45 | 0 | 0 | 0,1 | P | règle de jeu | garder |
| core-purity.test.js | 16 | 0 | 0 | 0,1 | G | garde-fou | garder |
| persos-integres-finitions.test.js | 19 | 0 | 0 | 0,1 | P | règle de jeu | garder |
| data-monde.test.js | 22 | 0 | 0 | 0,1 | G | garde-fou | garder |
| etage-hygiene.test.js | 16 | 0 | 0 | 0,1 | G | garde-fou | garder ; nettoyer les comparaisons de branche périmées |
| personnages.test.js | 40 | 0 | 0 | 0,1 | L | ancien code | retirer si ?perso=actuel n'est plus voulu |
| core-fog.test.js | 4 | 0 | 0 | 0,1 | P | règle de rendu | garder |
| interface-atelier-protos.test.js | 78 | 0 | 0 | 0,1 | T | page technique | garder (rapide) |
| data-sons-lot3.test.js | 76 | 0 | 0 | 0,1 | P | règle de jeu | garder |
| data-lot3.test.js | 43 | 0 | 0 | 0,1 | G | garde-fou | garder ; nettoyer les comparaisons de branche périmées |
| core-windows.test.js | 54 | 0 | 0 | 0,1 | P | règle de jeu | garder |
| zones-hygiene.test.js | 13 | 0 | 0 | 0,1 | G | garde-fou | garder ; nettoyer les comparaisons de branche périmées |
| map-svg.test.js | 24 | 0 | 0 | 0,1 | T | page technique | garder (rapide) |
| sauvegarde-donnees.test.js | 31 | 0 | 0 | 0,1 | G | garde-fou | garder |
| persos-donnees.test.js | 26 | 0 | 1 | 0,1 | G | garde-fou | garder |
| data-textures.test.js | 25 | 0 | 0 | 0,1 | G | garde-fou | garder |
| versions-schema.test.js | 38 | 0 | 0 | 0,1 | G | garde-fou | garder |
| core-pose-allures.test.js | 26 | 0 | 0 | 0,1 | L | ancien code | retirer si ?perso=actuel n'est plus voulu |
| economie.test.js | 201 | 0 | 0 | 0,1 | P | règle de jeu | garder |
| atelier-hygiene.test.js | 18 | 0 | 0 | 0,1 | G | garde-fou | garder ; nettoyer les comparaisons de branche périmées |
| core-player-down.test.js | 40 | 0 | 0 | 0,1 | P | règle de jeu | garder |
| core-viewport.test.js | 66 | 0 | 0 | 0,1 | P | règle de jeu | garder |
| core-collision.test.js | 22 | 0 | 0 | 0,1 | P | règle de jeu | garder |
| core-variants.test.js | 25 | 0 | 0 | 0,1 | P | règle de jeu | garder |
| interface-integree.test.js | 121 | 0 | 0 | 0,1 | G | garde-fou | garder |
| maps-hygiene.test.js | 12 | 0 | 0 | 0,1 | G | garde-fou | garder |
| data-ambiance.test.js | 29 | 0 | 0 | 0,1 | G | garde-fou | garder ; nettoyer les comparaisons de branche périmées |
| core-audio-mix.test.js | 17 | 0 | 0 | 0,1 | P | règle de jeu | garder |
| core-nav.test.js | 17 | 0 | 0 | 0,1 | G | garde-fou | garder |
| etage-directeur.test.js | 20 | 0 | 0 | 0,1 | P | règle de jeu | garder |
| core-audio-lot3.test.js | 15 | 0 | 0 | 0,1 | L | ancien code | retirer si ?sons=ancien n'est plus voulu |
| core-player-stats-lot3.test.js | 24 | 0 | 0 | 0,0 | P | règle de jeu | garder |
| core-player-stats.test.js | 74 | 0 | 0 | 0,0 | P | règle de jeu | garder |
| data-i18n.test.js | 11 | 0 | 0 | 0,0 | G | garde-fou | garder |
| hygiene.test.js | 5 | 0 | 0 | 0,0 | G | garde-fou | garder |
| interface-atelier-mesure.test.js | 82 | 0 | 0 | 0,0 | G | garde-fou | garder |
| atelier-ecarts.test.js | 42 | 0 | 0 | 0,0 | T | page technique | garder (rapide) |
| zones-splash.test.js | 14 | 0 | 0 | 0,0 | P | règle de jeu | garder |
| game-carte-mesh.test.js | 5 | 0 | 0 | 0,0 | G | garde-fou | garder |
| core-pose.test.js | 32 | 0 | 0 | 0,0 | L | ancien code | retirer si ?perso=actuel n'est plus voulu |
| interface-atelier-mock.test.js | 101 | 0 | 0 | 0,0 | T | page technique | garder (rapide) |
| interface-atelier-donnees.test.js | 42 | 0 | 0 | 0,0 | T | page technique | garder (rapide) |
| interface-atelier-ecrans.test.js | 50 | 0 | 0 | 0,0 | T | page technique | garder (rapide) |
| stair-walk.test.js | 29 | 0 | 0 | 0,0 | P | règle de jeu | garder |
| data-vagues.test.js | 19 | 0 | 0 | 0,0 | P | règle de jeu | garder |
| core-combat.test.js | 24 | 0 | 0 | 0,0 | P | règle de jeu | garder |
| core-pose-lot3.test.js | 18 | 0 | 0 | 0,0 | L | ancien code | retirer si ?perso=actuel n'est plus voulu |
| core-camera.test.js | 15 | 0 | 0 | 0,0 | P | règle de jeu | garder |
| core-rng.test.js | 4 | 0 | 0 | 0,0 | G | garde-fou | garder |
| zones-rendu.test.js | 7 | 0 | 0 | 0,0 | P | règle de jeu | garder |
| bank.test.js | 30 | 0 | 0 | 0,0 | G | garde-fou | garder |
| game-data.test.js | 7 | 0 | 0 | 0,0 | G | garde-fou | garder |
| furniture-model.test.js | 8 | 0 | 0 | 0,0 | P | règle de jeu | garder |
| interface-atelier-hygiene.test.js | 6 | 0 | 0 | 0,0 | G | garde-fou | garder |
| maps-fidelite.test.js | 32 | 0 | 0 | 0,0 | V | valeurs exactes | garder (rapide) |
| etage-fondu.test.js | 33 | 0 | 0 | 0,0 | P | règle de jeu | garder |
| core-footsteps.test.js | 9 | 0 | 0 | 0,0 | P | règle de jeu | garder |
| atelier-decisions.test.js | 22 | 0 | 0 | 0,0 | P | outillage de la carte | garder |
| etage-escaliers.test.js | 42 | 0 | 0 | 0,0 | P | règle de jeu | garder |
| sauvegarde-page.test.js | 39 | 0 | 0 | 0,0 | G | garde-fou | garder |
| core-projectile.test.js | 14 | 0 | 0 | 0,0 | P | règle de jeu | garder |
| core-hud-windows.test.js | 24 | 0 | 0 | 0,0 | P | règle de jeu | garder |
| core-tir-obstacles.test.js | 15 | 0 | 0 | 0,0 | P | règle de jeu | garder |
| interface-integree-retours.test.js | 21 | 0 | 0 | 0,0 | P | protège une page | garder |
| core-movement.test.js | 11 | 0 | 0 | 0,0 | P | règle de jeu | garder |
| core-color.test.js | 38 | 0 | 0 | 0,0 | G | garde-fou | garder |
| core-edge-arrow.test.js | 37 | 0 | 0 | 0,0 | P | règle de jeu | garder |
| data-changelog.test.js | 7 | 0 | 0 | 0,0 | G | garde-fou | garder |
| tokens.test.js | 41 | 0 | 0 | 0,0 | G | garde-fou | garder |
| core-ray.test.js | 10 | 0 | 0 | 0,0 | P | règle de jeu | garder |
| structure.test.js | 35 | 0 | 0 | 0,0 | G | garde-fou | garder |
| data-hud.test.js | 23 | 0 | 0 | 0,0 | G | garde-fou | garder |
| core-stick-aim.test.js | 11 | 0 | 0 | 0,0 | P | règle de jeu | garder |
| i18n.test.js | 12 | 0 | 0 | 0,0 | G | garde-fou | garder |
| icone.test.js | 10 | 0 | 0 | 0,0 | P | protège une page | garder |
| lots.test.js | 10 | 0 | 0 | 0,0 | P | protège une page | garder |
| vendor-three.test.js | 6 | 0 | 0 | 0,0 | G | garde-fou | garder |
| core-vec.test.js | 13 | 0 | 0 | 0,0 | P | règle de jeu | garder |
| workflow.test.js | 9 | 0 | 0 | 0,0 | G | garde-fou | garder |
| build.test.js | 2 | 0 | 0 | 0,0 | G | garde-fou | garder |
| jeu-html.test.js | 2 | 0 | 0 | 0,0 | G | garde-fou | garder |
| package.test.js | 4 | 0 | 0 | 0,0 | G | garde-fou | garder |

## Playwright — suite rapide

358 exécutions (358 jouées, 0 ignorées) ; 0 échecs, 0 instables ; durée du rapport 11,4 min ; somme des durées 22,6 min.
Pages chargées (serveur de comptage, documents .html) : 365 — /jeu.html 201, /sauvegarde.html 69, /dev/ 36, / 22, /sons.html 20, /carte.html 16, /atelier-interface.html 1.

| Fichier | Projet | Exéc. | OK | Échecs | Instables | Ignorés | Durée (min) | Chargements estimés | Cat. | Reco. |
|---|---|---|---|---|---|---|---|---|---|---|
| interface-integree.spec.js | bureau | 47 | 47 | 0 | 0 | 0 | 6,1 | 43 | G | garder, accélérer (regrouper les tailles) |
| argent.spec.js | bureau | 53 | 53 | 0 | 0 | 0 | 5,5 | 57 | G | garder, regrouper |
| persos-integres.spec.js | bureau | 43 | 43 | 0 | 0 | 0 | 4,9 | 48 | G | garder, regrouper |
| jeu-interface.spec.js | bureau | 22 | 22 | 0 | 0 | 0 | 1,5 | 18 | G | garder ; mobile en doublon |
| atelier-retours.spec.js | bureau | 8 | 8 | 0 | 0 | 0 | 1,1 | 13 | F | palier complet |
| sons-page.spec.js | mobile | 10 | 10 | 0 | 0 | 0 | 0,8 | 10 | T | retirer sauf chargement et axe ; sortir de la suite rapide |
| sons-page.spec.js | bureau | 10 | 10 | 0 | 0 | 0 | 0,8 | 10 | T | retirer sauf chargement et axe ; sortir de la suite rapide |
| publication.spec.js | bureau | 27 | 27 | 0 | 0 | 0 | 0,6 | 21 | G | garder |
| sauvegarde.spec.js | mobile | 33 | 33 | 0 | 0 | 0 | 0,3 | 34 | G | garder |
| sauvegarde.spec.js | bureau | 33 | 33 | 0 | 0 | 0 | 0,3 | 34 | G | garder |
| carte.spec.js | bureau | 14 | 14 | 0 | 0 | 0 | 0,2 | 13 | T | retirer sauf chargement et axe ; sortir de la suite rapide |
| dev.spec.js | bureau | 19 | 19 | 0 | 0 | 0 | 0,1 | 37 | G | garder |
| dev.spec.js | mobile | 19 | 19 | 0 | 0 | 0 | 0,1 | 37 | G | garder |
| attente.spec.js | mobile | 10 | 10 | 0 | 0 | 0 | 0,1 | 9 | G | garder |
| attente.spec.js | bureau | 10 | 10 | 0 | 0 | 0 | 0,1 | 9 | G | garder |

### 25 tests les plus lents (rapide)

| Durée (s) | Fichier:ligne | Projet | Titre |
|---|---|---|---|
| 18,2 | interface-integree.spec.js:49 | bureau | les 7 tailles de l'atelier : HUD, pire cas, à terre, protégé, pause, mort, monde terminé › 2560x1080 : aucun hors cible  |
| 16,1 | interface-integree.spec.js:238 | bureau | états du jeu › ?labels=1 et ?zoom=1 : le HUD garde les mêmes boîtes |
| 15,0 | interface-integree.spec.js:589 | bureau | compatibilité avec les refontes de lot-4b (lot 3l-C) › atelier : « Actuel » charge le jeu intégré et en mesure les blocs |
| 14,5 | persos-integres.spec.js:309 | bureau | personnages intégrés (choix par défaut) › aucune fuite de géométrie ni de texture après 10 allers-retours d'étage et 3 « |
| 14,2 | interface-integree.spec.js:438 | bureau | annonces, réseau, stockage, accessibilité, CLS › CLS avec les données retardées de 400 ms (1440 px) : au plus 0,1 |
| 12,1 | persos-integres.spec.js:247 | bureau | personnages intégrés (choix par défaut) › budget U4 (défaut ; ?perso=riche&sang=1) : au plus 45 000 triangles et 400 app |
| 11,9 | persos-integres.spec.js:247 | bureau | personnages intégrés (choix par défaut) › budget R1 (défaut ; ?perso=riche&sang=1) : au plus 45 000 triangles et 400 app |
| 11,8 | interface-integree.spec.js:420 | bureau | annonces, réseau, stockage, accessibilité, CLS › axe : aucune violation (HUD, à terre, pause, fin) à 1440×900 |
| 11,8 | persos-integres.spec.js:247 | bureau | personnages intégrés (choix par défaut) › budget U1 (défaut ; ?perso=riche&sang=1) : au plus 45 000 triangles et 400 app |
| 11,7 | interface-integree.spec.js:438 | bureau | annonces, réseau, stockage, accessibilité, CLS › CLS avec les données retardées de 400 ms (768 px) : au plus 0,1 |
| 11,5 | interface-integree.spec.js:49 | bureau | les 7 tailles de l'atelier : HUD, pire cas, à terre, protégé, pause, mort, monde terminé › 1440x900 : aucun hors cible ( |
| 11,3 | argent.spec.js:335 | bureau | multi-onglets › deux pages additionnent leurs gains ; la page affichée suit le signal storage |
| 11,3 | interface-integree.spec.js:228 | bureau | états du jeu › mode essai : « MODE ESSAI » à gauche sous chutes et étage ; absent hors mode essai |
| 11,3 | argent.spec.js:197 | bureau | conservation à la mort › la mort conserve tout : E2-7 affiche « Argent gagné » et « Solde » ; « Rejouer » repart avec le |
| 10,8 | interface-integree.spec.js:100 | bureau | stabilité : aucune boîte ne bouge quand les valeurs parcourent leur plage (0 px) › vie, argent, vague, chutes, restants, |
| 10,7 | atelier-retours.spec.js:43 | bureau | mur percé autour du joueur caché › le joueur à découvert : le mur percé ne change rien (même image avec et sans) |
| 10,6 | interface-integree.spec.js:486 | bureau | retours du propriétaire, mesurés (lot 3l-C) › REC, VIE et chutes + étage finissent au même bord droit ; restants et tués |
| 10,6 | atelier-retours.spec.js:60 | bureau | mur percé autour du joueur caché › le joueur devant un mur, visible : même image avec et sans ?percee |
| 10,3 | argent.spec.js:802 | bureau | budget et performance › U1 : sans le détail de l'atelier, la référence (à la brume près) ; avec, 30 000 triangles et 240 |
| 10,3 | atelier-retours.spec.js:33 | bureau | mur percé autour du joueur caché › derrière le mur sud : caché (une seule teinte) avec ?percee=0, visible à travers la t |
| 10,2 | interface-integree.spec.js:326 | bureau | états du jeu › ?wave=40&fin=monde : écran de victoire « Monde terminé » tout de suite (bonus de fin de monde, mode essai |
| 10,1 | argent.spec.js:802 | bureau | budget et performance › R1 : sans le détail de l'atelier, la référence (à la brume près) ; avec, 30 000 triangles et 240 |
| 10,1 | persos-integres.spec.js:238 | bureau | personnages intégrés (choix par défaut) › ?usure=auto suit la manche ; ?usure=3 impose le dernier palier |
| 9,8 | atelier-retours.spec.js:76 | bureau | mur percé autour du joueur caché › aucun matériau transparent ajouté ; le mur percé ne change pas le nombre d'appels |
| 9,5 | interface-integree.spec.js:49 | bureau | les 7 tailles de l'atelier : HUD, pire cas, à terre, protégé, pause, mort, monde terminé › 1024x768 : aucun hors cible ( |

## Playwright — suite complet

2064 exécutions (1633 jouées, 431 ignorées) ; 1 échecs, 0 instables ; durée du rapport 81,1 min ; somme des durées 161,6 min.
Pages chargées (serveur de comptage, documents .html) : 1729 — /jeu.html 1351, /sauvegarde.html 69, /atelier-sons.html 68, /atelier-interface.html 53, /dev/ 36, /atelier-personnages.html 36, /carte.html 32, / 22.

| Fichier | Projet | Exéc. | OK | Échecs | Instables | Ignorés | Durée (min) | Chargements estimés | Cat. | Reco. |
|---|---|---|---|---|---|---|---|---|---|---|
| etage.spec.js | mobile | 54 | 54 | 0 | 0 | 0 | 9,5 | 56 | R | regrouper, palier complet |
| sons-integres-ambiances.spec.js | mobile | 10 | 10 | 0 | 0 | 0 | 6,5 | 9 | R | palier complet |
| carte-jeu.spec.js | mobile | 35 | 35 | 0 | 0 | 0 | 6,4 | 36 | R | regrouper, palier complet |
| atelier-detail.spec.js | mobile | 29 | 26 | 0 | 0 | 3 | 5,8 | 38 | L | retirer (comparaisons à ?detail=0), garder les budgets |
| jeu-zones.spec.js | mobile | 31 | 31 | 0 | 0 | 0 | 5,6 | 34 | R | regrouper, palier complet |
| interface-integree.spec.js | bureau | 47 | 47 | 0 | 0 | 0 | 5,4 | 43 | G | garder, accélérer (regrouper les tailles) |
| sons-integres.spec.js | mobile | 15 | 15 | 0 | 0 | 0 | 5,2 | 16 | R | palier complet |
| etage.spec.js | bureau | 54 | 54 | 0 | 0 | 0 | 5,1 | 56 | R | regrouper, palier complet |
| argent.spec.js | bureau | 53 | 53 | 0 | 0 | 0 | 4,8 | 57 | G | garder, regrouper |
| persos-integres.spec.js | bureau | 43 | 43 | 0 | 0 | 0 | 4,6 | 48 | G | garder, regrouper |
| jeu-ambiance.spec.js | mobile | 40 | 40 | 0 | 0 | 0 | 4,6 | 45 | R | regrouper, palier complet |
| jeu-fenetres.spec.js | mobile | 37 | 37 | 0 | 0 | 0 | 3,9 | 36 | R | regrouper, palier complet |
| etage-salle.spec.js | mobile | 22 | 22 | 0 | 0 | 0 | 3,7 | 23 | R | regrouper, palier complet |
| persos-jeu.spec.js | bureau | 39 | 39 | 0 | 0 | 0 | 3,6 | 48 | F | fusionner dans persos-integres, palier complet |
| atelier-detail.spec.js | bureau | 29 | 29 | 0 | 0 | 0 | 3,4 | 38 | L | retirer (comparaisons à ?detail=0), garder les budgets |
| jeu-zones.spec.js | bureau | 31 | 31 | 0 | 0 | 0 | 3,4 | 34 | R | regrouper, palier complet |
| carte-jeu.spec.js | bureau | 35 | 35 | 0 | 0 | 0 | 3,3 | 36 | R | regrouper, palier complet |
| jeu-chutes.spec.js | mobile | 27 | 27 | 0 | 0 | 0 | 3,3 | 27 | R | regrouper, palier complet |
| jeu-ambiance.spec.js | bureau | 40 | 40 | 0 | 0 | 0 | 3,2 | 45 | R | regrouper, palier complet |
| jeu-vagues.spec.js | bureau | 31 | 31 | 0 | 0 | 0 | 3,1 | 30 | R | regrouper, palier complet |
| jeu-sons.spec.js | mobile | 16 | 16 | 0 | 0 | 0 | 3,0 | 15 | P | garder |
| jeu-stats.spec.js | mobile | 28 | 28 | 0 | 0 | 0 | 2,7 | 20 | R | regrouper, palier complet |
| sons-integres-ambiances.spec.js | bureau | 10 | 10 | 0 | 0 | 0 | 2,6 | 9 | R | palier complet |
| jeu-fenetres.spec.js | bureau | 37 | 37 | 0 | 0 | 0 | 2,6 | 36 | R | regrouper, palier complet |
| atelier-carte.spec.js | mobile | 16 | 16 | 0 | 0 | 0 | 2,4 | 16 | F | regrouper, palier complet |
| sons-integres.spec.js | bureau | 15 | 15 | 0 | 0 | 0 | 2,4 | 16 | R | palier complet |
| jeu-3d.spec.js | bureau | 27 | 27 | 0 | 0 | 0 | 2,3 | 22 | F | regrouper |
| etage-salle.spec.js | bureau | 22 | 22 | 0 | 0 | 0 | 2,2 | 23 | R | regrouper, palier complet |
| jeu-interface.spec.js | mobile | 22 | 22 | 0 | 0 | 0 | 2,2 | 18 | G | garder ; mobile en doublon |
| jeu.spec.js | bureau | 18 | 18 | 0 | 0 | 0 | 2,1 | 17 | P | garder |
| jeu-planches.spec.js | mobile | 17 | 17 | 0 | 0 | 0 | 2,1 | 19 | R | regrouper, palier complet |
| jeu-chutes.spec.js | bureau | 27 | 27 | 0 | 0 | 0 | 2,1 | 27 | R | regrouper, palier complet |
| jeu-monde.spec.js | bureau | 22 | 21 | 0 | 0 | 1 | 2,0 | 19 | R | regrouper, palier complet |
| jeu-pause.spec.js | bureau | 16 | 16 | 0 | 0 | 0 | 2,0 | 9 | P | garder |
| jeu-stats.spec.js | bureau | 28 | 28 | 0 | 0 | 0 | 2,0 | 20 | R | regrouper, palier complet |
| atelier-retours.spec.js | mobile | 8 | 8 | 0 | 0 | 0 | 1,9 | 13 | F | palier complet |
| atelier-visite.spec.js | mobile | 11 | 11 | 0 | 0 | 0 | 1,8 | 9 | F | regrouper |
| jeu-voix.spec.js | mobile | 6 | 5 | 0 | 0 | 1 | 1,7 | 5 | R | palier complet |
| jeu-combat.spec.js | mobile | 11 | 9 | 0 | 0 | 2 | 1,7 | 8 | R | palier complet |
| persos-sang.spec.js | bureau | 15 | 15 | 0 | 0 | 0 | 1,6 | 15 | T | retirer sauf axe et budget |
| jeu-sons.spec.js | bureau | 16 | 15 | 0 | 0 | 1 | 1,5 | 15 | P | garder |
| persos-atelier.spec.js | bureau | 21 | 21 | 0 | 0 | 0 | 1,4 | 22 | T | retirer sauf chargement, axe, cibles, CLS |
| jeu-interface.spec.js | bureau | 22 | 22 | 0 | 0 | 0 | 1,4 | 18 | G | garder ; mobile en doublon |
| jeu-planches.spec.js | bureau | 17 | 17 | 0 | 0 | 0 | 1,3 | 19 | R | regrouper, palier complet |
| jeu-textures.spec.js | bureau | 19 | 19 | 0 | 0 | 0 | 1,3 | 16 | R | regrouper |
| atelier-carte.spec.js | bureau | 16 | 16 | 0 | 0 | 0 | 1,3 | 16 | F | regrouper, palier complet |
| jeu-pause.spec.js | mobile | 16 | 6 | 0 | 0 | 10 | 1,2 | 4 | P | garder |
| jeu-rendu.spec.js | bureau | 14 | 13 | 0 | 0 | 1 | 1,2 | 14 | P | garder |
| jeu-voix.spec.js | bureau | 6 | 5 | 1 | 0 | 0 | 1,2 | 5 | R | palier complet |
| atelier-retours.spec.js | bureau | 8 | 8 | 0 | 0 | 0 | 1,0 | 13 | F | palier complet |
| atelier-visite.spec.js | bureau | 11 | 11 | 0 | 0 | 0 | 1,0 | 9 | F | regrouper |
| jeu-combat.spec.js | bureau | 11 | 10 | 0 | 0 | 1 | 1,0 | 8 | R | palier complet |
| interface-atelier.spec.js | bureau | 34 | 34 | 0 | 0 | 0 | 1,0 | 31 | T | retirer sauf chargement, axe, cibles, CLS |
| jeu-personnages.spec.js | bureau | 11 | 11 | 0 | 0 | 0 | 0,9 | 11 | L | retirer (sauf budget et lisibilité) |
| sons-page.spec.js | mobile | 10 | 10 | 0 | 0 | 0 | 0,7 | 10 | T | retirer sauf chargement et axe ; sortir de la suite rapide |
| sons-page.spec.js | bureau | 10 | 10 | 0 | 0 | 0 | 0,7 | 10 | T | retirer sauf chargement et axe ; sortir de la suite rapide |
| atelier-sons.spec.js | bureau | 23 | 23 | 0 | 0 | 0 | 0,6 | 18 | T | retirer sauf chargement, axe, CLS |
| atelier-scenes.spec.js | bureau | 14 | 14 | 0 | 0 | 0 | 0,6 | 13 | T | retirer sauf axe |
| publication.spec.js | mobile | 27 | 27 | 0 | 0 | 0 | 0,6 | 21 | G | garder |
| publication.spec.js | bureau | 27 | 27 | 0 | 0 | 0 | 0,6 | 21 | G | garder |
| atelier-scenes.spec.js | mobile | 14 | 13 | 0 | 0 | 1 | 0,5 | 13 | T | retirer sauf axe |
| jeu.spec.js | mobile | 18 | 6 | 0 | 0 | 12 | 0,4 | 6 | P | garder |
| interface-atelier-ecrans.spec.js | bureau | 17 | 17 | 0 | 0 | 0 | 0,3 | 17 | T | retirer sauf axe |
| persos-jeu.spec.js | mobile | 39 | 3 | 0 | 0 | 36 | 0,3 | 3 | F | fusionner dans persos-integres, palier complet |
| sauvegarde.spec.js | bureau | 33 | 33 | 0 | 0 | 0 | 0,3 | 34 | G | garder |
| sauvegarde.spec.js | mobile | 33 | 33 | 0 | 0 | 0 | 0,3 | 34 | G | garder |
| jeu-monde.spec.js | mobile | 22 | 1 | 0 | 0 | 21 | 0,2 | 0 | R | regrouper, palier complet |
| atelier-sons.spec.js | mobile | 23 | 18 | 0 | 0 | 5 | 0,2 | 18 | T | retirer sauf chargement, axe, CLS |
| atelier-choix.spec.js | bureau | 6 | 6 | 0 | 0 | 0 | 0,2 | 5 | T | retirer sauf chargement et axe |
| jeu-rendu.spec.js | mobile | 14 | 1 | 0 | 0 | 13 | 0,2 | 0 | P | garder |
| carte.spec.js | mobile | 14 | 14 | 0 | 0 | 0 | 0,1 | 13 | T | retirer sauf chargement et axe ; sortir de la suite rapide |
| dev.spec.js | mobile | 19 | 19 | 0 | 0 | 0 | 0,1 | 37 | G | garder |
| carte.spec.js | bureau | 14 | 14 | 0 | 0 | 0 | 0,1 | 13 | T | retirer sauf chargement et axe ; sortir de la suite rapide |
| dev.spec.js | bureau | 19 | 19 | 0 | 0 | 0 | 0,1 | 37 | G | garder |
| atelier-pages.spec.js | mobile | 10 | 10 | 0 | 0 | 0 | 0,1 | 11 | T | retirer sauf chargement et axe |
| atelier-pages.spec.js | bureau | 10 | 10 | 0 | 0 | 0 | 0,1 | 11 | T | retirer sauf chargement et axe |
| attente.spec.js | mobile | 10 | 10 | 0 | 0 | 0 | 0,1 | 9 | G | garder |
| attente.spec.js | bureau | 10 | 10 | 0 | 0 | 0 | 0,1 | 9 | G | garder |
| atelier-choix.spec.js | mobile | 6 | 5 | 0 | 0 | 1 | 0,0 | 5 | T | retirer sauf chargement et axe |
| interface-retenue.spec.js | bureau | 4 | 4 | 0 | 0 | 0 | 0,0 | 4 | T | retirer sauf axe |
| jeu-3d.spec.js | mobile | 27 | 0 | 0 | 0 | 27 | 0,0 | 0 | F | regrouper |
| interface-integree.spec.js | mobile | 47 | 0 | 0 | 0 | 47 | 0,0 | 0 | G | garder, accélérer (regrouper les tailles) |
| argent.spec.js | mobile | 53 | 0 | 0 | 0 | 53 | 0,0 | 0 | G | garder, regrouper |
| interface-atelier.spec.js | mobile | 34 | 0 | 0 | 0 | 34 | 0,0 | 0 | T | retirer sauf chargement, axe, cibles, CLS |
| interface-atelier-ecrans.spec.js | mobile | 17 | 0 | 0 | 0 | 17 | 0,0 | 0 | T | retirer sauf axe |
| persos-atelier.spec.js | mobile | 21 | 0 | 0 | 0 | 21 | 0,0 | 0 | T | retirer sauf chargement, axe, cibles, CLS |
| jeu-vagues.spec.js | mobile | 31 | 0 | 0 | 0 | 31 | 0,0 | 0 | R | regrouper, palier complet |
| persos-integres.spec.js | mobile | 43 | 0 | 0 | 0 | 43 | 0,0 | 0 | G | garder, regrouper |
| interface-retenue.spec.js | mobile | 4 | 0 | 0 | 0 | 4 | 0,0 | 0 | T | retirer sauf axe |
| jeu-personnages.spec.js | mobile | 11 | 0 | 0 | 0 | 11 | 0,0 | 0 | L | retirer (sauf budget et lisibilité) |
| jeu-textures.spec.js | mobile | 19 | 0 | 0 | 0 | 19 | 0,0 | 0 | R | regrouper |
| persos-sang.spec.js | mobile | 15 | 0 | 0 | 0 | 15 | 0,0 | 0 | T | retirer sauf axe et budget |

### Échecs et instables (complet)

| Fichier:ligne | Projet | Statut | Titre | Erreur |
|---|---|---|---|---|
| jeu-voix.spec.js:107 | bureau | unexpected | voix de zombies › un zombie à l'extérieur derrière un mur est joué étouffé ; le même devant une fenêtre ne l'est pas | Error: ambiance-vent  expect(received).toBe(expected) // Object.is equality |

### 25 tests les plus lents (complet)

| Durée (s) | Fichier:ligne | Projet | Titre |
|---|---|---|---|
| 53,7 | sons-integres-ambiances.spec.js:111 | mobile | boucles d'ambiance › mort : boucles et battement de cœur arrêtés (et le restent) ; « Rejouer » les relance |
| 52,6 | sons-integres-ambiances.spec.js:169 | mobile | limite de voix et hygiène › meute de 10 zombies pendant 12 s de jeu : jamais plus de maxVoices voix ; console propre |
| 49,7 | sons-integres-ambiances.spec.js:91 | mobile | boucles d'ambiance › vent et feu : une seule voix chacune, aucune avant le geste, coupées à la pause puis reprises |
| 48,8 | sons-integres-ambiances.spec.js:129 | mobile | boucles d'ambiance › ?sons=ancien : aucune boucle nouvelle, aucun son nouveau |
| 41,3 | sons-integres-ambiances.spec.js:73 | mobile | sons nouveaux sur leur événement › en jeu : la dernière planche arrachée fait craquer la fenêtre (une seule fois) |
| 38,4 | sons-integres-ambiances.spec.js:40 | mobile | sons nouveaux sur leur événement › chaque son nouveau se joue sur son événement, sous son identifiant, avec son tampon |
| 36,9 | carte-jeu.spec.js:83 | mobile | carte par défaut › axe : aucune violation (667×375 et 1440×900) |
| 35,7 | sons-integres.spec.js:105 | mobile | sons intégrés : lecture sous les identifiants du jeu › versions non préchargées : calculées au premier usage puis gardée |
| 31,5 | jeu-zones.spec.js:670 | mobile | zones : mobilier de complément, budget, interface › axe sans violation : annonce « Nouvelle zone » visible, panneau de p |
| 31,1 | jeu-sons.spec.js:163 | mobile | sons : volume, pause, voix › le journal est borné à 200 entrées |
| 29,2 | sons-integres.spec.js:81 | mobile | sons intégrés : lecture sous les identifiants du jeu › pas du joueur, planche arrachée, voix par type : le son et le tam |
| 29,1 | etage.spec.js:950 | mobile | sons, budget, interface › pause pendant le passage d'un zombie dans l'escalier : il ne bouge plus |
| 28,1 | sons-integres-ambiances.spec.js:62 | mobile | sons nouveaux sur leur événement › et pas ailleurs : pas d'intérieur, vie haute, planche arrachée sans fenêtre ouverte,  |
| 27,4 | jeu-voix.spec.js:146 | mobile | ambiance › démarre après le premier geste et s'arrête en pause |
| 26,8 | sons-integres.spec.js:130 | mobile | sons intégrés : lecture sous les identifiants du jeu › réparation : au début de la pose, tampon à la durée de pose (calc |
| 25,8 | sons-integres.spec.js:191 | mobile | sons intégrés : ?sons= › ?sons=ancien : pack d'avant (recettes chargées à la demande), voix communes à la hauteur du typ |
| 25,8 | sons-integres-ambiances.spec.js:140 | mobile | réparation à durée variable › 0,4 / 0,8 / 1,2 / 1,8 s : un tampon par durée, calculé au premier usage, joué en phase ave |
| 25,7 | sons-integres-ambiances.spec.js:193 | mobile | limite de voix et hygiène › sons nouveaux : priorité 1 calculée au chargement (une version), priorité 2 au premier usage |
| 25,4 | jeu-pause.spec.js:219 | bureau | mesures et parcours › le HUD annonce la vie par paliers de 10 % et la mort |
| 25,3 | jeu-voix.spec.js:129 | mobile | voix de zombies › un cri d'attaque part au contact, avec la hauteur de la variante |
| 25,1 | sons-integres-ambiances.spec.js:154 | mobile | réparation à durée variable › en jeu avec ?lvl=reparation:6 : son au début de la pose, à la durée de pose du niveau (0,8 |
| 25,1 | sons-integres.spec.js:148 | mobile | sons intégrés : lecture sous les identifiants du jeu › vraie réparation en jeu : son au début de la pose de la planche ( |
| 25,1 | jeu-voix.spec.js:87 | mobile | voix de zombies › les voix « fond » ne sont jouées qu'une fois leurs tampons prêts |
| 24,9 | carte-jeu.spec.js:435 | mobile | vagues, interface, caméra, budget › ?labels=1 : 7 étiquettes (lot 3g : F7 retirée) alignées sur les fenêtres (écart < 40 |
| 24,8 | jeu-vagues.spec.js:405 | bureau | vagues du lot 2 › ?wave=N invalide est ignoré |

## Totaux par catégorie

| Catégorie | Vitest (tests / s) | Suite rapide (exéc. / min) | Suite complète (exéc. / min) |
|---|---|---|---|
| D | — | — | 276 / 44,8 |
| E | — | — | 8 / 3,2 |
| F | — | 22 / 2,4 | 93 / 8,2 |
| G | 2133 / 47,9 | 294 / 17,5 | 688 / 60,4 |
| I | 16 / 3,2 | — | 12 / 1,1 |
| L | 187 / 0,7 | 7 / 0,4 | 38 / 3,4 |
| P | 4370 / 69,3 | — | 74 / 9,1 |
| R | — | 15 / 1,3 | 263 / 25,8 |
| T | 715 / 49,0 | 20 / 1,0 | 169 / 4,8 |
| V | 149 / 1,6 | — | 12 / 0,8 |

## 30 derniers commits de HEAD (hors fusions)

Documentation seule : 2 ; ciblés : 19 ; larges (racine, .github, vendor ou 4 familles et plus) : 9.

| Commit | Fichiers | Familles | Nature | Sujet |
|---|---|---|---|---|
| fd0b50a | 9 | data/i18n, doc, js, tests/e2e, tests/unit | cible | Lot 4c-C — Noms affichés : main = Recette, dev = Développement |
| 411f1e5 | 36 | .github, css, data, data/i18n, dev, doc, js, pages, racine, scripts, tests/e2e, tests/unit | large | Lot 4c-C — Publication par versions |
| 889181d | 6 | doc, scripts, tests/unit | cible | Lot 4c-B — Archives des versions |
| 188654d | 5 | data, doc, scripts, tests/unit | cible | Lot 4c-A — Inventaire et plan de publication |
| 3d60823 | 2 | tests/unit | cible | Lot 4b — CI de main : comparaison aux sons d'avant sautée sans l'historique |
| 5117312 | 2 | tests/unit | cible | Lot 4b — Tests du 3h et du 3i valables après l'entrée dans main |
| 3b12b37 | 1 | doc | doc | Lot 4b — Lighthouse et fluidité notés pour le lot d'optimisation |
| ac5f98a | 4 | doc, tests/unit | cible | Lot 4b — Règles des lots intégrés dans CLAUDE.md et conventions.md |
| 343ad05 | 1 | doc | doc | Lot 4b — Bilan : toutes les évolutions des lots fusionnés |
| 6ae841b | 3 | data, doc, tests/unit | cible | Lot 3m-C — Entrée lot-3m du journal des versions, retours du propriétaire |
| a937f55 | 1 | data | cible | Lot 3m-C — apercu.txt de lot-4b conservé après la fusion |
| d40bec3 | 9 | doc, js/game, tests/e2e, tests/unit | cible | Lot 3m-C — Finitions, bilan et fusion |
| a6cbda5 | 32 | data, data/game, js/game, racine, scripts, tests/e2e, tests/unit | large | Lot 3m-B — Personnages choisis par défaut |
| e046bee | 8 | css, doc, pages, tests/e2e, tests/unit | cible | Lot 3l — Pièce après la somme, marges de 16 px tout le temps |
| a714601 | 17 | css, data/i18n, doc, js/game, pages, tests/e2e, tests/unit | large | Lot 3l — Retours du propriétaire sur iPhone : argent à droite, pause et fin allégées, aper |
| 6d027d9 | 1 | data | cible | Lot 3l-C — apercu.txt de lot-4b conservé après la fusion |
| 985a090 | 5 | data, doc, tests/e2e, tests/unit | cible | Lot 3l-C — Finitions, bilan et fusion |
| 83bfd5c | 37 | css, data, data/i18n, doc, js, js/core, js/game, pages, racine, tests/e2e, tests/unit | large | Lot 3l-B — Interface de l'atelier à la place de l'ancienne |
| 60c3966 | 8 | css, data, doc, tests/unit | cible | Lot 3j-D — Passation pour le lot 4b (fusion à blanc dans lot-4b) |
| bd5e78f | 9 | data/game, data/i18n, doc, js/core, js/game, tests/e2e, tests/unit | large | Lot 3j-D — Recul visible au tir ; animation « enjamber » des fenêtres |
| 256fd04 | 4 | css, doc | cible | Lot 3k — Passation pour le lot 4b (intégration de l'interface retenue) |
| 15db76c | 7 | doc, js/core, js/game, tests/e2e, tests/unit | cible | Lot 3j-D — Recul du pistolet au tir ; pas de laser pendant la réparation |
| 57999da | 3 | data, doc, tests/unit | cible | Lot 3i-C — Entrée lot-3i du journal des versions (CI) |
| 56cb762 | 6 | doc, js/core, js/game, tests/unit | cible | Lot 3j-D — Mort selon le côté touché : de face, le zombie tombe en arrière |
| e0579ff | 22 | data/game, data/i18n, doc, js/core, js/game, scripts, tests/e2e, tests/unit | large | Lot 3i-C — Sons nouveaux, bilan et fusion |
| d56ace8 | 10 | css, data/game, doc, js/core, js/game, tests/e2e | large | Lot 3j-D — Tir ou réparation, laser depuis le canon, pistolet lisible |
| 61415e6 | 28 | doc, js, js/core, js/game, tests/e2e, tests/unit | large | Lot 3j-D — Variantes « riche » et sang complet par défaut |
| b15f88a | 1 | tests/e2e | cible | Lot 3i-B — Test de hauteur des voix : pack d'avant et voix par type |
| 8e59dfd | 1 | js/game | cible | Lot 3i-B — Réparation : une version prête à la même durée joue tout de suite |
| 6446fd1 | 40 | css, data, data/game, data/i18n, doc, js, js/core, js/game, pages, scripts, tests/e2e, tests/unit | large | Lot 3i-B — Sons de l'atelier à la place des anciens |

## Classement par fichier

| Fichier | Projet(s) | Cat. | Valeur | Recommandation | Raison | Groupes |
|---|---|---|---|---|---|---|
| e2e/argent.spec.js | bureau | G | garde-fou | garder, regrouper | Sauvegarde réelle : écritures, échecs de stockage, verrouillage, mode essai, multi-onglets ; 1 rechargement par test. | R : /rapporte/montant est fixe/un seul bonus/killAll\(\) et skipWave/aucun gain pendant/ (montants couverts par economie.test et bank.test ; garder un scénario d'intégration (kill → +10)) ; F : /puce d'argent/« \+N »/E2-7 : « Monde terminé »/ordre des blocs E2/ |
| e2e/atelier-carte.spec.js | bureau, mobile | F | détail de comportement | regrouper, palier complet | Collisions d'étagères précises (P1+P2…) et fenêtre U5 : un cas par meuble corrigé au lot 3g. | G : /immobile/zones actives/ (règles de carte (aucun zombie bloqué)) ; G : /appels et triangles/ (budget) ; L : /map=salle/ |
| e2e/atelier-choix.spec.js | bureau, mobile | T | page technique | retirer sauf chargement et axe | atelier-choix.html : choix des sons du lot 3h, page à retirer au lot 13. | G : /axe/se charge sans erreur/ (axe et chargement gardés tant que la page est publiée) |
| e2e/atelier-detail.spec.js | bureau, mobile | L | ancien code | retirer (comparaisons à ?detail=0), garder les budgets | Compare le rendu fin à ?detail=0 (rendu d'avant le 3g). | G : /budget/fuite/ni géométrie ni texture/axe/CLS/textures : 14 textures/ ; I : /1,8 fois le temps/ (durée réelle mesurée dans le navigateur) ; T : /visite\.html : le lien/ |
| e2e/atelier-pages.spec.js | bureau, mobile | T | page technique | retirer sauf chargement et axe | visite.html et ecarts.html : pages techniques du lot 3g. | G : /axe/se charge/ (axe et chargement gardés tant que la page est publiée) |
| e2e/atelier-retours.spec.js | bureau (rapide), mobile (complet) | F | détail de comportement | palier complet | Mur percé (images comparées), portes et grilles : retours visuels du lot 3g ; dans la suite rapide. | I : /devant un mur, visible/ (atelier-retours:60 (mobile), intermittent relevé au 4b) ; R : /sort vers l'est/ (sortie latérale couverte par atelier-retours.test (stair-walk)) ; G : /aucun matériau transparent/ (appels de dessin) |
| e2e/atelier-scenes.spec.js | bureau, mobile | T | page technique | retirer sauf axe | Scènes de 30 s de atelier-sons.html (lot 3h). | G : /axe/ |
| e2e/atelier-sons.spec.js | bureau, mobile | T | page technique | retirer sauf chargement, axe, CLS | atelier-sons.html (lot 3h), page à retirer au lot 13. | G : /axe/CLS/se charge sans erreur/ |
| e2e/atelier-visite.spec.js | bureau, mobile | F | détail de comportement | regrouper | Visite libre (?nospawn=1&wave=31) décrite de sept façons. | G : /atteint/monte par/bloqué par un mur/ (connexité de la carte à pied) ; G : /aucune sauvegarde/ |
| e2e/attente.spec.js | bureau, mobile | G | garde-fou | garder | Accueil publié : jetons, axe, requêtes externes, <noscript>, mouvement réduit ; mobile justifié (page mobile d'abord). |  |
| e2e/carte-jeu.spec.js | bureau, mobile | R | doublon e2e | regrouper, palier complet | Piliers, murs, escaliers, ouverture : couverts par maps-regles, core-collision, data-monde. | G : /bloqué/budget/axe/réseau/stockage/caméra : jamais hors/ ; F : /: un zombie va à l'emplacement/F3 \(ouest/réparation d'une fenêtre à chaque coin/quatre carrés de F8/ (le même siège sur les 8 fenêtres) ; L : /map=salle/empty=1/ |
| e2e/carte.spec.js | bureau (rapide), mobile (complet) | T | page technique | retirer sauf chargement et axe ; sortir de la suite rapide | carte.html (contrôle, à retirer au lot 13) ; dans la suite rapide. | G : /axe/se charge/ ; L : /map=salle/map= inconnu/ |
| e2e/dev.spec.js | bureau, mobile | G | garde-fou | garder | Page /dev/ publiée : journal, axe, 44 px ; mobile justifié. |  |
| e2e/etage-salle.spec.js | bureau, mobile | R | doublon e2e | regrouper, palier complet | Séquence de la porte 3 et seconde salle : couvertes par etage-directeur, zones-directeur, etage-escaliers. | G : /budget/requête/aucune limite/jamais plus/rez-de-chaussée avec les deux escaliers/ ; L : /map=salle/ |
| e2e/etage.spec.js | bureau, mobile | R | doublon e2e | regrouper, palier complet | Escalier physique, étages, apparitions : couverts par stair-walk, etage-floors, etage-zombies, etage-escaliers. | G : /budget/géométries et de textures/axe/requête/CLS/jamais plus de 10/HUD : colonne/ ; L : /map=salle/ ; F : /fps=1/ |
| e2e/interface-atelier-ecrans.spec.js | bureau | T | page technique | retirer sauf axe | Écrans fictifs de l'atelier de l'interface (lot 3k). | I : /Côte à côte/ (interface-atelier-ecrans:145, délai de 5 s sous charge) ; G : /axe/ |
| e2e/interface-atelier.spec.js | bureau | T | page technique | retirer sauf chargement, axe, cibles, CLS | atelier-interface.html (lot 3k), page à retirer au lot 13. | G : /axe/cibles/CLS/se charge/ |
| e2e/interface-integree.spec.js | bureau | G | garde-fou | garder, accélérer (regrouper les tailles) | Interface du jeu : cibles, marges, 14 px, stabilité, axe, CLS aux 7 tailles ; dans la suite rapide. | F : /compatibilité/lot 3g, visite/lot 3i, sons/lot 3j \(sang/atelier : « Actuel »/ (compatibilité des refontes du 4b, déjà couverte ailleurs) |
| e2e/interface-retenue.spec.js | bureau | T | page technique | retirer sauf axe | interface-retenue.html (lot 3k). | G : /axe/ |
| e2e/jeu-3d.spec.js | bureau | F | détail de comportement | regrouper | Paramètres ?tilt= et ?zoom= et canvas plein écran, déjà vérifiés par jeu.spec et core-camera/core-viewport. | G : /16 px/zones de sécurité/ ; L : /angles du joueur/ (?perso=actuel) |
| e2e/jeu-ambiance.spec.js | bureau, mobile | R | doublon e2e | regrouper, palier complet | Animation de vague et VHS : chronologie couverte par core-wave-splash (57) et core-vhs (32). | G : /axe/budget/requête/cibles/tient dans la fenêtre/ ; V : /3,8 s/plafonds d'opacité/horloge réelle/ (valeurs exactes ou horloge réelle) |
| e2e/jeu-chutes.spec.js | bureau, mobile | R | doublon e2e | regrouper, palier complet | Chute, relevage, invulnérabilité : couverts par core-player-down (35). | G : /budget/réseau/axe/ |
| e2e/jeu-combat.spec.js | bureau, mobile | R | doublon e2e | palier complet | Tir automatique et dégâts à l'impact : couverts par core-combat, core-projectile, core-ray. | P : /deux doigts/souris/défilement/ (entrées réelles (souris, tactile CDP), sans équivalent unitaire) |
| e2e/jeu-fenetres.spec.js | bureau, mobile | R | doublon e2e | regrouper, palier complet | Siège, arrachage, réparation : couverts par core-windows (33) et core-siege (45). | G : /budget/réseau/axe/16 px/aucun zombie n'est dans la salle/bloqué/ ; F : /planks=\$/planks=.*invalide/\?planks=/ (paramètre d'essai décliné en plusieurs cas) ; F : /fps=1/ |
| e2e/jeu-interface.spec.js | bureau (rapide), mobile (complet) | G | garde-fou | garder ; mobile en doublon | HUD : marges, 14 px, 44 px, axe, requêtes ; recoupe interface-integree (même HUD B). | F : /E2-11/flèche/restent calculées/ (élément retiré (E2-11)) ; F : /index\.html n'a aucune/ |
| e2e/jeu-monde.spec.js | bureau | R | doublon e2e | regrouper, palier complet | Monde du lot 1b sur la salle : collisions, apparitions, IA couvertes par core-collision, core-nav, core-monde-ia. | G : /bloqué/300 appels/requête/CLS/16 px/sans \?test=1/ ; P : /tactile/vrais mouvements de souris/ |
| e2e/jeu-pause.spec.js | bureau, mobile | P | protège une page | garder | Pause, touches, plein écran, parcours cliqué : intégration sans équivalent unitaire. | G : /44 px/requête/localStorage/URL/CLS/ |
| e2e/jeu-personnages.spec.js | bureau | L | ancien code | retirer (sauf budget et lisibilité) | Personnages du lot 1c (variantes, poses de pose.js avec ?perso=actuel) remplacés par les personnages v2. | G : /appels de dessin/budget/ ; G : /visible et distinct du sol/ (contraste personnages / sol) ; I : /poses des zombies/ (pose des zombies, intermittent relevé au 4b) |
| e2e/jeu-planches.spec.js | bureau, mobile | R | doublon e2e | regrouper, palier complet | Géométrie des planches et débris : couverte par core-plank-layout (36) et game-windows-mesh (24). | G : /budget/requête/sans \?test=1/42 trian/ne coûte aucun triangle/ ; G : /luminance/plusieurs couleurs/ (contraste) |
| e2e/jeu-rendu.spec.js | bureau | P | protège une page | garder | Rendu réel (laser, balle visible, boucle cachée, Three.js local) : sans équivalent unitaire. | G : /sans \?test=1/aucune requête hors du site/16 px/ ; L : /ombres lointaines/gardent leur ombre/ (mesure avec ?perso=actuel) |
| e2e/jeu-sons.spec.js | bureau, mobile | P | protège une règle de jeu | garder | Aucun son avant le geste, pause, voix, chargement : intégration audio réelle. | E : /M et le bouton « Son » coupent/ (test faux depuis le lot 3i : le journal contient le début et l’arrêt de la boucle ambiance-vent, sans champ muted ; le jeu coupe bien (gain 0, boucles arrêtées). Échoue 3/3 seul, passe sous charge (boucle pas encore lancée). Correctif : ignorer les entrées loop) ; G : /axe/requête réseau/ ; P : /téléphone : une invitation/ |
| e2e/jeu-stats.spec.js | bureau, mobile | R | doublon e2e | regrouper, palier complet | Cône, portée, dégâts, cadence, vie : couverts par core-spread (29), core-tir-stats (21), core-player-stats (37). | G : /requête/axe/300 appels/valeurs hostiles/ ; G : /même graine, mêmes angles/ (déterminisme) ; V : /cadence : intervalle/vitesse : / (une valeur par niveau) |
| e2e/jeu-textures.spec.js | bureau | R | doublon e2e | regrouper | Textures du lot 1c : couvertes par core-texgen, data-textures ; chargement qui échoue : seul ici. | G : /requête/CLS/stockage/sans \?test=1/budget/ ; P : /introuvable/ne se charge pas/aucun message d'erreur/arrière-plan/écran de préparation/ |
| e2e/jeu-vagues.spec.js | bureau | R | doublon e2e | regrouper, palier complet | Vagues sur la salle : couvertes par core-waves (46), core-wave-director (43), data-vagues. | G : /jamais plus de maxConcurrent/190/axe/budget/requête/16 px/ ; L : /rampe baisse le bassin/pack d'avant/ (pose.js (?perso=actuel) et ?sons=ancien) ; V : /\?wave=\d+ : types et allures/ |
| e2e/jeu-voix.spec.js | bureau, mobile | R | doublon e2e | palier complet | Voix de zombies : couvertes par core-zombie-voice (20), core-sound-director. | E : /derrière un mur est joué étouffé/ (test faux depuis le lot 3i, même cause que jeu-sons:93 : l’entrée de boucle ambiance-vent n’a pas de champ lowpass ; échoue dès que la boucle a démarré (suite complète du 4e, bureau). Correctif : ignorer les entrées loop) |
| e2e/jeu-zones.spec.js | bureau, mobile | R | doublon e2e | regrouper, palier complet | Porte 1, aile, fin de monde : couverts par zones (37), zones-directeur (41), zones-porte-chemin (28). | G : /budget/géométrie de la porte est libérée/axe/appel réseau/bloqué/44 px/ ; L : /map=salle/ |
| e2e/jeu.spec.js | bureau, mobile | P | protège une page | garder | Démarrage de jeu.html : plein écran, clavier (event.code), portrait, axe : fumée naturelle. | G : /axe/requête/noscript/ |
| e2e/persos-atelier.spec.js | bureau | T | page technique | retirer sauf chargement, axe, cibles, CLS | atelier-personnages.html (lot 3j), page à retirer au lot 13. | G : /axe/cibles/CLS/se charge sans erreur/localStorage/ ; L : /« Actuel » : pièces articulées/ |
| e2e/persos-integres.spec.js | bureau, mobile | G | garde-fou | garder, regrouper | Personnages par défaut : invariance de la logique, budgets 45 000 / 400, fuites, axe ; dans la suite rapide. | L : /perso=actuel/ni pose\.js ni character\.js/ ; R : /animations des allures/siège d'une fenêtre/contact : attaque/joueur : marche/escalier : pose/personnages et sang suivent/ (poses couvertes par persos-animations et persos-jeu (unitaires) ; doublon de persos-jeu.spec) |
| e2e/persos-jeu.spec.js | bureau, mobile | F | doublon de persos-integres.spec | fusionner dans persos-integres, palier complet | Essai du lot 3j-D : mêmes poses, invariance, budgets et fuites que persos-integres.spec (lot 3m). | G : /invariance/budget/fuite/axe/console propre/sans \?test=1/ ; P : /tir ou réparation/aucun laser pendant la réparation/ (règle « tir ou réparation » (lot 3j)) ; L : /perso=actuel/ |
| e2e/persos-sang.spec.js | bureau, mobile | T | page technique | retirer sauf axe et budget | Sections sang et mini-arène de atelier-personnages.html. | G : /axe/budget/≤ 3 appels/ |
| e2e/publication.spec.js | bureau, mobile | G | garde-fou | garder | Site assemblé (racine, next/, archives, lots/) : construction et publication du site, axe. |  |
| e2e/sauvegarde.spec.js | bureau, mobile | G | garde-fou | garder | sauvegarde.html : codec, verrouillage, effacement, une seule clé ; mobile justifié. |  |
| e2e/sons-integres-ambiances.spec.js | bureau, mobile | R | doublon e2e | palier complet | Sons nouveaux sur leur événement : couverts par sons-integres-ambiances.test (22). | E : /son nouveau se joue sur son événement/et pas ailleurs/dernière planche arrachée/vent et feu/ (échecs hérités en mobile (3 tests, 3 relances sur 3 aux lots 3m à 4c) ; non reproduits au 4e (suite complète, puis 3 passes isolées) ; durées mobile 25 à 54 s pour un plafond de 60 s : sensibles à la charge (délai), jeu non fautif) ; L : /sons=ancien/ ; G : /maxVoices/ |
| e2e/sons-integres.spec.js | bureau, mobile | R | doublon e2e | palier complet | Sons de l'atelier : empreintes et identifiants couverts par sons-integres.test (35). | L : /sons=ancien/ ; G : /aucun son avant le geste/axe/mode essai/identiques au rendu de Node/ ; T : /sons\.html liste/ |
| e2e/sons-page.spec.js | bureau, mobile | T | page technique | retirer sauf chargement et axe ; sortir de la suite rapide | sons.html (à retirer au lot 13) ; dans la suite rapide en bureau et en mobile. | G : /axe/se charge sans erreur/ |
| unit/atelier-analyse.test.js |  | P | outillage des sons | garder | Analyse pure (crête, niveaux) utilisée par les contrôles des sons intégrés. |  |
| unit/atelier-carte.test.js |  | G | garde-fou | garder | Carte après décisions : règles par zone, simulations sans zombie bloqué. |  |
| unit/atelier-decisions.test.js |  | P | outillage de la carte | garder | Décisions rejouables (npm run carte). |  |
| unit/atelier-decor.test.js |  | G | garde-fou | garder | Décor léger : budget de triangles, hauteurs, zones de dégagement. |  |
| unit/atelier-ecarts.test.js |  | T | page technique | garder (rapide) | ecarts.js, ecarts-svg.js, visite.js : pages ecarts.html et visite.html. |  |
| unit/atelier-hygiene.test.js |  | G | garde-fou | garder ; nettoyer les comparaisons de branche périmées | Pureté des modules de l'atelier de la carte, aucun fichier lourd. |  |
| unit/atelier-releve.test.js |  | P | outillage de la carte | garder | Relevé du modèle (scripts/modele). |  |
| unit/atelier-retours.test.js |  | P | règle de jeu | garder | Sortie latérale d'escalier, emprise des escaliers, murs au plafond. |  |
| unit/atelier-scenes.test.js |  | T | page technique | garder (rapide) | Scènes et propositions de atelier-sons.html. |  |
| unit/atelier-sons-hygiene.test.js |  | G | garde-fou | garder | Pureté de la synthèse 2, jeu inchangé par l'atelier. |  |
| unit/atelier-synth.test.js |  | G | garde-fou | garder | Synthèse 2 (sons du jeu) : rendu déterministe. |  |
| unit/atelier-textures.test.js |  | P | règle de rendu | garder | Textures fines de texgen.js. |  |
| unit/atelier-variantes.test.js |  | T | page technique | garder (rapide) | Variantes de sounds-atelier.json et page atelier-sons.html. |  |
| unit/bank.test.js |  | G | garde-fou | garder | Banque : écritures de la sauvegarde. |  |
| unit/build.test.js |  | G | garde-fou | garder | Construction du site. |  |
| unit/core-ambiance-audio.test.js |  | L | ancien code | retirer si ?sons=ancien n'est plus voulu | Table du pack d'avant (?sons=ancien). |  |
| unit/core-audio-lot3.test.js |  | L | ancien code | retirer si ?sons=ancien n'est plus voulu | Table du pack d'avant (?sons=ancien). |  |
| unit/core-audio-mix.test.js |  | P | règle de jeu | garder | Mixage des sons. |  |
| unit/core-camera.test.js |  | P | règle de jeu | garder | Caméra (perspective, suivi). |  |
| unit/core-collision.test.js |  | P | règle de jeu | garder | Collisions. |  |
| unit/core-color.test.js |  | G | garde-fou | garder | Calcul des contrastes. |  |
| unit/core-combat.test.js |  | P | règle de jeu | garder | Tir automatique. |  |
| unit/core-edge-arrow.test.js |  | P | règle de jeu | garder | Flèches de bord (module encore utilisé par game.js). |  |
| unit/core-enemy-factory.test.js |  | P | règle de jeu | garder | createEnemy. |  |
| unit/core-fog.test.js |  | P | règle de rendu | garder | Brouillard. |  |
| unit/core-footsteps.test.js |  | P | règle de jeu | garder | Pas. |  |
| unit/core-hud-windows.test.js |  | P | règle de jeu | garder | Fenêtres en alerte. |  |
| unit/core-monde-ia-lot3.test.js |  | G | garde-fou | garder | IA : aucun zombie bloqué. |  |
| unit/core-monde-ia.test.js |  | I | instable | étiqueter @instable ; garde-fou (aucun zombie bloqué) : jamais retiré | Intermittent relevé au 4b (simulation longue, délai). |  |
| unit/core-movement.test.js |  | P | règle de jeu | garder | Déplacements. |  |
| unit/core-nav.test.js |  | G | garde-fou | garder | Navigation (connexité). |  |
| unit/core-plank-layout.test.js |  | P | règle de jeu | garder | Planches (42 triangles au plus). |  |
| unit/core-player-down.test.js |  | P | règle de jeu | garder | Chutes. |  |
| unit/core-player-stats-lot3.test.js |  | P | règle de jeu | garder | Statistiques chutes et réparation. |  |
| unit/core-player-stats.test.js |  | P | règle de jeu | garder | Statistiques. |  |
| unit/core-pose-allures.test.js |  | L | ancien code | retirer si ?perso=actuel n'est plus voulu | pose.js (ancien modèle, « actuel » seulement). |  |
| unit/core-pose-lot3.test.js |  | L | ancien code | retirer si ?perso=actuel n'est plus voulu | pose.js (ancien modèle). |  |
| unit/core-pose.test.js |  | L | ancien code | retirer si ?perso=actuel n'est plus voulu | pose.js (ancien modèle). |  |
| unit/core-projectile.test.js |  | P | règle de jeu | garder | Balles. |  |
| unit/core-purity.test.js |  | G | garde-fou | garder | Pureté de js/core/. |  |
| unit/core-ray.test.js |  | P | règle de jeu | garder | Laser. |  |
| unit/core-rng.test.js |  | G | garde-fou | garder | Déterminisme du générateur. |  |
| unit/core-siege.test.js |  | P | règle de jeu | garder | Siège. |  |
| unit/core-sound-director.test.js |  | P | règle de jeu | garder (cas du pack d'avant : L) | Directeur sonore (voix par type, réparation, pack d'avant). |  |
| unit/core-spread.test.js |  | P | règle de jeu | garder | Cône de tir. |  |
| unit/core-stick-aim.test.js |  | P | règle de jeu | garder | Sticks. |  |
| unit/core-synth.test.js |  | P | règle de jeu | garder | synth.js (mélodie et tirs inchangés). |  |
| unit/core-texgen-grain.test.js |  | G | garde-fou | garder | Générateur de textures : déterminisme. |  |
| unit/core-texgen-planche.test.js |  | G | garde-fou | garder | Générateur de textures : déterminisme. |  |
| unit/core-texgen.test.js |  | G | garde-fou | garder | Générateur de textures : déterminisme. |  |
| unit/core-tir-obstacles.test.js |  | P | règle de jeu | garder | Tir et obstacles. |  |
| unit/core-tir-stats.test.js |  | P | règle de jeu | garder | Tir et statistiques. |  |
| unit/core-variants.test.js |  | P | règle de jeu | garder | Variantes. |  |
| unit/core-vec.test.js |  | P | règle de jeu | garder | Vecteurs. |  |
| unit/core-vhs.test.js |  | V | valeurs exactes | garder (rapide) | Plafonds du lot 2c écrits en dur (le test contrôle les données). |  |
| unit/core-viewport.test.js |  | P | règle de jeu | garder | Viewport. |  |
| unit/core-wave-director.test.js |  | P | règle de jeu | garder | Directeur de vagues. |  |
| unit/core-wave-splash.test.js |  | P | règle de jeu | garder | Annonce de vague. |  |
| unit/core-waves.test.js |  | P | règle de jeu | garder | Vagues. |  |
| unit/core-windows.test.js |  | P | règle de jeu | garder | Fenêtres. |  |
| unit/core-zombie-voice.test.js |  | P | règle de jeu | garder | Voix des zombies. |  |
| unit/data-ambiance.test.js |  | G | garde-fou | garder ; nettoyer les comparaisons de branche périmées | Données d'ambiance, hygiène. |  |
| unit/data-annonce-sons.test.js |  | V | valeurs exactes | garder (rapide) | Mesures des sons d'annonce. |  |
| unit/data-changelog.test.js |  | G | garde-fou | garder | Journal des versions (site). |  |
| unit/data-hud.test.js |  | G | garde-fou | garder | Contrastes du HUD. |  |
| unit/data-i18n.test.js |  | G | garde-fou | garder | Clés de texte sans orpheline. |  |
| unit/data-lot3.test.js |  | G | garde-fou | garder ; nettoyer les comparaisons de branche périmées | Données du lot 3, hygiène. |  |
| unit/data-monde.test.js |  | G | garde-fou | garder | Règles de carte (monde). |  |
| unit/data-planches.test.js |  | G | garde-fou | garder | Contraste des planches. |  |
| unit/data-sons-lot3.test.js |  | P | règle de jeu | garder | Recettes de synth.js. |  |
| unit/data-sons.test.js |  | P | règle de jeu | garder (cas du pack d'avant : L) | Recettes de synth.js et pack d'avant. |  |
| unit/data-stats.test.js |  | P | règle de jeu | garder | Données des statistiques. |  |
| unit/data-textures.test.js |  | G | garde-fou | garder | Contraste des textures. |  |
| unit/data-vagues.test.js |  | P | règle de jeu | garder | Données des vagues. |  |
| unit/economie.test.js |  | P | règle de jeu | garder | Économie. |  |
| unit/etage-directeur.test.js |  | P | règle de jeu | garder | Directeur des étages. |  |
| unit/etage-donnees.test.js |  | G | garde-fou | garder | Données d'étage, connexité. |  |
| unit/etage-escaliers.test.js |  | P | règle de jeu | garder | Escaliers. |  |
| unit/etage-floors.test.js |  | P | règle de jeu | garder | Étages. |  |
| unit/etage-fondu.test.js |  | P | règle de jeu | garder | Fondu. |  |
| unit/etage-hygiene.test.js |  | G | garde-fou | garder ; nettoyer les comparaisons de branche périmées | Hygiène de l'étage. |  |
| unit/etage-zombies.test.js |  | G | garde-fou | garder | Zombies sur deux étages : aucun zombie bloqué. |  |
| unit/furniture-model.test.js |  | P | règle de jeu | garder | Meubles. |  |
| unit/game-carte-mesh.test.js |  | G | garde-fou | garder | Maillages de la carte (budget). |  |
| unit/game-data.test.js |  | G | garde-fou | garder | JSON valides du jeu. |  |
| unit/game-windows-mesh.test.js |  | G | garde-fou | garder | Maillages des planches (42 triangles, fuites). |  |
| unit/hygiene.test.js |  | G | garde-fou | garder | Secrets, gros fichiers, dépendances. |  |
| unit/i18n.test.js |  | G | garde-fou | garder | Clés de texte. |  |
| unit/icone.test.js |  | P | protège une page | garder | Icône du site. |  |
| unit/interface-atelier-donnees.test.js |  | T | page technique | garder (rapide) | Données de l'atelier de l'interface. |  |
| unit/interface-atelier-ecrans.test.js |  | T | page technique | garder (rapide) | Écrans fictifs de l'atelier. |  |
| unit/interface-atelier-hygiene.test.js |  | G | garde-fou | garder | Atelier : jeu inchangé, aucun fichier lourd. |  |
| unit/interface-atelier-mesure.test.js |  | G | garde-fou | garder | ui-measure.js : verdicts de cibles, marges et contrastes, utilisés par interface-integree.spec. |  |
| unit/interface-atelier-mock.test.js |  | T | page technique | garder (rapide) | État simulé de l'atelier (ui-mock.js). |  |
| unit/interface-atelier-protos.test.js |  | T | page technique | garder (rapide) | Feuilles proto-a/b/c. |  |
| unit/interface-integree-retours.test.js |  | P | protège une page | garder | Retours du propriétaire sur l'interface. |  |
| unit/interface-integree.test.js |  | G | garde-fou | garder | Interface : formats, jetons, contrastes. |  |
| unit/jeu-html.test.js |  | G | garde-fou | garder | jeu.html. |  |
| unit/lot1-regles.test.js |  | G | garde-fou | garder | Invariance de la logique (simulation de 30 s à graine fixe). |  |
| unit/lots.test.js |  | P | protège une page | garder | js/lots.js. |  |
| unit/map-svg.test.js |  | T | page technique | garder (rapide) | SVG de carte.html. |  |
| unit/maps-conversion.test.js |  | P | règle de jeu | garder | Conversion du plan. |  |
| unit/maps-fidelite.test.js |  | V | valeurs exactes | garder (rapide) | Fidélité au plan relevé. |  |
| unit/maps-hygiene.test.js |  | G | garde-fou | garder | Hygiène des cartes. |  |
| unit/maps-regles.test.js |  | G | garde-fou | garder | Règles de carte (couloirs, connexité). |  |
| unit/package.test.js |  | G | garde-fou | garder | dependencies vide. |  |
| unit/personnages.test.js |  | L | ancien code | retirer si ?perso=actuel n'est plus voulu | character.js (ancien modèle). |  |
| unit/persos-actuels.test.js |  | L | ancien code | retirer si ?perso=actuel n'est plus voulu | Reproduction de character.js en v2 (« current »). |  |
| unit/persos-animations.test.js |  | P | règle de jeu | garder | Animations pose-v2 (glissement des pieds ≤ 15 %). |  |
| unit/persos-arene.test.js |  | T | page technique | garder (rapide) | Mini-arène de l'atelier des personnages. |  |
| unit/persos-donnees.test.js |  | G | garde-fou | garder | Données des personnages, pureté. |  |
| unit/persos-integres-finitions.test.js |  | P | règle de jeu | garder | Chargement allégé, retours du propriétaire. |  |
| unit/persos-integres.test.js |  | G | garde-fou | garder | Invariance, budgets. |  |
| unit/persos-jeu.test.js |  | G | garde-fou | garder ; corriger la comparaison à origin/lot-4b | Invariance des données de logique ; un cas dépend des références Git locales (échoue si origin/lot-4b manque et main est en retard). | I : /données de logique inchangées/ (dépend de origin/lot-4b et de la branche locale main) |
| unit/persos-kit.test.js |  | P | règle de jeu | garder | Kit des personnages. |  |
| unit/persos-page.test.js |  | T | page technique | garder (rapide) | atelier-personnages.html. |  |
| unit/persos-sang.test.js |  | G | garde-fou | garder | Sang : plafonds, déterminisme, budget. |  |
| unit/persos-variantes.test.js |  | P | règle de jeu | garder | Variantes des personnages. |  |
| unit/publication.test.js |  | G | garde-fou | garder | Assembleur, workflow, publication. |  |
| unit/sauvegarde-depots.test.js |  | G | garde-fou | garder | Dépôts de sauvegarde. |  |
| unit/sauvegarde-donnees.test.js |  | G | garde-fou | garder | Données de sauvegarde. |  |
| unit/sauvegarde-page.test.js |  | G | garde-fou | garder | Page de sauvegarde. |  |
| unit/sauvegarde-schema.test.js |  | G | garde-fou | garder | Schéma, migrations, codec. |  |
| unit/sons-integres-ambiances.test.js |  | P | règle de jeu | garder | Sons nouveaux et boucles. |  |
| unit/sons-integres.test.js |  | P | règle de jeu | garder | Sons intégrés. |  |
| unit/stair-walk.test.js |  | P | règle de jeu | garder | Escalier physique. |  |
| unit/structure.test.js |  | G | garde-fou | garder | Structure du dépôt. |  |
| unit/tests-audit.test.js |  | P | outillage des tests | garder | Fonctions de l'audit des tests et classement complet (lot 4e). |  |
| unit/tokens.test.js |  | G | garde-fou | garder | Jetons de couleur, contrastes. |  |
| unit/vendor-three.test.js |  | G | garde-fou | garder | Three.js copié, jamais édité. |  |
| unit/versions-archiver.test.js |  | G | garde-fou | garder | Archiveur de versions. |  |
| unit/versions-schema.test.js |  | G | garde-fou | garder | Schéma de versions.json. |  |
| unit/workflow.test.js |  | G | garde-fou | garder | Workflow : déclencheurs, permissions. |  |
| unit/zones-directeur.test.js |  | P | règle de jeu | garder | Directeur des zones. |  |
| unit/zones-hygiene.test.js |  | G | garde-fou | garder ; nettoyer les comparaisons de branche périmées | Hygiène des zones. |  |
| unit/zones-mobilier.test.js |  | P | règle de jeu | garder | Mobilier de complément. |  |
| unit/zones-porte-chemin.test.js |  | G | garde-fou | garder | Chemins par la porte (connexité). |  |
| unit/zones-rendu.test.js |  | P | règle de jeu | garder | Rendu des zones. |  |
| unit/zones-splash.test.js |  | P | règle de jeu | garder | Annonce de zone. |  |
| unit/zones.test.js |  | P | règle de jeu | garder | Zones. |  |


<!-- fin de la fiche: tests-audit-annexe -->

<a id="fusion-3k"></a>
<!-- fiche: fusion-3k | ancien: Docs/ref/fusion-3k.md | octets: 6227 | sha256: e826d98ca0f053584fd4bdec8f4b8529da4d83e762a8343b9582c02e70de03b0 -->
# Manifeste de fusion du lot 3k (atelier de l'interface)

La branche `lot-3k` ne modifie aucun fichier du jeu. Elle ajoute des fichiers neufs et touche **six fichiers partagés**, chacun par des lignes à part. Elle sera fusionnée dans la branche d'intégration du lot 4b avec `lot-3g`, `lot-3h` et `lot-3j`, pas directement dans `main`.

## Fichiers partagés modifiés (liste exacte)
| Fichier | Lignes ajoutées ou changées | Résolution en cas de conflit |
|---|---|---|
| `apercu.txt` | 1re ligne `jeu.html` → `interface-retenue.html` (après les choix du propriétaire ; `atelier-interface.html` avant) ; 3e ligne `titre: Argent et sauvegarde` → `titre: Interface retenue` | **Ne jamais fusionner la première ligne** : reprendre le fichier de `main` (ou celui que le lot 4b choisit). |
| `scripts/build.mjs` | une ligne neuve après `mkdirSync(OUT);` : `ENTRIES.push('atelier-interface.html', 'interface-retenue.html'); // lot 3k …` (la liste `ENTRIES` n'est pas touchée) | Garder les deux versions : la liste `ENTRIES` de l'autre branche, puis la ligne `push` du lot 3k. |
| `tests/unit/lot1-regles.test.js` | deux lignes neuves après `const allowed = […]` : `allowed.push('js/core/ui-mock.js');` et `allowed.push('js/core/ui-measure.js');` | Garder les deux versions : la liste et les lignes `push` de chaque lot (le lot 3j ajoute aussi des lignes `push`). |
| `data/changelog.json` | une entrée neuve `lot-3k` en fin de liste (ajoutée après le bilan, à la demande du propriétaire, pour que la CI de la branche repasse au vert) | Garder les deux versions : toutes les entrées, dans l'ordre chronologique de fusion. |
| `tests/unit/data-changelog.test.js`, `tests/e2e/dev.spec.js` | lot courant `lot-4` → `lot-3k` (dernier du journal ; premier affiché, texte « interface ») | Mettre le dernier lot fusionné. |

La consigne parlait d'« une ligne dans `npm run build` de `package.json` » : la liste des fichiers publiés est dans `scripts/build.mjs` (`package.json` appelle seulement `node scripts/build.mjs`). `package.json` n'est donc **pas** modifié. `core-purity.test.js` n'a pas de liste d'autorisation (il parcourt `js/core/`) : non modifié, les deux nouveaux modules le passent. Le test de clés de textes `data-i18n.test.js` n'est **pas** modifié : les textes de l'atelier sont dans `data/i18n/atelier-interface.json`, lu par la page seule (`fetch` de même origine, fusionné en mémoire avec `fr.json`) et vérifié par `tests/unit/interface-atelier-protos.test.js` (clés utilisées, clés présentes, aucune clé commune avec `fr.json`). Résolution recommandée au lot 4b : charger `data/i18n/*.json` par glob dans `data-i18n.test.js`, ou déplacer les clés `ui3k.*` retenues dans `fr.json` (voir `integration-interface.md`).

## Fichiers neufs (aucun conflit possible, noms propres au lot)
`atelier-interface.html`, `interface-retenue.html` ; `css/atelier-interface.css`, `css/proto-a.css`, `css/proto-b.css`, `css/proto-c.css` ; `js/atelier-interface/` (`main.js`, `retenue.js`, `view.js`, `render.js`, `screens.js`, `choices.js`, `actuel.js`, `measure-dom.js`) ; `js/core/ui-mock.js`, `js/core/ui-measure.js` ; `data/game/ui-atelier.json`, `data/i18n/atelier-interface.json` ; `scripts/interface/mesures.mjs`, `scripts/interface/projection.mjs` ; `tests/unit/interface-atelier-{mock,mesure,donnees,hygiene,protos,ecrans}.test.js` ; `tests/e2e/interface-atelier.spec.js`, `tests/e2e/interface-atelier-ecrans.spec.js`, `tests/e2e/interface-retenue.spec.js` ; `Docs/ref/archives/audits-v0.4-v0.7.md#interface-actuelle`, `integration-interface.md`, `archives/audits-v0.4-v0.7.md#atelier-interface`, `fusion-3k.md` ; `Docs/lots/versions/v0.5.md#lot-3k`. Préfixe `interface-atelier-*` choisi pour les tests : `lot-3g` et `lot-3h` créent tous deux `tests/unit/atelier-hygiene.test.js`.

## Fusion à blanc (partie C, `origin` lu le 1er novembre 2026)
Branches temporaires locales `fusion-essai-3k-*`, jamais poussées, supprimées ensuite. Point de départ : le commit « Lot 3k-B » plus le travail de la partie C (commit local temporaire `fusion-essai-3k-wip`, supprimé).

| Branche (hash) | Fichiers en conflit avec `lot-3k` | Conflits déjà présents entre `main` et la branche |
|---|---|---|
| `lot-3g` (`4b63d69`) | `apercu.txt`, `tests/unit/lot1-regles.test.js` | aucun |
| `lot-3h` (`07e93f7`) | `apercu.txt`, `scripts/build.mjs`, `tests/unit/lot1-regles.test.js` | les trois mêmes (la branche part d'avant le lot 4) |
| `lot-3j` (`95f1315`) | `tests/unit/lot1-regles.test.js` (lignes `push` voisines) | aucun |

Tous dans la liste tolérée. **Fusion combinée** (`fusion-essai-3k-tous`, ordre 3g, 3h, 3j, conflits tolérés résolus en gardant les deux versions) : `lot-3g` et `lot-3j` fusionnées ; `lot-3h` **abandonnée** (`git merge --abort`) sur `tests/unit/atelier-hygiene.test.js`, fichier créé à la fois par `lot-3g` et `lot-3h` (conflit entre ces deux lots, aucun fichier du lot 3k en cause). Sur le résultat (3k + 3g + 3j) : `npm run lint` sans erreur ni avertissement ; Vitest **4 777 réussis, 8 échecs sur 4 785**, tous des garde-fous propres à une branche : 5 de `interface-atelier-hygiene.test.js` (« le jeu n'est pas modifié » : les autres lots modifient le jeu), 1 de `interface-atelier-protos.test.js` (première ligne d'`apercu.txt`), 1 de `atelier-hygiene.test.js` du lot 3g (même raison), 1 de `persos-donnees.test.js` du lot 3j (fichiers interdits au lot 3j modifiés par les autres lots). À retirer ou adapter au lot 4b, pas à corriger ici.

## À faire au lot 4b
1. Fusionner `lot-3g` et `lot-3h` d'abord (conflit `atelier-hygiene.test.js` entre eux : renommer l'un des deux fichiers).
2. Fusionner `lot-3k` : résoudre `apercu.txt` (ligne de `main`), `scripts/build.mjs` et `lot1-regles.test.js` en gardant les deux versions.
3. Retirer les garde-fous de branche : le groupe « le jeu n'est pas modifié » de `tests/unit/interface-atelier-hygiene.test.js` et le test `apercu.txt` de `tests/unit/interface-atelier-protos.test.js`.
4. Journal des versions : l'entrée `lot-3k` est déjà dans `data/changelog.json` ; garder celles des autres lots et mettre le dernier lot fusionné dans `data-changelog.test.js` et `dev.spec.js`.

<!-- fin de la fiche: fusion-3k -->

<a id="passation-interface-4b"></a>
<!-- fiche: passation-interface-4b | ancien: Docs/ref/passation-interface-4b.md | octets: 16156 | sha256: 8bede2182fda4f013a8df6362c581191709782966f399b9363515cfdadd24d47 -->
# Passation : intégrer l'interface retenue dans le jeu (lot 4b, rework de l'interface)

Ce fichier suffit pour reprendre le travail sans relire la conversation du lot 3k. Il décrit **l'interface que le propriétaire a retenue**, écran par écran, avec les valeurs exactes, les fichiers sources à porter, les textes à ajouter, les tests à adapter et la façon de fusionner la branche. Le lot 3k n'a **rien** intégré au jeu : tout vit dans des pages techniques.

## 1. Où regarder
- Branche `lot-3k` (dernier commit utile : `a5e4adb`, poussé ; `origin/main` de départ : `c166e53`, lot 4 fusionné).
- **Maquette de référence** : `interface-retenue.html` (aperçu de la branche : `https://nowyyy.github.io/Z-Survival/lots/lot-3k/interface-retenue.html`). Elle ne montre que les choix, sur le vrai jeu en fond, écran par écran ou « Tous les écrans d'un coup », aux 7 tailles. Ajouter `?test=1` expose `window.__zsUi` (`set`, `measure`, `rows`, `stability`).
- Atelier complet (toutes les directions, mesures, côte à côte) : `atelier-interface.html`. Mesures de l'interface d'avant : `Docs/ref/archives/audits-v0.4-v0.7.md#interface-actuelle`. Plan d'intégration détaillé : `Docs/ref/integration-interface.md`. Manifeste de fusion : `Docs/ref/fusion-3k.md`. Méthode de l'atelier : `Docs/ref/archives/audits-v0.4-v0.7.md#atelier-interface`. Bilan : `Docs/lots/versions/v0.5.md#lot-3k`.
- Attention (publication) : un déploiement de `main` a une fois « réussi » sans être servi par GitHub Pages ; si la page publiée paraît ancienne, relancer le workflow `pages.yml` sur `main` et recharger sans cache (les fichiers sont gardés 10 min).

## 2. Décisions du propriétaire (état final, dans l'ordre)
1. **Choix des directions** : HUD **B** « caméscope » ; pause **B** ; fin « mort » **B** ; fin « monde terminé » **B** ; à terre **B** sans cadre blanc ; sticks **A** « sobre » (sous le HUD B) ; menu : plus tard. Boutique, réglages, classement, propositions de priorité 2 : non choisis (rester dans l'atelier). Macros non précisées : celles par défaut de B (texte M, densité compacte, fond léger, contour aucun, argent **sous la vague**).
2. **HUD B, 1re retouche** : vie **sans barre** (garder « VIE » et « 100/100 ») ; « VAGUE » et « RESTANTS » **en entier** (plus « VAG », « RST ») ; zone d'étage (« RDC », « Étage ») de **largeur fixe** ; colonne des tués prévue pour **4 chiffres** (au-delà de 999).
3. **HUD B, 2e retouche** : **« RESTANTS » et l'argent échangés** (restants en haut à droite au-dessus des tués, argent sous la vague) ; **REC, VIE et la ligne chutes + étage s'arrêtent au même bord droit**, celui de REC (le plus long) ; les deux lignes de droite tiennent dans la **hauteur du bouton Pause**.
4. **3e retouche** : tués **sans zéros devant** (57 et non 0057) ; écrans de fin : **« Voir ma sauvegarde » retiré**, remplacé par **« Revenir au menu principal »**, bouton **sans action pour l'instant** ; à terre : texte **sous l'argent**, plus au milieu de l'écran.
5. Conséquence de 4 (décision de l'agent, à confirmer) : « Mode essai » passe dans la colonne de gauche sous chutes + étage (sinon, à terre, il descendait dans la zone des pouces à 812 et 844 px).

## 3. Spécification finale, écran par écran
Base commune : police de base du HUD **15,75 px** (14 px × 1,125, macro M), gras, chiffres tabulaires ; chaque bloc a une **taille fixe en em** (rien ne bouge quand une valeur change) ; fond des blocs `color-mix(in srgb, var(--hud-bg) 78 %, transparent)` (`--hud-bg-alpha`) ; pas de contour de texte ; marges : **16 px + zone de sécurité** (voir § 6, point ouvert) ; ni `filter`, ni `mix-blend-mode`, ni `backdrop-filter`. Libellés en **Rubik Dirt** majuscules (`--font-label`, `--color-action-text`), valeurs en Barlow (`--color-text`), argent en `--color-money`.

### HUD (E2-2) et Pause (E2-5), direction B
| Colonne | Contenu, de haut en bas | Largeur | Notes |
|---|---|---|---|
| Gauche (`left` = marge, retrait intérieur 0,35 em ; largeur 8,8 em + 0,35 em) | 1. **REC** : point rouge 0,7 em qui clignote 1 fois/s (`steps(1)`, opacité 1 → 0,25 ; **fixe** sous `prefers-reduced-motion`) + « REC » + chrono `mm:ss` ou `h:mm:ss` (temps de jeu) | 8,8 em | le plus long : sert de référence |
| | 2. **VIE** : « VIE » + « 64/100 » (valeur alignée à droite sur 3,9 em), **aucune barre** | 8,8 em | `role="progressbar"`, `aria-valuenow`, `aria-valuemax` gardés |
| | 3. **Chutes** (silhouette + nombre, 3 em) et **étage** (icône d'escalier + « RDC » ou « Étage », largeur `8,8 em − 3 em − espace`) sur une ligne | total 8,8 em | même bord droit que REC et VIE |
| | 4. **« MODE ESSAI »** (Rubik Dirt, `--color-warning`), seulement en mode essai | 8,8 em | |
| Centre (centré) | 1. **« VAGUE 07 / 40 »** (numéro sur 2 chiffres, `ui3k.hud.waveOf`) et, en dessous, « RENFORCÉE » aux vagues renforcées (place réservée sinon) | 8,6 em × 2,6 em | |
| | 2. **Argent** (pièce + montant court `formatMoneyCompact` : « 1 234 », « 12,3 k », « 9,9 M »), centré | 8,6 em × 1,6 em | |
| | 3. **À terre** (seulement à terre, voir plus bas) | 19 em | |
| Droite (à gauche de Pause, alignée sur le haut de Pause) | 1. **« RESTANTS 05 »** (valeur sur 2 chiffres) | 8,6 em | hauteur de ligne = (Pause − espace) / 2 |
| | 2. **« TUÉS 57 »** (sans zéros, place pour 4 chiffres) | 8,6 em | idem |
| Pause | icône pause, carrée, angles droits ; taille `max(44 px, 2 × 1,3 em + espace)` ≈ 45 px à 15,75 px | | haut et droite décalés de 0,35 em comme les colonnes |
| Décor | deux équerres blanches de 1,8 em (2 px) aux coins haut gauche et haut droit (pas en bas : zone des pouces) | | décoratives, `aria-hidden` |

Mesures à 844×390 (îlot 47/21) : REC, VIE et étage finissent tous à x = 207 ; restants 591–727 × 22–42, tués 591–727 × 46–66, Pause 731–776 × 21–66 ; argent 354–490 × 61–86. Part de l'écran (HUD + Pause) : 10,1 % à 667×375, 1,9 % à 1440×900.

### Pause (E2-6), direction B
Voile `--color-overlay` sur tout l'écran ; panneau `--color-surface`, **cadre 2 px `--color-text`, angles droits** ; titre « PAUSE » en Rubik Dirt majuscules (`--color-action-text`) ; lignes : solde (pièce + « Solde : … »), état de la sauvegarde (`game.save.status.*`, atténué), « Prochaine zone : manche N » ; boutons (44 px, angles droits) : Reprendre (rouge plein), Plein écran, Son, Effet VHS, Recommencer, puis curseur de volume sur toute la largeur. Écran bas (≤ 520 px de haut) : boutons sur **3 colonnes**, faits sur 2 colonnes ; volume en dernier. Ids du jeu à garder : `#btn-resume`, `#btn-fullscreen`, `#btn-sound`, `#btn-vhs`, `#btn-restart`, `#volume-row` (à placer **après** `#btn-restart`).

### Fins (E2-7), direction B
Même panneau que la pause ; titre avec icône : crâne + « TU ES MORT » ou coche + « MONDE TERMINÉ » ; lignes : vague atteinte, zombies tués, argent gagné (pièce), bonus de fin de monde (monde terminé seulement), solde, meilleure manche, « Nouveau record » (étoile, `--color-money`), mention du mode essai. Boutons : **« Rejouer »** (rouge plein, `#btn-replay`) et **« Revenir au menu principal »** (bouton calme, **sans action** pour l'instant : le menu viendra plus tard) ; le lien `#end-save-link` « Voir ma sauvegarde » est **retiré** de l'écran de fin (la page `sauvegarde.html` reste accessible autrement, à décider). Écran bas : faits sur 2 colonnes, 2 boutons côte à côte.

### À terre (E2-10), direction B
Voile radial `--game-down-veil` sur les bords (inchangé, plein écran, sans filtre) ; **le texte n'est plus au milieu** : il est **dans la colonne centrale du HUD, juste sous l'argent**, sur un fond `--game-down-panel`, **sans cadre blanc**, angles droits : « À TERRE » (Rubik Dirt) + « Tu te relèves dans N s » sur une ligne, puis une barre de compte à rebours (remplissage rouge = secondes restantes / 5) ; en protection : bouclier + « Protégé N s » (barre sur 2 s). Largeur 19 em (bornée à l'écran). Il reste au-dessus de la moitié de l'écran (zone des pouces libre) à toutes les tailles.

### Sticks (E2-3, E2-4), direction A
Place du jeu (16 % et 84 % de la largeur, 68 % de la hauteur), base 112 px : **anneau fin 2 px** `--color-border` sur fond `color-mix(--color-bg 35 %)` ; pastille **ronde 44 px**, cerclée `--color-text`, `--color-action` à gauche, `--color-surface-raised` à droite ; stick au repos à 50 % d'opacité. Les règles de sticks de B ne doivent pas s'appliquer (dans l'atelier : sélecteur `.ui3k-dir-b > .p-stick`).

### Inchangé
Annonce de vague E2-8 (animation et mélodie jugées bonnes) ; effet VHS ; E2-9 et E2-11 ne reviennent pas (ni flèches vers les fenêtres, ni ligne « Fenêtres », ni indicateur de réparation).

## 4. Fichiers sources à porter (atelier → jeu)
- **Rendu** : `js/atelier-interface/render.js` (`renderHud` avec `dir === 'B'`, `renderPause`, `renderEnd`, `renderDownBody` en mode `inline`, `renderSticks('A')`) donne la structure HTML exacte ; dans le jeu, l'écrire **une fois** dans `jeu.html` et ne mettre à jour que les textes dans `js/game/hud.js` (comme aujourd'hui : écriture seulement quand la valeur change).
- **CSS** : base commune = section « Base commune des propositions » de `css/atelier-interface.css` (classes `p-*`), plus `css/proto-b.css` (HUD, panneaux, à terre) et les règles de sticks de `css/proto-a.css`. À porter dans `css/game.css` en renommant `p-*` en `hud-*` et en retirant les préfixes `.ui3k-dir-b` / `.ui3k-dir-a`. Remplacer les variables de l'atelier : `--ui3k-safe-*` → `--safe-*` ; `--ui3k-edge-*` → marges du jeu ; `--ui3k-fs` → `calc(14px * 1.125)` (ou un jeton `--hud-text-scale`) ; `--ui3k-gap` → 4 px ; `--ui3k-alpha` → `--hud-bg-alpha` ; `--ui3k-o` → 0 ; unités `cq*` et `@container ui3k (max-height: 520px)` → `@media (max-height: 520px)`.
- **Jetons** : aucune couleur nouvelle. Jetons de réglage conseillés dans `tokens.css` : `--hud-text-scale: 1.125`, `--hud-gap: 4px` (existe), `--hud-pause-size`.
- **Textes à ajouter à `fr.json`** (renommer `ui3k.` en `game.` ; valeurs exactes) : `hud.lifeShort` « Vie », `hud.waveShort` « Vague », `hud.remainingShort` « Restants », `hud.killsShort` « Tués », `hud.rec` « Rec », `hud.waveOf` « {n} / {max} », `hud.reinforced` « Renforcée », `hud.trial` « Mode essai », `end.menu` « Revenir au menu principal ». Les clés `game.*` existantes servent telles quelles (`game.hud.life`, `game.down.*`, `game.end.*`, `game.pause.*`, `game.save.status.*`, `game.wave.reached`…). `game.end.saveLink` devient inutile sur l'écran de fin.

## 5. Données du jeu → éléments
`player.health` / `maxHealth` → « 64/100 » ; `down.chutes` → chutes ; étage du joueur → « RDC »/« Étage » ; `waves.wave` + `wavesPerWorld` → « VAGUE 07 / 40 » ; `waves.reinforced` → « RENFORCÉE » ; `bank.balance()` → argent (`formatMoneyCompact`, `aria-label` avec `formatMoney`) ; `waves.remaining` → « RESTANTS 05 » (pendant l'attente : décider quoi afficher, aujourd'hui « Début dans N s ») ; `kills` → « TUÉS 57 » ; **temps de jeu** (`sim.time`, jamais l'horloge réelle, figé en pause) → chrono REC ; `save.readOnly` → « MODE ESSAI ». « +N » de gain d'argent (lot 4) : à replacer (sous l'argent, dans la colonne centrale, sans décaler les blocs ; non maquetté).

## 6. Points ouverts à trancher avec le propriétaire
1. **Marges** : la maquette applique « 16 px **plus** la zone de sécurité » (règle du lot 3k) ; le lot 4 avait choisi `max(16 px, zone − 28 px)` à la demande du propriétaire (« plus près des bords »). Lui demander laquelle garder.
2. **« Revenir au menu principal »** : sans action ; le menu (E1) viendra plus tard. Où mettre l'accès à `sauvegarde.html` maintenant que le lien quitte l'écran de fin ?
3. **Compte à rebours de début de vague** (aujourd'hui dans `#hud-next`) : non maquetté en B ; proposer « RESTANTS » remplacé par « DÉBUT 3 s » dans la même boîte (taille fixe).
4. Place de « MODE ESSAI » (gauche) : choisie par l'agent, à confirmer.
5. **Lighthouse** `jeu.html` : marge nulle sur `main` (45) ; B ajoute une animation (point REC, `opacity`) et environ 20 éléments de DOM : mesurer avant de livrer.

## 7. Tests
- **À adapter** (sélecteurs, tailles, textes) : `jeu-interface.spec.js` (HUD ≤ 300 × 96, ordre des blocs, police de la vague, marges `.hud-left`), `argent.spec.js` (largeurs fixes `#hud` 12,5 rem, `#hud-money` 5,5 rem, `#hud-wave` 9 rem, E2-7 et `#end-save-link`), `etage.spec.js`, `etage-salle.spec.js`, `jeu-zones.spec.js` (HUD 96 × 300, « Étage »), `jeu-vagues.spec.js`, `data-vagues.test.js` (`#hud-wave`, « Vague N »), `jeu-chutes.spec.js` (`#down`, position du texte), `jeu-pause.spec.js`, `data-hud.test.js` (section CSS du HUD, tailles de police, fond sur `.hud`), `jeu-combat.spec.js`, `jeu-rendu.spec.js` (sticks). Liste complète par écran : `node scripts/interface/projection.mjs '<choix>'` (§ 9).
- **À reprendre sur `jeu.html`** : les contrôles de `tests/e2e/interface-retenue.spec.js` et `interface-atelier.spec.js` (aucun chevauchement, rien dans la zone sûre ni dans la zone des pouces hors écrans modaux, texte ≥ 14 px, cibles ≥ 44 px, contraste ≥ 4,5:1 sur le pire fond, **0 px de déplacement** quand vie, argent, vague, chutes, restants, tués, chrono, étage, « renforcée » changent, REC ≤ 2 clignotements/s et fixe en mouvement réduit). Calculs réutilisables : `js/core/ui-measure.js` et `js/atelier-interface/measure-dom.js`.
- Les tests e2e de l'atelier ne tournent qu'avec `E2E_FULL=1` (liste rapide de `playwright.config.js` non modifiée au lot 3k).

## 8. Fusion de la branche (rappel de `Docs/ref/fusion-3k.md`)
Fusionner `lot-3k` dans la branche d'intégration du lot 4b (jamais directement dans `main`). Fichiers partagés modifiés par le lot 3k (conflits attendus, garder les deux versions) : `apercu.txt` (**reprendre la première ligne de `main`**), `scripts/build.mjs` (ligne `ENTRIES.push('atelier-interface.html', 'interface-retenue.html')`), `tests/unit/lot1-regles.test.js` (deux lignes `push`), `data/changelog.json` (entrée `lot-3k`), `tests/unit/data-changelog.test.js` et `tests/e2e/dev.spec.js` (dernier lot). `lot-3g` et `lot-3h` créent tous deux `tests/unit/atelier-hygiene.test.js` : à renommer. Après l'intégration, retirer les garde-fous de branche : groupe « le jeu n'est pas modifié » de `tests/unit/interface-atelier-hygiene.test.js` et test `apercu.txt` de `tests/unit/interface-atelier-protos.test.js`.

## 9. Choix au format « Mes choix » (pour `projection.mjs`)
```
ecran=hud;direction=B;argent=sous-vague;texte=M;densite=compacte;fond=leger;contour=aucun
ecran=pause;direction=B;argent=sous-vague;texte=M;densite=compacte;fond=leger;contour=aucun
ecran=fin-mort;direction=B;argent=sous-vague;texte=M;densite=compacte;fond=leger;contour=aucun
ecran=fin-monde;direction=B;argent=sous-vague;texte=M;densite=compacte;fond=leger;contour=aucun
ecran=a-terre;direction=B;argent=sous-vague;texte=M;densite=compacte;fond=leger;contour=aucun
ecran=sticks;direction=A;argent=haut-droite;texte=M;densite=compacte;fond=transparent;contour=fin
```
Les retouches des § 2 et 3 sont déjà dans `css/proto-b.css` et `js/atelier-interface/render.js` : `projection.mjs` en tient compte. Choix par écran en données : `data/game/ui-atelier.json`, clé `retenue`.

## 10. Liste de contrôle de fin du lot 4b
- [ ] Les six écrans du jeu correspondent à `interface-retenue.html` (comparer côte à côte aux 7 tailles, états combat, pire cas, à terre).
- [ ] Mesures sur `jeu.html` : 0 hors cible, 0 px de déplacement, CLS ≤ 0,1, Lighthouse ≥ 45 / 95 / 95.
- [ ] Textes dans `fr.json`, aucune couleur en dur, E2-8 intacte, E2-9 et E2-11 absents.
- [ ] Points ouverts du § 6 tranchés avec le propriétaire et notés dans le bilan du lot 4b.
- [ ] Esthétique, confort au pouce et rendu sur iPhone : à faire valider par le propriétaire (non jugés par l'agent).

<!-- fin de la fiche: passation-interface-4b -->

<a id="integration-interface"></a>
<!-- fiche: integration-interface | ancien: Docs/ref/integration-interface.md | octets: 10240 | sha256: ed852a97b011337fca61b42b8bea6645b840d049f68e8f794a425f04a2d47138 -->
# Plan d'intégration de l'interface (pour le lot 4b)

Ce plan part des propositions de `atelier-interface.html` (lot 3k). Rien n'est intégré au lot 3k. Le propriétaire choisit, par écran, une direction et ses macros (« Mes choix »). `node scripts/interface/projection.mjs '<Mes choix>'` imprime pour ce choix le nombre d'éléments, de règles CSS et de tests concernés. Mesures de référence : `Docs/ref/archives/audits-v0.4-v0.7.md#interface-actuelle` (actuel) et `Docs/lots/versions/v0.5.md#lot-3k` (directions).

## Correspondance des blocs `E2-n` (identifiants conservés, E2-9 et E2-11 jamais réutilisés)
| Bloc | Aujourd'hui (`jeu.html`) | Proposition (A, B, C) | Changement de DOM |
|---|---|---|---|
| E2-2 HUD | `#hud` (vie, chutes, restants ou compte à rebours, tués, étage), `#hud-money` (+ `#hud-gain`), `#hud-wave` (hors bloc) | trois colonnes fixes : gauche (vie, chutes, étage ; B : chrono, vie, chutes, étage), centre (vague « N / 40 » + « Renforcée », restants), droite (argent selon la macro, « Mode essai » ; B : tués) | `.hud-left` devient trois conteneurs `.hud-tl`, `.hud-tc`, `.hud-tr` ; **ids conservés** (`#hud-bar`, `#hud-fill`, `#hud-life`, `#hud-chutes`, `#hud-remaining`, `#hud-next`, `#hud-kills`, `#hud-floor`, `#hud-money`, `#hud-money-text`, `#hud-gain`, `#hud-wave`) ; `data-block="E2-2"` sur le conteneur commun ; ajouts : `#hud-trial` (mode essai), B : `#hud-chrono`, `#hud-rec` ; A : pastilles de chutes (5 `span`) ; B : vie en texte seulement (« VIE 100/100 », `#hud-fill` retiré) |
| E2-5 Pause | `#btn-pause` 44 px | A, B : 44 px ; C : 52 px | aucun |
| E2-6 pause | `#pause-panel` | mêmes boutons et ids ; écran bas : trois colonnes, volume en dernière ligne | ordre : `#btn-restart` avant `#volume-row` |
| E2-7 fin | `#end-panel` | mêmes lignes et ids ; icône (crâne ou coche) dans le titre, étoile pour le record | ajout de deux `svg` décoratifs |
| E2-10 à terre | `#down` (texte à 84 % de la hauteur, dans la zone des pouces) | texte sur une ligne, bas à 4 px au-dessus de la moitié de l'écran, barre de compte à rebours | ajout `#down-bar` ; CSS `.down-body` déplacé |
| E2-3, E2-4 sticks | `#stick-left`, `#stick-right` | mêmes ; C : base 128 px, pastille 60 px | aucun |
| E2-8 annonce | `#wave-announce` | **inchangée** (cohérence vérifiée : Rubik Wet Paint, `--game-splash-*`, marges de sécurité) | aucun |

## Fichiers à modifier
- `jeu.html` : conteneurs du HUD ci-dessus, ajouts listés ; aucun nouveau bloc E2.
- `css/game.css` : remplacer la section « HUD (E2-2, lot 3a) » par la base commune (`css/atelier-interface.css`, section « Base commune », classes `p-*` renommées `hud-*`) et la feuille de la direction retenue (`css/proto-a|b|c.css`, sélecteurs `.ui3k-dir-x` retirés) ; marges : `--edge-*` passe de `max(16 px, zone − 28 px)` à `16 px + zone` (règle du lot ; à confirmer par le propriétaire, qui avait demandé des bords plus proches au lot 4) ; unités de conteneur (`cq*`) remplacées par `vw`/`vh`, `@container ui3k` par `@media`.
- `js/game/hud.js` : écrire les nouveaux textes (« N / 40 », restants avec zéro devant en B, tués sur 4 chiffres en B, chrono en B, pastilles en A) ; seulement quand la valeur change (comme aujourd'hui).
- `js/game/ui.js` : icônes de l'écran de fin, ordre volume / recommencer ; `js/game/game.js` : `updateDownView` (barre), chrono de jeu pour B (temps de jeu, jamais l'horloge réelle).

## Champs de `getState()` et éléments
`player.health`, `player.maxHp` → vie (barre et « x/y ») ; `down.chutes` (via `setChutes`) → chutes ; `save.balance` / `bank.balance()` → argent (`formatMoneyCompact`) ; `waves.wave` + `wavesPerWorld` → vague ; `waves.reinforced` → « Renforcée » ; étage du joueur → étage ; `waves.remaining` → restants ; `kills` → tués (B) ; `time` → chrono (B) ; `save.status`, `save.readOnly` → pause et « Mode essai » ; `getState().hud` (hauteur, largeur) à étendre aux trois colonnes.

## Clés de `fr.json` à ajouter (depuis `data/i18n/atelier-interface.json`, préfixe `ui3k.` à renommer en `game.`)
HUD : `ui3k.hud.waveOf` (« {n} / {max} »), `ui3k.hud.reinforced`, `ui3k.hud.trial` ; B : `ui3k.hud.lifeShort`, `waveShort`, `remainingShort`, `killsShort`, `rec` ; C : `ui3k.hud.waveWord` ; sticks : `ui3k.sticks.move`, `ui3k.sticks.aim` ; priorité 2 : `ui3k.p2.low`. Écrans hors partie : `ui3k.menu.*`, `ui3k.shop.*`, `ui3k.settings.*`, `ui3k.board.*`, `ui3k.common.*` (aux lots 5, 7, 7b, 7c). Les clés `game.*` existantes sont réutilisées telles quelles.

## Variables à ajouter à `tokens.css`
Aucune couleur nouvelle : les propositions n'utilisent que des jetons existants (`--hud-bg`, `--hud-radius`, `--color-*`, `--font-*`, `--game-down-*`, `--game-splash-*`, `--game-laser`). Réglages des macros à poser en jetons du HUD : `--hud-text-scale` (1, 1,125, 1,375), `--hud-bg-alpha` (existe : 0,78 ; transparent 0, plein 1), `--hud-outline` (0, 1, 2 px), `--hud-density-gap` (4 ou 10 px), `--hud-pause-size` et `--hud-target` (44 ou 52 px). Variables propres à l'atelier, **non** à intégrer : `--ui3k-safe-*`, `--ui3k-sys`, `--ui3k-p`, `--ui3k-edge-*` (remplacées par `--safe-*`, `--edge-*`).

## Tests existants à adapter (sélecteurs et tailles qui changent)
- `jeu-interface.spec.js` : `#hud` ≤ 300 × 96 px et ordre `E2-2, E2-8, E2-10, E2-5, E2-3, E2-4` (le HUD passe à trois colonnes ; la vague 16 px devient 17,3 px en A, M) ; marges `--edge-*` ; `.hud-left` cité par l'expression régulière des marges.
- `argent.spec.js` : largeurs fixes `#hud` 12,5 rem, `#hud-money` 5,5 rem, `#hud-wave` 9 rem (deviennent les largeurs en em de la direction) ; pire cas ≤ 300 × 96 ; position de l'argent selon la macro.
- `etage.spec.js`, `etage-salle.spec.js`, `jeu-zones.spec.js` : HUD 96 × 300, puce « Étage » ; `data-hud.test.js` : section CSS « HUD (E2-2, lot 3a) », tailles de police autorisées, fond sur `.hud` seulement (A est transparent par défaut : test à réécrire avec le contour) ; `data-vagues.test.js`, `jeu-vagues.spec.js` : `#hud-wave` ; `jeu-chutes.spec.js` : `#down` (position), chutes ; `jeu-pause.spec.js` et les autres fichiers listés par `projection.mjs` (sélecteurs `#btn-pause`, `#pause-panel`, `#end-panel` conservés : adaptation légère).
- Nouveaux tests : reprendre `tests/e2e/interface-atelier*.spec.js` sur `jeu.html` (aucun chevauchement, zone sûre, pouces, 14 px, 44 px, contraste 4,5:1, 0 px de déplacement) et `interface-atelier-mesure.test.js` pour les calculs.

## Effets attendus
- **CLS** : blocs de taille fixe, aucune police nouvelle ; atelier mesuré à 0 au chargement (1 440 px), ≤ 0,1 aux trois largeurs testées. Jeu actuel : 0,0008.
- **Poids du CSS** : `game.css` 26 422 octets (7 307 compressés) ; base commune des propositions 17 646 octets dont environ la moitié pour les écrans hors partie et la priorité 2 ; directions : A 2 978, B 4 929, C 3 323 octets. Le HUD intégré resterait sous +6 Ko non compressés.
- **Lighthouse** (`jeu.html` à 45, marge nulle) : aucun triangle ni appel de dessin ajouté (interface HTML) ; éléments du DOM du HUD (HUD + Pause) : actuel ≈ 30, A 35, B 51, C 34 ; B ajoute la seule animation (point REC, `opacity`, 1 par seconde). À mesurer au lot 4b avant de choisir B.

## Ce que les écrans hors partie demandent aux futurs lots
- **E1 menu (lot 7)** : page à part de `index.html`, choix du monde (déverrouillage : `records.worldsCompleted` de la sauvegarde), solde (`money`).
- **E3 boutique (lot 5)** : prix réels (`economy.json`), achat = nouveau type de commit de sauvegarde (débit), niveaux de `stats` ; états du bouton : disponible, argent insuffisant, niveau maximal (`player-stats.json`, chutes : 5).
- **E5 réglages (lot 7)** : langue, son, volume, effet VHS en sauvegarde (nouveau champ = nouvelle version de schéma) ; niveau de sang du lot 3j (`?sang=0|reduit|1`) ; E5-4 remplace `sauvegarde.html`.
- **Classement (lots 7b, 7c)** : compte Google réel (7b), service de classement et règles du pseudo (3 à 20 caractères, `validatePseudo`) (7c) ; aucune connexion au lot 3k.

## Choix du propriétaire (après le lot 3k) et retouches faites dans l'atelier
Choix : HUD, pause, fin (mort et monde terminé), à terre : **B** ; sticks : **A** ; menu : plus tard (boutique, réglages, classement : non choisis). Macros non précisées : celles par défaut. Retouches de B déjà faites dans l'atelier : vie sans barre (« VIE » et « 100/100 ») ; « VAGUE » et « RESTANTS » en entier ; étage de largeur fixe (« RDC » comme « Étage », vérifié par la stabilité) ; argent et tués de même largeur (7 em), tués sur 4 chiffres (jusqu'à 9 999) ; ces deux lignes tiennent ensemble dans la hauteur du bouton Pause (Pause = max(44 px, 2 lignes de 1,3 em + l'espace)) ; « Mode essai » passe au centre sous les restants ; à terre sans cadre blanc. Mesures après retouche : 0 hors cible aux 7 tailles dans les 8 cas de jeu (macros par défaut), stabilité 0 px ; hors cible rapporté : texte L + aérée à 812×375, texte « À terre » contre l'étage.
Deuxième retouche (page `interface-retenue.html`) : « Restants » passe en haut à droite au-dessus des tués (même largeur, les deux lignes dans la hauteur de Pause), l'argent passe sous la vague (macro de B par défaut : `sous-vague`) ; REC, VIE et la ligne chutes + étage s'arrêtent au même bord droit (celui de REC, 8,8 em). Mesures : 0 hors cible aux 7 tailles (combat, pire cas, à terre), stabilité 0 px.
Troisième retouche : tués sans zéros devant (« 57 », place réservée pour 4 chiffres) ; écrans de fin : « Voir ma sauvegarde » remplacé par « Revenir au menu principal » (bouton sans action pour l'instant ; clé `ui3k.end.menu`) ; à terre : texte dans la colonne centrale, juste sous l'argent (le voile reste en plein écran) ; « Mode essai » passe à gauche sous chutes + étage (sinon, à terre, il descendait dans la zone des pouces à 812 et 844 px). Mesures : 0 hors cible aux 7 tailles (combat, pire cas, à terre), stabilité 0 px.

Passation complète pour le lot 4b (état final, valeurs, fichiers, textes, tests, fusion) : `Docs/ref/passation-interface-4b.md`.

<!-- fin de la fiche: integration-interface -->

<a id="sons-actuels"></a>
<!-- fiche: sons-actuels | ancien: Docs/ref/sons-actuels.md | octets: 9091 | sha256: 0dd24d4505d7d67ef360cc3439ef8cce95b8403f4d3b70254cade0cdbf477c0e -->
# Sons actuels : inventaire mesuré (lot 3h)

*Retiré du jeu au lot 5e : les recettes remplacées par l'atelier (pack d'avant, `data/game/sounds-legacy.json`, `?sons=ancien`) n'existent plus ; document gardé comme état des lieux historique.*

Mesures faites en Node par `node scripts/sons/inventaire.mjs` (rendu de `data/game/sounds.json` avec `js/core/synth.js`, lecture seule) et `js/core/audio-analysis.js`. **Aucun son n'a été écouté par l'agent** : ce document donne des chiffres, pas un jugement d'oreille. Valeurs moyennes sur les variantes de chaque son.

**Format des tampons du jeu** : Float32 (4 octets par échantillon), mono, fréquence propre à chaque recette (44 100 Hz : tir, douille, impacts, pas du joueur, interface ; 22 050 Hz : voix, pas des zombies, planches, joueur, ambiance, annonces). **Référence** (sur `main`, cette machine) : 28 recettes, **65 tampons**, **6 894 612 octets (6,58 Mo, limite 8 Mo)**, rendu de tous les sons en Node **1 333 à 1 468 ms** (dont essentiels 786 à 839 ms ; quatre mesures sur machine au repos ; 1 881 à 1 987 ms quand la suite Playwright tournait en même temps ; le lot 3 mesurait 1 329 ms et 811 ms).

**Définitions** : niveau relatif au tir = niveau court (RMS de la fenêtre de 100 ms la plus forte) + gain de la catégorie du jeu (`audio.json`) − niveau court du tir (−4,55 dBFS) : l'écart tel que le joueur l'entend, avant distance et étouffement. Centroïde pondéré par l'amplitude (cases à plus de 60 dB sous la plus forte ignorées). Pic = maximum du spectre moyen. f0 par une méthode de type YIN (40 à 400 Hz). HNR par l'autocorrélation normalisée. Voix : le jeu lit le même tampon pour les quatre types à la hauteur `zombieRate` (grand 0,82, marcheur 1, voûté 1,12, petit 1,35) : fréquences × hauteur et durée ÷ hauteur dans le tableau.

## Emplacements à refaire

| Emplacement | Son actuel (variantes, Hz) | Durée s | Ko | Niveau rel. tir dB (cible) | Centroïde Hz (cible) | Pic Hz | f0 Hz (cible) | > 4 kHz % | HNR dB |
|---|---|---|---|---|---|---|---|---|---|
| `pas-joueur-dur` | `pas` (4, 44100) | 0,22 | 152 | -25,5 (-18) | 7446 (350-1100) | 129 | – | 4,2 | – |
| `pas-joueur-exterieur` | `pas` (4, 44100) | 0,22 | 152 | -25,5 (-20) | 7446 (250-800) | 129 | – | 4,2 | – |
| `pas-joueur-escalier` | `pas` (4, 44100) | 0,22 | 152 | -25,5 (-18) | 7446 (350-1100) | 129 | – | 4,2 | – |
| `pas-zombie-lent` | `pas-zombie` (2, 22050) | 0,40 | 69 | -17,3 (-16) | 766 (200-700) | 65 | – | 0,0 | – |
| `pas-zombie-marche` | `pas-zombie` (2, 22050) | 0,40 | 69 | -17,3 (-16) | 766 (200-700) | 65 | – | 0,0 | – |
| `pas-zombie-course` | `pas-zombie` (2, 22050) | 0,40 | 69 | -17,3 (-16) | 766 (200-700) | 65 | – | 0,0 | – |
| `zombie-rampe` | aucun | – | – | – (-18) | – (250-900) | – | – | – | – |
| `voix-marcheur-errance` | `zombie-gemissement` (3, 22050) | 1,60 | 413 | -11,0 (-10) | 917 (300-1100) | 470 | 119 (75-110) | 0,0 | 9,6 |
| `voix-marcheur-attaque` | `zombie-attaque` (3, 22050) | 0,70 | 181 | -12,2 (-8) | 1245 (300-1100) | 580 | 143 (75-160) | 0,1 | 1,8 |
| `voix-marcheur-touche` | `zombie-blessure` (3, 22050) | 0,45 | 116 | -12,2 (-10) | 954 (300-1100) | 607 | 146 (80-175) | 0,0 | 5,7 |
| `voix-marcheur-mort` | `zombie-mort` (2, 22050) | 1,50 | 258 | -13,8 (-10) | 1135 (300-1100) | 511 | 109 (55-120) | 0,1 | 2,0 |
| `voix-petit-errance` | `zombie-gemissement` × 1,35 (3, 22050) | 1,19 | 413 | -11,0 (-10) | 1238 (500-1600) | 634 | 161 (110-180) | 0,0 | 9,6 |
| `voix-petit-attaque` | `zombie-attaque` × 1,35 (3, 22050) | 0,52 | 181 | -12,2 (-8) | 1681 (500-1600) | 782 | 193 (110-260) | 0,1 | 1,8 |
| `voix-petit-touche` | `zombie-blessure` × 1,35 (3, 22050) | 0,33 | 116 | -12,2 (-10) | 1288 (500-1600) | 819 | 196 (115-290) | 0,0 | 5,7 |
| `voix-petit-mort` | `zombie-mort` × 1,35 (2, 22050) | 1,11 | 258 | -13,8 (-10) | 1532 (500-1600) | 690 | 147 (85-200) | 0,1 | 2,0 |
| `voix-voute-errance` | `zombie-gemissement` × 1,12 (3, 22050) | 1,43 | 413 | -11,0 (-10) | 1027 (400-1300) | 526 | 133 (85-125) | 0,0 | 9,6 |
| `voix-voute-attaque` | `zombie-attaque` × 1,12 (3, 22050) | 0,62 | 181 | -12,2 (-8) | 1394 (400-1300) | 649 | 160 (85-180) | 0,1 | 1,8 |
| `voix-voute-touche` | `zombie-blessure` × 1,12 (3, 22050) | 0,40 | 116 | -12,2 (-10) | 1068 (400-1300) | 679 | 163 (90-200) | 0,0 | 5,7 |
| `voix-voute-mort` | `zombie-mort` × 1,12 (2, 22050) | 1,34 | 258 | -13,8 (-10) | 1271 (400-1300) | 572 | 122 (65-140) | 0,1 | 2,0 |
| `voix-grand-errance` | `zombie-gemissement` × 0,82 (3, 22050) | 1,95 | 413 | -11,0 (-8) | 752 (250-900) | 385 | 98 (55-80) | 0,0 | 9,6 |
| `voix-grand-attaque` | `zombie-attaque` × 0,82 (3, 22050) | 0,85 | 181 | -12,2 (-6) | 1021 (250-900) | 475 | 117 (55-115) | 0,1 | 1,8 |
| `voix-grand-touche` | `zombie-blessure` × 0,82 (3, 22050) | 0,55 | 116 | -12,2 (-8) | 782 (250-900) | 497 | 119 (60-130) | 0,0 | 5,7 |
| `voix-grand-mort` | `zombie-mort` × 0,82 (2, 22050) | 1,83 | 258 | -13,8 (-8) | 931 (250-900) | 419 | 89 (40-90) | 0,1 | 2,0 |
| `planche-arrachage` | `planche-arrachee` (3, 22050) | 0,50 | 129 | -9,8 (-12) | 2656 (600-2500) | 94 | – | 3,0 | – |
| `reparation` | `planche-posee` (3, 22050) | 0,45 | 116 | -14,0 (-12) | 1292 (700-3000) | 355 | – | 0,2 | – |
| `reparation-coup` | aucun | – | – | – (-12) | – (700-3000) | – | – | – | – |
| `planche-craquement` | aucun | – | – | – (-14) | – (400-2000) | – | – | – | – |
| `planche-chute` | aucun | – | – | – (-12) | – (300-1800) | – | – | – | – |
| `escalade` | aucun | – | – | – (-14) | – (250-1500) | – | – | – | – |
| `joueur-souffle-terre` | `joueur-chute` (2, 22050) | 1,30 | 224 | -2,8 (-10) | 438 (300-1500) | 79 | 66 (90-170) | 0,0 | 10,5 |
| `joueur-relevage` | `joueur-releve` (2, 22050) | 0,80 | 138 | -9,6 (-12) | 1923 (250-1500) | 110 | 0 | 1,3 | -5,7 |

## Ce qui sonne faux, d'après les mesures

- **Pas du joueur (`pas`)** : un seul son pour tous les sols, à 44 100 Hz ; centroïde **7 446 Hz** (cible 350 à 1 100), rolloff à 85 % **16 758 Hz**, attaque **1,7 ms** (cible 5 à 25 ms) et centroïde des 30 premières ms **5 372 Hz** : un claquement très large bande (bruit blanc passe-haut à 1,5 kHz, bruit rose à 4,2 kHz, partiel à 3,1 kHz) posé sur un sinus 210 → 110 Hz qui s'éteint en 18 ms ; 88 % de l'énergie est sous 200 Hz mais rien entre les deux (aucun mode du sol, aucun frottement). Niveau entendu −25,5 dB sous le tir (cible −18).
- **Pas des zombies (`pas-zombie`)** : un seul son pour les trois allures, 0,40 s (cible 0,12 à 0,26 s pour la marche), pic à **65 Hz**, 95,6 % de l'énergie sous 200 Hz ; la rampe est muette (`silentGaits`).
- **Voix** : source en dents de scie et **trois formants** (`synth.js`), **aucun sous-harmonique** (énergie à f0/2 : 0 à 2,6 % de celle de f0), f0 de base **109 à 146 Hz** : le grand, lu à 0,82, reste à **98 Hz** en errance (cible 55 à 80) et le marcheur à **119 Hz** (cible 75 à 110) ; HNR **1,8 dB** (attaque) à **9,6 dB** (errance) : l'attaque est surtout du bruit, l'errance est propre. Les quatre types ne diffèrent que par la vitesse de lecture (même timbre transposé, durées changées).
- **Planche arrachée (`planche-arrachee`)** : pic spectral à **94 Hz** (sinus 200 → 90 Hz) et 69,5 % de l'énergie sous 200 Hz ; attaque **0,3 ms** ; les « bois » sont des bruits filtrés et une scie 800 → 1 600 Hz, **aucun résonateur de bois** (cible : modes entre 150 et 900 Hz).
- **Réparation (`planche-posee`)** : trois coups de **sinus 420 → 260 Hz** (pic 355 Hz) + bruit passe-bas à 1,8 kHz, toujours **0,45 s** quelle que soit la durée réelle de réparation (1,8 s au niveau 0) ; **aucune pointe métallique** (énergie au-dessus de 4 kHz : 0,2 %, cible : pointe de 2 à 5 kHz de moins de 40 ms).
- **Chute du joueur (`joueur-chute`)** : un coup sourd (sinus 90 → 45 Hz, 99 % sous 200 Hz) et un souffle rose, **pas de voix** (la « f0 » de 66 Hz est celle du sinus) ; niveau −2,8 dB sous le tir. **Relevage (`joueur-releve`)** : bruit rose montant et pas lourd, sans voix (HNR −5,7 dB).
- **Sans son aujourd'hui** : frottement du rampant, craquement d'une planche qui cède, chute d'une planche arrachée, coup de marteau seul, escalade d'une fenêtre.

## Références (inchangées, jouables dans l'atelier)

| Son | Durée s | Crête dBFS | RMS dBFS | Niveau rel. tir dB | Centroïde Hz | Pic Hz |
|---|---|---|---|---|---|---|
| `tir` (3 variantes, 44 100 Hz) | 0,75 | −0,3 | −10,9 | 0,0 (niveau court −4,55 dBFS) | 4 480 | 40 |
| `vague-annonce` (mélodie de début de manche, 3) | 3,80 | −1,5 | −18,4 | −7,9 | 1 498 | 53 |
| `vague-renforcee` (2) | 4,20 | −1,9 | −14,6 | −9,0 | 973 | 49 |
| `vague-fin` (2) | 1,40 | −5,5 | −20,4 | −13,4 | 534 | 279 |
| `douille` (2) | 0,55 | −4,7 | −24,0 | −12,7 | 6 259 | 4 154 |
| `impact-bois` / `-metal` / `-pierre` / `-voiture` / `-zombie` | 0,40 à 0,70 | −3,2 à −1,2 | −25,0 à −18,6 | −15,9 à −10,0 | 672 à 8 232 | 91 à 2 066 |

<!-- fin de la fiche: sons-actuels -->

<a id="debut-v09"></a>
<!-- fiche: debut-v09 | ancien: Docs/ref/debut-v09.md | octets: 7840 | sha256: 8b0241360e6601df7ac1ed130157128eb99eeab56e6befab84ed8305823ee314 -->
# Début de la V0.9 (lot 9a) : relevé et plan
Base `origin/dev` `119457f` (seed 0.36, bilan 8m, `main` `e6550bf` ancêtre de `dev`). Branche `lot-9a`. Relevé fait avant toute modification.

## 1. Mentions de la V0.8 comme version en cours
| Fichier | Mention | Classement | Action (partie B) |
|---|---|---|---|
| `scripts/docs/auditer.mjs` (276-278) | `EN_COURS = 'v0.8'` (bilans de la version en cours gardés séparés) | version cible | `v0.9` ; les bilans V0.8 restent séparés jusqu'au nettoyage de fin de V0.9 (seed) : catégorie « V0.8 » gardée à part |
| `menu-etat.test.js` (161), `personnage.spec.js` (817) | `versionMenu(journal réel) = V0.8`, « V0.8 · source » | version cible (dernier lot du journal) | V0.9 dès que `lot-9a` (v0.9) est dans le journal |
| `data-changelog.test.js`, `publication.test.js`, `publication.spec.js` (173-174 : « aucune évolution ») | évolutions de l'accueil vides (V0.8 publiée) | version cible | scénario « début de la V0.9 (lot 9a) » : aucune évolution v0.8, `lot-9a` visible en tête |
| `versions-schema`, `versions-archiver`, `publication.test` (V0.8 actuelle, « Jouer - V0.8 »), `publication-controle` | état publié réel (V0.8 = Recette) | historique (vrai jusqu'à la publication de la V0.9) | aucune |
| `progression.test`, `onglets-v2-simulateur.js`, `sauvegarde.spec`, `argent.spec`, `profil-garde.test` | « la V0.8 » = format v2 né en V0.8, compatibilité V0.7 ↔ V0.8 | historique | aucune (garantie 6 ajoutée à côté) |
| `scripts/publication/*.mjs` | aucune mention de version en dur (contrôle 1 généralisé au lot 8m) | — | aucune |
| `CLAUDE.md` « Tags facultatifs » | contredit le seed (plus d'étiquette) | règle | « pas de nouvelle étiquette » |

## 2. Ce que « Quitter » crédite aujourd'hui (reproduit avec la vraie banque, `js/game/bank.js`, dépôt en mémoire)
- `game.quit()` → `bank.runEnd({ reason: 'quit' })` ; `runEnd` ajoute la **première partie du jour** si au moins une manche est terminée et que le jour local n'est pas déjà crédité : **+100** de la monnaie des caisses (champ `medailles`, appelée « médailles » en V0.8).
- Mesuré : 1 manche puis Quitter : (bleu 20, medailles 0) → (20, **100**) ; 3 manches : (60, 0) → (60, **100**) ; 0 manche : rien ; « Recommencer » (`reason: 'restart'`) : **+100** aussi ; mort : +100 (voulu).
- Rien d'autre : la prime du monde n'existe qu'à la fin du monde ; manches, portes, milliers et paliers sont déjà écrits au gain (flush immédiat).
- Correctif : la partie du jour seulement pour `death` et `world` ; « Quitter » et « Recommencer » (abandon, même règle : choix du lot) n'écrivent que ce qui attend (statistiques, record de manche).

## 3. Portes : taille d'une case
- Dallage du sol (`textures.json` → `sol-salle`) : `repeat` 600 unités, `cells` 10 → **une case = 60 unités**. `porte.distance` 60 → **120** (deux cases ; distance du centre du joueur au bord du bloc, comme avant).

## 4. Hélicoptère
- Aujourd'hui : pièces dans le maillage du décor de l'atlas (`ex.scenery`, 0 appel de plus), région `tole` (genre `metal` de `texgen.js` : bruit très étiré en x (2 × 128) et bandes de panneaux → **stries de veinage**), teintes `--game-wreck-hull` (olive brûlé) : sous la lumière chaude, l'œil lit des planches.
- Site vitrine (`Nowyyy/Z-Survival-Website`, lu en lecture seule, `scene/js/helico.js`) : tôle gris neutre multipliée par la teinte de chaque pièce refroidie vers l'acier, panneaux de tailles variées décalés, joints sombres à lèvre claire, rivets sur quelques joints, trappes, écaillures, coulures de suie, rayures ; rotor de queue sur un pivot au centre de ses sommets, axe = normale de sa plus grande face.
- Plan : générateur pur `toleHelicoptere` dans `js/core/epaves.js` (bruit périodique `valueNoise` / `fbm` de `texgen.js`, couleur de base `--game-metal` passée en argument, aucune image) ; maillage « tôle » à part (une `DataTexture` de 256 px, `MeshLambertMaterial` + mur percé, sans ombre portée, réception comme le décor) ; verrière gardée dans l'atlas ; **rotor de queue** (pièces `rotor-queue-1`, `-2`) dans un maillage à part sur un pivot, angle = temps de jeu × vitesse (`reglages-partie.json` → `helicoptere.rotorDegParSeconde`), cumulé par `world.frame(dt)` (dt = 0 en pause), **0 sous mouvement réduit**. Collisions et `decor.json` inchangés (`helicopterModel` intact). Budget attendu : +2 appels, triangles du décor −(pièces déplacées), maillages coupés hors champ.

## 5. Infini
- Donnée : `save.mondes` (mondes terminés en histoire : `bank.worldEnd` → opération `gain.monde`) ; pas `mondesFinis` (récompense des diamants, aucun crédit rétroactif). Carte jouable en Infini si son monde est jouable **et** dans `mondes`.

## 6. Point 7 : sol « en bois » de la capture
- Reproduit au rez-de-chaussée, joueur en (1650, 1885), contre le mur nord, sous l'hélicoptère, près de `lampe-r4` : rectangle orangé sous le joueur = **`sacs-1`** (et `sacs-2` à côté, tourné) : **sacs de sable**, décor léger du lot 3g (`decor-interieur.world.json`, `js/core/decor-interieur.js`, catalogue `sacs` : 18 de haut, région d'atlas `bois`, **non solides par conception** : aucun effet sur collisions, chemin, tirs). Le liseré brun = **plinthes** (`plinthe`, `bois-sombre`, 8 de haut). Ce n'est pas le mur percé : capture identique avec `?percee=0`. Absent en Faible (décor léger coupé).
- Réponse : pas une collision manquante (la règle « chaque meuble bloque son rectangle » du lot 8j vise les meubles ; le décor léger est non solide par catalogue). Rien n'est changé ; idées au bilan.
- **Lot 9a-I (décision du propriétaire : « texture toile de jute avec une hitbox »)** : sacs solides et en jute ; détail dans `Docs/ref/retours-9a.md`.

## 7. Interversion des monnaies : méthode retenue
- Champs de la sauvegarde **gardés** et nommés par leur **origine** : `bleu` = gagné aux manches et au monde (V0.9 : **médailles**), `medailles` = gagné aux portes, milliers, paliers, premier monde, jour (V0.9 : **diamants**). Chaque solde suit donc déjà la façon dont il a été gagné : l'interversion se fait **à l'écran** (libellés, icônes, couleurs), aucune donnée n'est déplacée.
- Conséquences : appliquée une fois par construction (rien à réappliquer : rechargement, onglets, import ZS2 d'avant ou de ce lot) ; pitié, paliers, mondes, jour intacts ; achats atomiques inchangés ; la V0.8 de la Recette lit les mêmes champs avec ses anciens noms, ne peut rien défaire ni perdre. **Pas de marque de format** : elle ne marquerait aucune transformation (choix expliqué dans `economie.md`).

## 8. Tests prévus
- Vitest : affichage des monnaies (sauvegarde d'avant le lot : soldes intervertis à l'écran, stables après rechargement, 2 à 4 onglets, import ZS2 d'avant et de ce lot) ; « Quitter » et « Recommencer » sans crédit, jour à la mort ou au monde ; distance de porte ; texture et rotor (pur) ; règle de l'Infini.
- Playwright : fin de manche, porte, fin, pause, en-tête, Boutique, Inventaire, Fusion ; Quitter après deux manches ; Recette V0.8 et `dev` sur la même origine ; message à deux cases ; captures de l'hélicoptère ; Infini verrouillé puis débloqué (bureau et mobile, axe, 44 px).
- Références relevées sur `origin/dev` : six empreintes de `trace-logique.mjs` (finales 2850de8d…, 750fb6c0…, 9f019408…, b18d5472…, b12ec825…, 937b5d1b…) ; R1 à U4 × 3 : 45 à 94 appels, 19 307 à 37 431 triangles ; fichiers au démarrage : menu 59 (37 JS), partie 174 (126 JS), aucun externe ; 756 tests e2e / 4 714 assertions ; Lighthouse mobile (5 passes, local) : `index.html` 90, 89, 90, 90, 90 → **90**, `jeu.html` 75, 77, 77, 75, 77 → **77**, 100 / 100, CLS ≤ 0,001.

<!-- fin de la fiche: debut-v09 -->

<a id="retour-menu-demontage"></a>
<!-- fiche: retour-menu-demontage | ancien: Docs/ref/retour-menu-demontage.md | octets: 2887 | sha256: 932b1b50279ff8128a0e117132760e12b7643ab2ac6c36002fe1d43c586344b0 -->
# Démonter le retour au menu sans rechargement (lot 9d)

Option à l'essai, demande du propriétaire. Fonctionnement : `Docs/ref/retour-menu.md`.

**Ce qu'elle fait** : « Quitter » et « Revenir au menu principal » ne rechargent pas `jeu.html`. La partie est détruite, puis un menu neuf est chargé (écran de chargement, sauvegarde relue, onglet Jouer). Le plein écran reste.

**Sans elle (comme avant le lot 9d)** : la page est rechargée. Le navigateur sort alors du plein écran ; le menu affiche « Touchez l'écran pour revenir en plein écran » et reprend le plein écran au premier geste (repère `#plein-ecran`, ou `#retour` hors plein écran).

## 1. Désactiver (une ligne, réversible)
1. Dans `js/core/menu-etat.js`, remplacer `export const RETOUR_SANS_RECHARGEMENT = true;` par `export const RETOUR_SANS_RECHARGEMENT = false;`.
2. Rien d'autre à changer. Les tests suivent la constante : ceux du retour sans rechargement sont sautés (`tests/e2e/retour-menu.spec.js`), les autres attendent le rechargement (`menu.spec`, `studio.spec`, `options-menu.spec`). Les données de la partie (soldes, record, Profil, Infini) restent vérifiées dans les deux cas.
3. Pour revenir en arrière : remettre `true`.

Essai sans toucher au code, sous `?test=1` : dans la console, `__zsCycle.rechargement()`, puis « Quitter » (vaut pour la page ouverte seulement).

## 2. Retirer le code (option abandonnée pour de bon)
À retirer :
- La constante `RETOUR_SANS_RECHARGEMENT` (`js/core/menu-etat.js`) et `sansRechargement` (`js/menu/chargement.js`).
- Dans `js/menu/demarrage.js` :
  - `menuQuitter` : garder seulement `return menuRetour();` ;
  - supprimer `chargerMenu`, `chargementMenu`, `rechargementForce` et l'entrée `rechargement` de `__zsCycle`.
- `revenir()` (`js/menu/sons/sons.js`) et `revenirSons` (`js/menu/chargement.js`).
- Les tests qui lisent la constante : les tests sautés de `retour-menu.spec.js` ; les branches `RETOUR_SANS_RECHARGEMENT` de `menu.spec`, `studio.spec`, `options-menu.spec`, en ne gardant que le chemin par rechargement.
- Le paragraphe « Lot 9d » de `Docs/ref/menu-principal.md`, la section « Retour au menu » de `Docs/ref/retour-menu.md` et ce fichier.

À garder, utile même avec le rechargement :
- La libération de la partie (`js/game/liberation.js`, `liberer()` des modules ; « Lot 9d-B »). Elle n'est simplement plus appelée.
- La destruction du menu à « JOUER » (`detruire()` de `js/menu/menu.js`, `detruireProgression`, `surDestruction`, `oublierProfil`) : elle rend la mémoire du menu pendant la partie.
- Le `PerformanceObserver` déconnecté (`js/menu/chargement.js`).
- Les comptes de modules (`tests/e2e/graphismes.spec.js`) et le démarrage allégé (`js/menu/adresse.js` ; « Lot 9d-D »).

**Ne pas annuler les commits « Lot 9d-C », « 9d-F » ou « 9d-G » en bloc** : ils contiennent aussi ces corrections.

<!-- fin de la fiche: retour-menu-demontage -->


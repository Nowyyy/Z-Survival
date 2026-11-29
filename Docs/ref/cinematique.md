# Cinématique du niveau 1 (lot 14a) — relevé, format, décisions et animatique
Branche `lot-14a`. Partie A : relevé (§1 à §7) ; décisions du propriétaire (§8) ; partie B : animatique (§9). Base `origin/dev` `1d2ffcf` (fusion de `lot-9k`, seed 0.42). Le seed ne parle pas encore de cinématique. Toutes les valeurs proposées ici sont **provisoires**.
**Dormante** : aucune entrée dans `jeu.html`, le menu, la sauvegarde ni le décor. On ne l'atteint que par la page technique `cinematique.html` (partie B). Le déclenchement en jeu et le menu Cinématiques appartiennent au lot 14d, qui n'est pas planifié.

## 1. Ce qui se réutilise (chemins exacts)

### Échelles
- **Personnages** : 35 unités par mètre (1,75 m ≈ 61 unités ; `Docs/ref/armes.md` l.6). Les épaules sont à ±11,5 (`characters-v2.json`, `joints`). La tête est une sphère de 4,9 de demi-hauteur.
- **Armes** : 35 × 0,8 = 28 unités par mètre. Le Colt est à ×1,2.
- **P-51** : **22 unités par mètre** (`modeleAvion`, `decor-epoque.js` l.507), choisi pour tenir sous le plafond `PLAFONDS.avion` 63.
- **Conséquence** : l'épave est **1,59 fois plus petite** que les personnages. La verrière fait 14 unités de large (demi-largeur 0,32 m × 22) et ses montants sont à 13,2 au-dessus du fond. Un buste de 23 de large n'y entre pas. Voir le point ouvert P1.

### Personnages (lot 9g, `Docs/ref/personnages-epoque.md`)
- **Recettes** : `data/game/persos-epoque.json`.
- **Construction** : `js/core/persos-variants.js` (`buildEpochVariant` l.199, `resoudreEpoque` l.342), puis `js/game/character-v2.js` (`createV2Kit` l.148, `create(kind, i, {choice, outfit})` l.282). Le chargement à l'exécution passe par `js/game/persos-runtime.js` (`attach`, l.92-121, qui ajoute la lampe coudée au joueur).
- **Pilote = Survivant** : `epoque-A`, emplacement `joueur` (l.3951 du fichier de recettes). Fantassin, casque M1 gris, veste M41, guêtres, tenue `standard`.
- **Niveaux de détail** :

  | Niveau | Base | Triangles | Préréglages | Paramètre |
  |---|---|---|---|---|
  | Riche (`complet`) | variante `riche` | 2 228 | Élevé | `?perso=choix` |
  | Simple | variante `A` | 940 | Faible et Moyen | `?perso=A` |

  Chaque personnage coûte 3 appels, 4 avec la lueur de la lampe.
- **Camarade (troisième soldat, non jouable)** : recettes `joueur` inutilisées, constructibles sans toucher aux données.
  - `epoque-C` (l.4135, manches retroussées, casque penché, trousse) : **proposé**, car l'avant-bras du bandage est découvert.
  - Autres possibilités : `epoque-B` (Marine en HBT), `para-A`, `para-C`.
  - L'atelier construit déjà ces variantes (`js/atelier-personnages/epoque.js:92`).
  - Limite : c'est un squelette de genre « joueur », donc `PLAYER_ANIMS` seulement.
- **Zombies soldats** (camp adverse) :
  - Recettes `epoque-A` et `epoque-B` par type (marcheur, petit, voûté, grand), six tenues chacune.
  - Couleurs feldgrau et steingrau dérivées de jetons, casque M35.
  - Mélange par `melangeEpoque` (l.305).
- **Règles** : aucun insigne ni symbole (le grade se lit au couvre-chef et à l'équipement), motifs géométriques seulement, jamais de démembrement (`personnages-epoque.md` l.20-22).

### Visages et mains
- **Visage** : une sphère de tête, sans yeux, nez ni bouche, sans région de texture propre (bruit de peau seulement).
- **Yeux** : le jeton `--perso-yeux` existe (`css/tokens.css:226`), mais aucune pièce ne s'en sert. Une proposition est désactivée dans `data/game/blood.json` (`priority2` « yeux », `enabled: false` : 2 pièces, 48 triangles, 1 appel).
- **Mains** : une sphère et une boîte de doigts en moufle, sans doigts séparés.
- **Textures** : atlas de 128 px pour le genre joueur (une seule tuile de blessure : aucune tache de sang sur le corps) et de 256 px pour les zombies (4 tuiles).

### Poses (`js/core/pose-v2.js`, données `data/game/poses-v2.json`)
| Genre | Animations | Repère |
|---|---|---|
| Joueur | `repos`, `marche`, `tir`, `touche`, `terre`, `relevage`, `reparation` | l.44 |
| Zombie | `attente`, `marcheLente`, `marche`, `rampe`, `course`, `arracher`, `escalade`, `enjamber`, `attaque`, `touche`, `mortAvant`, `mortArriere`, `effondrement`, `escalier` | l.43 |

- Une animation inconnue du genre retombe sur `repos` (joueur) ou `attente` (zombie) (l.809).
- Glissement des pieds ≤ 15 % (`tests/unit/persos-animations.test.js`).
- Le geste de rechargement est dans `js/core/armes/geste.js`.

### Colt M1911
- **Données** : `data/armes/armes.json:8` (`m1911`, taille 1,2, variante a « Service, phosphaté ») et `data/game/armes-partie.json:8`.
- **Modèle** : `js/core/armes/modeles.js:31-55` (240 triangles, 1 appel).
- **En main** : `setArme` (`character-v2.js:549`) l'attache à l'os `chest`, avec la pose `deux-mains` de `data/armes/poses.json` (l.65). La pose `une-main` existe, mais le jeu ne s'en sert pas.
- **Au sol** : le jeu n'a pas d'arme posée au sol, mais `coucher()` (`js/core/armes/armes.js:240`) via `creerKitArmes(...).mesh('m1911', 'a', 'caisse')` (`js/armes/rendu.js:78`) donne un Colt couché, posé à y = 0 (déjà utilisé dans les caisses d'armes).

### Sang
- Logique : `js/core/blood.js` (`deathFor`, `burst`, `decalsAdd`, `corpsesAdd`). Rendu : `js/game/blood-fx.js` (`hit`, `kill`, `playerHit`).
- Réglages : `data/game/blood.json` (budget 3 appels, 1 200 triangles, 2 cadavres).
- `?sang=0|reduit|1` ; à `0`, `blood-fx` n'est jamais importé.

### Bâtiment, salle de départ et fenêtre retenue
- **Données** : `data/game/maps/rez-de-chaussee/` (`world.json`, `zones.json`, `etage.world.json`, `decor.json` générés par `npm run carte`). `data/game/world.json` est l'ancienne salle du lot 1b.
- **Salle de départ** : zone `depart` (« Salle de départ (grande salle et poche) », ouverte au départ), x 1490-3130, y 1840/1940-2560. Le joueur part de (2815, 2215).
- **Fenêtre retenue : `F4`** (mur nord de la salle de départ, centre 2430, 1940, ouverture 72, allège 16, linteau 44).
  - C'est la fenêtre de la salle de départ la plus proche de l'épave : 789 du centre de l'épave, environ 651 de son emprise.
  - Les autres fenêtres de la salle de départ sont plus loin : F8 899, F6 1 115, F5 1 566.
  - F2 (aile, 305) est plus proche, mais elle est dans une zone fermée au départ.
  - F4 regarde vers l'épave. Elle n'a pas de tache de lune (seules F3, F5, F6 et F8 en ont). Les zombies y arrivent par F4-a (2430, 1490) et F4-b (2430, 1290).
- **Planches** :
  - Logique : `js/core/windows.js` (4 planches, arrachage 2,2 s, réparation 1,8 s, `data/game/windows.json`).
  - Rendu : `js/game/windows-mesh.js` (positions par `js/core/plank-layout.js`, `plankPoses` l.119 ; un maillage par fenêtre, 4 planches, cadre, fond sombre, 4 témoins).
  - Une planche est présente ou absente, sans état intermédiaire visible. Pendant la réparation, le témoin se remplit par seizièmes.

### P-51 : données de `modeleAvion` et épave
- **`modeleAvion(variante)`** (`js/core/decor-epoque.js` l.505, exportée) renvoie `{ modele: { pieces }, echelle: 22 }`.
  - Chaque pièce est `{ id, mat, group, pts, faces }`, en repère avion : x vers l'avant, y vers le haut, z vers la droite, en unités.
  - Toute la géométrie est écrite dans la fonction. Les fichiers JSON ne donnent que les couleurs (`avion`, `acier`, `verre`, régions `etoile` et `olive` de l'atlas) et le placement.
- **Fonctions non exportées** : `modele`, `trianguler` (l.333-368, qui coupe tout sous y = 0 et retire les faces posées au sol), `coupeSol` et `uvFace`.
  - `objet('avion', 'p51', spec)` donne l'épave triangulée et posée, donc coupée au sol : inutilisable en vol.
- **Pièces du P-51** (260 triangles après coupe) :

  | Groupe | Pièces |
  |---|---|
  | fuselage | `fuselage-1` à `3`, `casserole`, `ecope` (en partie sous le sol), `verriere`, `numero` |
  | queue | `fuselage-4`, `stab-g`, `stab-d`, `derive`, `etoile-flanc` |
  | aile | `aile-d` (entière), `moignon-g` (1,3 m), `etoile-aile` |
  | debris | `aile-g` (arrachée, couchée à 52°, t = [−79,2 ; 0 ; −74,8]) |
  | pales | `pale-1a/b` à `pale-4a/b` (hélice tordue, 94 triangles) |

- **Données utiles** (écrites dans la fonction) :
  - Sections du fuselage : `[x, y bas, y haut, demi-largeur]` en mètres, `[[4.4,0.45,1.15,0.36],[3.2,0.2,1.45,0.46],[1.4,0.05,1.55,0.48],[-0.8,0.05,1.5,0.46],[-4.6,0.55,1.15,0.16]]` : ventre au sol, train rentré.
  - Verrière : `[-0.7, 1.0, 1.45, 2.0, 0.32]`. Aile : `[2.0, -0.4, 5.64, 1.0, 0.25]`.
  - Hélice : moyeu à [103,4 ; 17,6 ; 0], pales de 1,7 m, `[angle, plie, coude]` = `[[20,8,70],[110,30,55],[200,12,80],[290,40,40]]`.
  - Marquages : étoile sur l'aile droite et le flanc droit, numéro inventé « 42-7 » sur le flanc gauche.
- **Emplacement** (`data/game/maps/rez-de-chaussee/decor-epoque.json` l.6) : `avion` en (1690, 1665), **cap 165°** (0 = est, 90 = sud). Il remplace l'hélicoptère, dans l'angle du L (coin intérieur 1490, 1840).
  - Cratère rx 170 × ry 120, traînée 380 × 60, fumée oui. Variante `p51` (`data/game/decor-epoque-choix.json`).
  - La traînée part vers l'arrière (est-nord-est, cicatrices jusqu'à x ≈ 2180, y ≈ 1520-1600) : **l'avion a glissé vers l'ouest le long du nord de la grande salle, à environ 470 de F4**. Le piqué arrive donc de l'est-nord-est.
- **Rendu en jeu** (`js/game/world.js` l.872-966) :
  - L'avion est fusionné dans le maillage `decor-epoque` (1 appel partagé avec tout le décor d'époque, sans ombre portée).
  - Le cratère (196 triangles) et la traînée (120) passent dans le sol (`js/core/epaves.js` `craterTriangles` l.314, `trailTriangles` l.347).
  - Fumée sans flamme : `createFire` (`js/game/fire.js` l.63, `fumee-avion`, 64 particules, 1 appel), réglée par `feux.fumeeHelico` (0 / 0,5 / 1 selon le préréglage).
  - Le feu à flammes existe pour la Jeep : même module, deux foyers, source de lumière `--game-fire-edge`.
- **Collisions** : `avion-fuselage`, `-aile`, `-queue`, `-debris` (`decor.json`). Fuselage et queue arrêtent les tirs ; aile et débris les laissent passer.
- **Empreintes sha256** pour le test « inchangé » de la partie B :

  | Cible | sha256 |
  |---|---|
  | `js/core/decor-epoque.js` | `b86715109f500ea7b719bde4b0cf1bdd26f8ac6ed723b5c6fa58ceb5f0f57d75` |
  | `data/game/decor-epoque.json` | `32d818c55d6962f29e5160bf4c6308ff9be04ac3673847356410ddd3bfb11381` |
  | `data/game/decor-epoque-choix.json` | `4fff6ddfde7fb9d825c362fcb5e06fb5998e9ff21123a854ff197681fa4f22e6` |
  | `data/game/decor.json` | `c1a8eafe03fbc42b8e6b2ded3164dffb1ca41b716bcf6d65535f3fa5b9e3d440` |
  | `data/game/maps/rez-de-chaussee/decor.json` | `c26ad83d7bf70d7656124766d122b4946506188c7e0fe60fc6069e6ce173c1eb` |
  | `data/game/maps/rez-de-chaussee/decor-epoque.json` | `fa2ba10db18e7d96fe250759151f6d86a1c67bcf14a1f728e40f38eb94301671` |
  | `JSON.stringify(modeleAvion('p51'))` | `c6b71612a8acd862adfdf9920c2bccf231e743f6e9ff3abada62480656837caa` |

### Brume, lumières, lune
- **Brume** :
  - `js/core/fog.js` (masque pur), puis `js/game/mist.js` : plans horizontaux transparents à 14, 46 et 110 de hauteur, bruit qui dérive, 3 appels.
  - S'y ajoute `scene.fog` (`THREE.Fog`, `--game-fog` #3c4655, qui sert aussi de fond).
  - Réglages dans `world.js` l.1183-1211 et `render.json` `fog`.
  - **Limite** : ces plans sont faits pour la vue de dessus. Vus de côté (caméras basses des plans 6 à 10), ce sont des nappes plates. Pour ces plans, il faut donc `scene.fog` réglé par plan (et des voiles verticaux au lot 14b).
- **Lumières** :
  - `world.js` l.594-606 : `AmbientLight` `--game-ambient` 2,3 et une « lune » directionnelle `--game-sun` 3,5, venue de l'ouest-sud-ouest.
  - Ombres 1 024 ; lampes à huile (`lampes.json`, `js/game/lamps.js`, lumières dynamiques de `data/game/lumieres.json` en Élevé).
- **Pas de ciel** : ni dôme, ni lumière d'hémisphère, ni crépuscule (toujours la nuit).
- **Lune** : pas d'objet « lune » en 3D. Le menu dessine la sienne en CSS (`--menu-scene-lune`).

### Sons (`data/game/sounds.json`, 53 recettes ; `js/core/synth.js`, `synth2.js` en worker)
- **Disponibles** :
  - Tir : `tir` (Colt) et `douille`.
  - Voix des zombies : `zombie-gemissement` (et `-petit`, `-voute`, `-grand`), `zombie-grognement`, `zombie-plainte`, `zombie-souffle`, `zombie-attaque`, `zombie-blessure*`, `zombie-mort*`.
  - Joueur : `joueur-blesse`, `joueur-chute`, `joueur-mort`, `joueur-releve`, `joueur-coeur`.
  - Pas : `pas`, `pas-exterieur`, `pas-zombie*`, `zombie-rampe`.
  - Planches : `planche-posee` (réparation), `planche-arrachee`, `planche-craquement`, `zombie-escalade`.
  - Ambiances : `ambiance-feu`, `ambiance-vent`, `ambiance-lointains`, `ambiance-grincements`.
  - Impacts : `impact-*`. Annonce : `vague-annonce` (repère à 3,0 s).
- **Absents** : moteur d'avion, sifflement du piqué, crash, sifflement d'oreilles, musique de jeu.
  - Le menu a `ouv-explosion`, `ouv-souffle` (« coup et sifflement ») et `ouv-tapis` (« moteur et rouleaux ») dans `data/menu/sons.json`, ainsi que la musique séquencée `js/core/musique-menu.js`. Ce sont des candidats provisoires.
- **Lecture hors de `jeu.html`** (modèle `js/sons/main.js`) :
  1. Charger `sounds.json`, `audio.json`, `sound-materials.json` et `zombie-voice.json`.
  2. Créer le lecteur : `createAudio({ config, autoAmbience: false })` (`js/game/audio.js:17`).
  3. Calculer les tampons : `planSounds` et `renderSounds` (`js/game/sound-loader.js`), puis `audio.addSounds`.
  4. Déverrouiller au premier geste : `audio.unlock()` sur `pointerup`, `click`, `touchend` ou `keydown`.
  5. Jouer : `audio.preview(id, variante)`, ou `audio.handle({ events })` pour des sons placés.

### Effet VHS et grain de film
- **VHS** : `#vhs` (`jeu.html` l.102-106, `css/game.css` l.355-410), `js/core/vhs.js` (`vhsFrame`), `js/game/vhs-layer.js`, `data/game/vhs.json`. Coupé dans la cinématique jusqu'à la bascule vers le jeu (lot 14d).
- **Grain léger « film d'époque »** :
  - Même procédé que `.vhs-grain` : genre `grain` de `texgen.js` (l.759), converti une fois en PNG `data:`, couche répétée déplacée par `transform` au pas de 10 par seconde.
  - Ni lignes de balayage, ni bords colorés, ni « REC ».
  - Aucune des propriétés interdites (`filter`, `mix-blend-mode`, `backdrop-filter`, post-traitement 3D).
  - Couleurs : jetons existants `--game-vhs-grain-*`. Coupé ou figé en mouvement réduit.

### Préréglages graphiques
- Données : `data/game/graphics.json`. Résolution : `js/core/graphics.js` (`resolvePreset` l.222). Démarrage : `js/game/graphics-boot.js`. Fiche : `Docs/ref/options-graphiques.md`.
- Différences utiles à la cinématique :

  | Réglage | Faible | Moyen | Élevé |
  |---|---|---|---|
  | Résolution (plafond) | 1 | 1,5 | 2 |
  | Ombres | aucune | 512 | 1 024 |
  | Brume | `scene.fog` seule | voile sans nappes basses | complète |
  | Personnages | simples | simples | riches |
  | Cadavres | 0 | 1 | 2 |
  | Fumée de l'avion | aucune | 0,5 | 1 |

## 2. P-51 intact de la cinématique (plan, sans toucher `modeleAvion`)
- **Principe** : un module pur nouveau (`js/core/cinematique/avion.js`).
  - Il **appelle** `modeleAvion('p51')` et transforme une copie de `modele.pieces`, sans rien écrire dans `decor-epoque.js` ni dans les fichiers du décor.
  - Comme `trianguler` n'est pas exportée, le module la **reprend** sans la coupe au sol : faces `HEXA` en éventails, uv par la même règle que `uvFace`.
  - Un test compare les empreintes ci-dessus avant et après.
- **Repris tels quels** : `fuselage-1` à `4`, `casserole`, `ecope` (entière en vol), `verriere`, `aile-d`, `stab-g`, `stab-d`, `derive`, les deux étoiles, `numero`. Même matière et même atlas (`atlasEpoque`).
- **Retirés** : `moignon-g`, `aile-g` (débris) et les 8 `pale-*` tordues.
- **Ajoutés** :
  - **Aile gauche entière** : miroir en z des points de `aile-d` (identique à `ailePts(-1)`, branche des variantes intactes l.556). 12 triangles.
  - **Hélice droite**, dans un maillage à part qui tourne autour de l'axe x au moyeu [103,4 ; 17,6 ; 0] :
    - quatre pales droites (`plie` 0, `coude` 0, mêmes longueur et largeur), environ 48 triangles ;
    - un **disque de rotation** semi-transparent à haut régime (environ 24 triangles), pour éviter un effet stroboscopique de plus de 3 éclairs par seconde ;
    - coût : 1 à 2 appels.
  - **Siège arrière** (modification de terrain), derrière le siège du pilote, environ 36 triangles. Il demande une **verrière allongée vers l'arrière** (de x −0,7 à environ −1,6 m), propre à la cinématique : point P3.
  - **Intérieur du cockpit**, visible seulement dans les plans 2 à 4, environ 250 triangles en blocs : siège du pilote, tableau de bord, manche, cadre et montants de verrière, cloison.
- **Budget** :

  | Version | Triangles | Appels |
  |---|---|---|
  | Extérieure | ≤ 700 (budget du catalogue, `decor-epoque.js` l.861) | 1 ou 2, plus l'hélice |
  | Avec l'intérieur du cockpit | ≤ 1 500 | ≤ 4 |

  Estimation de l'extérieur : 260 − 12 − 10 + 12 − 94 + 48 + 24 + 36 + 12 (écope) ≈ 276.
- **Du P-51 intact à l'épave du jeu** :
  - L'échange se fait dans le noir du plan 5 (24-28 s), sans morphing.
  - Le module `avion.js` ne sert qu'au vol. À partir du plan 5, la scène pose **l'épave exacte du jeu** : `objet('avion', 'p51', spec)` avec la spec de `decor.json` (1690, 1665, cap 165), le cratère et la traînée de `epaves.js`, et la fumée `createFire` du jeu.
  - Angle du L, cap, aile arrachée, hélice tordue, cratère, traînée et fumée sont donc identiques par construction.
  - En jeu, l'épave **ne brûle pas** (fumée seule) : point P4.

## 3. Ce qui manque pour les lots 14b et 14c
- **Poses et animations** (14b ; dans l'animatique, pose existante la plus proche ou bloc gris « provisoire »). Pose la plus proche aujourd'hui :

  | Plans | Pose manquante | Pose la plus proche |
  |---|---|---|
  | 2 | assis aux commandes, mains au manche | `repos` posé sur le siège |
  | 2-3 | camarade assis, main sur le bandage | `repos` |
  | 3 | tête qui tombe, spasme | `repos` → `touche` |
  | 4 | lutte en cockpit | `touche` ou `attaque` |
  | 6 | s'extirper de l'épave | `relevage` à l'envers |
  | 6 | tomber dans l'herbe | `terre` |
  | 7 | sortie de l'épave aux membres cassés | `enjamber` (zombie) |
  | 7 | saut sur le joueur, lutte au sol, coup de pied | `attaque`, joueur `terre` |
  | 8 | ramper | `rampe` (zombie seulement) |
  | 8 | ramasser le Colt, se retourner, tirer au sol | `terre` + `tir` |
  | 9 | se redresser (silhouettes) | `effondrement` joué à l'envers |
  | 10 | courir (joueur) | `marche` accélérée |
  | 10 | sauter par la fenêtre (joueur) | `enjamber` existe pour les zombies seulement |
  | 11 | barricader de l'intérieur | `reparation` |
  | 11 | mains entre les planches | `arracher` (zombie), vu de l'intérieur |

  Le genre « joueur » ne joue que `PLAYER_ANIMS` : il faut des animations nouvelles, ou un rig du genre zombie pour le camarade.
- **Camarade zombie** :
  - Aucune recette n'habille un **squelette de zombie** en soldat américain.
  - 14b : recette propre à la cinématique (données à part, `data/cinematique/persos.json`, construite par `buildEpochVariant` sans toucher `persos-epoque.json`), avec les pièces américaines de `epoque-C`.
  - Peau pâle : jeton nouveau. Bandage taché : pièce nouvelle. Yeux qui changent : la proposition « yeux » de `blood.json` reprise pour ce seul personnage.
  - 14a : le même personnage de genre joueur reste sur les poses existantes.
- **Gros plans** (plans 2, 3, 6, 8, 11) :
  - Visages lisses, mains en moufle, atlas joueur de 128 px : flou de près.
  - Proposition : une variante « gros plan » par personnage, ≤ 3 000 triangles (yeux, nez, oreilles, doigts en 3 blocs, +≤ 800), atlas de 256 px, au plus 2 dans le plan.
- **Ciel et campagne** (plans 1 et 4) : dôme de ciel du crépuscule (dégradé par sommets, jetons nouveaux `--game-ciel-*`, environ 200 triangles, 1 appel) et campagne sous la brume (sol du jeu étendu, `scene.fog`, quelques arbres). Bloc gris en 14a.
- **Feu de l'épave** (plans 5 à 9) : `createFire` à flammes, comme la Jeep, puis extinction jusqu'à la fumée seule du jeu (P4).
- **Sons** (14c, recettes nouvelles dans des données à part, jamais dans `js/core/`) : moteur et hélice, montée du moteur, piqué, crash, sifflement d'oreilles, écho des tirs (réverbération de `synth.js`), lutte, musique.
  - En 14a, sons provisoires de `sounds.json` :

    | Moment | Son provisoire |
    |---|---|
    | Moteur | `ambiance-vent` |
    | Crash | `impact-metal` puis `planche-arrachee` |
    | Lutte | `joueur-blesse`, `zombie-attaque` |
    | Tirs | `tir` |
    | Silhouettes | `zombie-gemissement` |
    | Planches | `planche-posee`, `planche-craquement` |
    | Mains entre les planches | `zombie-grognement` |

    Les sons du menu (`ouv-*`) restent une option à valider (P10).

## 4. Chargement
- **Pilier 16** (seed l.24) : au lancement, seul le menu se charge ; le jeu (Three.js, données, sons) se charge à « JOUER ».
  - `jeu.html` porte l'importmap (l.44 : `"three": "./vendor/three/three.module.js"`) et deux scripts : `js/menu/demarrage.js` et `js/game/boot.js`.
  - En mode menu, rien de Three.js : seulement `intro.js`, `chargement.js` et `menu.js` en `import()` (`demarrage.js` l.224-276).
  - « JOUER » ajoute les `modulepreload` de Three.js puis fait `import('../game/main.js')` (`lancerJeu`, l.155-167). `main.js` lit 25 fichiers JSON (l.147).
- **La cinématique ne charge rien au démarrage du menu** :
  - En 14a, elle n'existe que dans `cinematique.html`.
  - En 14d, son module et ses données s'importent seulement quand elle doit jouer, après « JOUER ». `menu.spec.js` l.61-91 vérifie déjà que rien du jeu ne se charge avec le menu.
- **`cinematique.html`** (partie B), sur le modèle des ateliers à Three.js (`atelier-decor.html`) :
  - Balises : `noindex`, `color-scheme dark`, icône `data:,`, importmap locale, `css/tokens.css`, `base.css` et une feuille propre, un seul module `js/cinematique-page/main.js`, chemins relatifs.
  - Paramètres : par `pageSearch()` (`js/menu/adresse.js`). Sans balise `zs-canal`, la page est traitée comme la production et `?test=1` est refusé : elle porte donc `<meta name="zs-canal" content="source">` comme `jeu.html` (à confirmer au build, P11).
  - Libellés : clés `dev.cinematique.*` de `data/i18n/fr.json` (français seul).
- **Empreinte `?v=`** (lot 9f, `Docs/ref/cache.md`) :
  - Ajouter `ENTRIES.push('cinematique.html'); // lot 14a` dans `scripts/build.mjs` (l.7-19). `scripts/site/empreinte.mjs` marque alors toutes les adresses relatives de `_site/`.
  - Toute adresse lue ou importée s'écrit en littéral terminé par l'extension, sinon elle se déclare dans `DECLARATIONS` (`npm run build` échoue sinon).
- **Tests** :
  - Toute page `*.html` à la racine doit être couverte par une zone de `tests/selection.json` (`tests-selection.test.js` l.203-206) : zone `pages-techniques`.
  - Chaque fichier de test se classe dans `scripts/tests/classement.json`.
  - Un nouveau fichier de `js/core/` s'ajoute à la liste `allowed` de `tests/unit/lot1-regles.test.js` (l.47-90). `core-purity.test.js` parcourt déjà les sous-dossiers.

## 5. Format proposé (plusieurs cinématiques)
### Catalogue `data/cinematique/index.json`
```json
{
  "_provisoire": "lot 14a : format proposé",
  "schema": 1,
  "cinematiques": [
    { "id": "niveau-1", "titre": "game.cinematique.niveau-1", "fichier": "niveau-1.json", "ordre": 1,
      "deblocage": { "type": "toujours" }, "auPremierLancement": true }
  ]
}
```
- `titre` : clé i18n (`game.*`, en français seul, règle du dépôt), lue par le menu au lot 14d.
- `deblocage` : `toujours`, `monde` (n), `manche` (n), évalué par une fonction pure contre la progression. Rien n'est stocké pour le déblocage.
- `fichier` : nom simple, sans chemin, sous `data/cinematique/`.

### Timeline `data/cinematique/niveau-1.json`
```json
{
  "_provisoire": "lot 14a : durées et cadrages provisoires",
  "schema": 1, "id": "niveau-1", "graine": 1942, "unites": "jeu (personnages 35 par mètre)",
  "plans": [
    { "id": "p01-ciel", "nom": "dev.cinematique.plans.p01", "duree": 6,
      "decor": "ciel", "brume": { "pres": 900, "loin": 4200 }, "noir": [[0, 1], [1.5, 0]],
      "cameras": [
        { "t": 0, "position": [0, 0, 260], "cible": [400, 0, 240], "focale": 35 },
        { "t": 6, "position": [140, 0, 255], "cible": [520, 0, 235], "focale": 50, "interpolation": "douce" }
      ],
      "acteurs": [
        { "id": "avion", "modele": "avion-intact", "cles": [
          { "t": 0, "position": [300, 0, 240], "cap": 165, "tangage": 0, "roulis": 0 },
          { "t": 6, "position": [700, 40, 238], "cap": 165, "interpolation": "lineaire" } ] }
      ],
      "sons": [ { "t": 0, "son": "ambiance-vent", "variante": 0, "gain": 0.2, "provisoire": true } ] }
  ],
  "acteurs": {
    "pilote": { "modele": "perso", "variante": "epoque-A", "tenue": "standard" },
    "camarade": { "modele": "perso", "variante": "epoque-C", "tenue": "boue" },
    "avion": { "modele": "avion-intact" },
    "epave": { "modele": "avion-epave", "spec": "decor.epoque.avion" },
    "colt": { "modele": "arme", "arme": "m1911", "variante": "a", "pose": "coucher" },
    "fenetre": { "modele": "fenetre", "id": "F4" }
  }
}
```
- **Temps** : le temps de chaque plan est local (0 → `duree`). Le temps global est la somme des durées dans l'ordre du tableau, sans champ de début écrit (aucun chevauchement possible).
- **Coordonnées** : `[x, y, h]`, soit la logique 2D (x, y) du jeu plus une hauteur h. Le rendu pose `(x, h, y)`. Le cap est en degrés (0 = est, 90 = sud), comme `decor-epoque`.
- **Caméra** : `position`, `cible` et `focale` en mm, équivalent 24 × 36 (champ vertical = 2·atan(12 / focale), calculé dans `js/game/`).
  - `interpolation` : `coupe`, `lineaire` ou `douce` (smoothstep), entre deux clés.
  - `secousse` (amplitude, fréquence) facultative, nulle en mouvement réduit.
- **Acteurs** : clés `{ t, position, cap, pose, phase | vitesse }`. `pose` est un nom de `PLAYER_ANIMS` ou `ZOMBIE_ANIMS`, ou `provisoire:<libellé>` (bloc gris étiqueté). `visible` est facultatif.
- **Sons** : `{ t, son, variante, gain, pan?, provisoire }`, ids de `sounds.json`. Ils sont rendus dans la page, jamais dans `js/core/`, et seulement après le premier geste.
- **Autres pistes** : `noir` (fondu au noir, paires `[t, opacité]`), `grain` (intensité du grain de film).
- **Évaluation pure** (`js/core/cinematique/`, sans Three.js, DOM, horloge ni `Math.random`) :
  - `validerCatalogue(données)` et `validerTimeline(données)` renvoient `{ ok, erreurs, valeur }` sur une copie normalisée, sans exception.
  - `etatA(timeline, t, { reduit })` renvoie `{ plan: { index, id, nom, t, duree }, camera, acteurs[], noir, grain }`.
  - `sonsEntre(timeline, t0, t1)` renvoie les événements de ]t0, t1].
  - `planSuivant` et `planPrecedent`.
  - Le hasard décoratif (spasme, flammes) passe par `rng.js` avec la graine de la timeline et un pas fixe de 1/12 s.
- **Mouvement réduit** : toute clé de caméra plus rapide qu'un seuil (`reduit.vitesseMax`, en données) devient une `coupe` vers la clé d'arrivée. Aucune secousse.
- **Durées** : la somme du découpage fait **80 s** (plan 12 de 70 à 80 s), contre « ≈ 75 s » dans le prompt. Les données gardent 80 s (P8).

## 6. Premier lancement et menu Cinématiques (pour le lot 14d, rien n'est écrit)
- **Enchaînement proposé** :
  - E0 introduction du studio, puis E7 phase « menu », puis E8 menu : inchangés, et la cinématique ne charge rien pendant ce temps (pilier 16).
  - Au **premier « JOUER »** (Histoire, monde 1), E7 phase « jeu » charge le jeu et, en parallèle, le module de la cinématique (`import()`), qui joue en plein écran avec le renderer du jeu.
  - Plan 12, version premier lancement : la caméra monte jusqu'à la caméra de jeu (`viewport.js`, `camera.js`). La fenêtre F4 de la cinématique laisse place à la vraie fenêtre à planches (même position, mêmes 4 planches), le VHS et le « REC » s'allument, puis la manche 1 démarre.
  - **Revue depuis le menu Cinématiques** : même lecteur, puis retour au menu par le chemin de « Revenir au menu principal » (`menuQuitter`, `demarrage.js` l.177-196), sans rechargement.
- **Entrée « Cinématiques »** : menu à trois barres (`js/menu/menu.js` l.381-382), groupe du haut, **après Crédits et avant Discord**.
  - Écran ajouté à `ECRANS` (et `ECRANS_PLEINS`) de `js/core/menu-etat.js`, module chargé par `import()` comme Crédits (l.660-698).
  - Tests à adapter : `menu.spec.js:136`, `personnage.spec.js:816`, `studio.spec.js:362-368`.
  - Autre possibilité : un bouton sur la carte du monde 1 de l'onglet Histoire.
- **Mémoire « cinématique vue »** :
  - **`zs.device.v1` est à écarter**. `save()` (`js/save/device-settings.js` l.122) réécrit exactement `{ v, graphics, custom, son? }` et **efface tout champ inconnu**, y compris depuis les archives `/v0.N/` du même domaine. C'est aussi une préférence de l'appareil, pas une progression.
  - **Recommandation : `zs.save.v2`**, champ facultatif `cinematiques: { vues: ["niveau-1"] }`, `v` inchangé (précédent : lot 8k, `Docs/ref/sauvegarde-v2.md` l.238-243).
    - Ajout à `CONNUES`, `defaultProgression`, `nettoyer` et `copier`.
    - Opération idempotente `cinematique-vue` (union bornée, comme `lues`).
    - Les versions plus anciennes de format v2 gardent le champ (`EXTRA_MAX`). Fusion entre onglets par `save-merge.js`. Inclus dans le code ZS2.
  - Les **cinématiques débloquées** se calculent depuis la progression (`deblocage` du catalogue), sans rien stocker.
  - Sauvegarde verrouillée (illisible ou future), mode essai ou `?test=1` sans `store=local` : rien n'est écrit. Proposition : la cinématique ne se joue pas d'elle-même si la sauvegarde est verrouillée (P9).

## 7. Version de rattachement : v0.10
- **Accepté et trié numériquement partout** :

  | Fichier | Règle |
  |---|---|
  | `scripts/versions/schema.mjs` l.10 | `ID_RE /^v(0\|[1-9]\d{0,2})\.(0\|[1-9]\d{0,2})$/` |
  | `schema.mjs` l.101-106 | `compareIds` numérique, testé avec `['v0.2','v0.9','v0.10','v1.0']` (`versions-schema.test.js` l.188-192) |
  | `scripts/site/site-info.mjs` l.20-21 et l.56-60 | `versionKey` numérique, testé jusqu'à v0.13 |
  | `scripts/site/noms.mjs` l.27 | ok |
  | `js/accueil/home.js` l.27-28 | suit l'ordre de `site-info.json` |
  | `js/core/menu-etat.js` l.72-73 | `versionMenu` → « V0.10 », testé |
  | `scripts/docs/bilans.mjs` l.20 | `/^v0\.[0-9]+$/` ; v1.x échouerait, sans objet ici |
  | `scripts/publication/controles.mjs` l.72-77 et l.294 | ok |

  **v0.10 passe après v0.9 et jamais avant v0.2.** Le nom `lot-14a` respecte `LOT_RE /^lot-\d+[a-z]?$/` et se trie après `lot-9k` (« lot-9z < lot-10a »).
- **À signaler** : des tests supposent que la seule version non publiée est v0.9. Une entrée `lot-14a` en `v0.10` les casse ; ils sont à adapter à la partie C, dans les tests seulement :
  - `tests/unit/data-changelog.test.js` : l.17 (`lots8` filtre `!== 'v0.9'`), l.127-128 (liste fermée des lots qui portent `version`), l.151 (évolutions exactes).
  - `tests/unit/publication.test.js` : l.824, 829, 1003, 1035.
  - `tests/e2e/publication.spec.js` : l.176-177 et 460.
  - L'ordre chronologique des `date` du journal (`data-changelog.test.js`) impose d'écrire l'entrée de `lot-14a` à sa vraie place quand la branche rejoint `dev` (lots 9l et suivants).
- **Contrôle de publication** : `evolutions` (`controles.mjs` l.226-234) applique `noms-versions-et-lots.txt` avant de compter. Avec un bloc `[lot-14a]` en `afficher: non`, le lot n'apparaît pas sur l'accueil et ne fait pas échouer le contrôle de la V0.9. Sans ce bloc, il le ferait (« 1 lot(s) d'une version non publiée »).

## 8. Décisions du propriétaire (validation de la partie A)
| Point | Décision |
|---|---|
| P1 — Échelle | Plans 1 à 4 : avion intact à 35 unités par mètre (×1,59), plateau de vol sans repère à l'échelle du jeu. Plans 5 à 12 : épave exacte du jeu à 22 ; sortie du cockpit et sortie du camarade cadrées serré pour masquer l'écart. |
| P2 — Camarade | `epoque-C` en tenue `boue`. En 14a : squelette de joueur et poses existantes ; recette zombie à part en 14b. |
| P3 — Verrière | Allongée de −0,7 à −1,6 m, propre à la cinématique, dans `js/core/cinematique/avion.js`. |
| P4 — Feu | Flammes de la Jeep (`createFire` à flammes) pendant les plans 5 à 9, réduites à la fumée seule du jeu au plan 12. |
| P5 — Fenêtre | F4, validée. |
| P6 — Premier lancement | Premier « JOUER » (Histoire, monde 1), après le menu (pilier 16). **Consigné pour le lot 14d ; rien n'est codé.** |
| P7 — Mémoire | `zs.save.v2` (`cinematiques.vues`), jamais `zs.device.v1`. **Consigné pour le lot 14d ; rien n'est écrit dans la sauvegarde.** |
| P8 — Durée | 80 s, découpage gardé tel quel. La version YouTube pourra être raccourcie au lot 14e. |
| P9 — Lancement automatique | Avec une sauvegarde verrouillée, en mode essai ou sous `?test=1` sans `store=local`, la cinématique ne se joue pas d'elle-même. **Consigné pour le lot 14d.** |
| P10 — Sons provisoires | `sounds.json`, plus les sons du menu `ouv-explosion` et `ouv-souffle` pour le crash. Tous marqués provisoires. |
| P11 — Canal | `cinematique.html` porte `zs-canal` comme `jeu.html` (voir la note ci-dessous). |
| P12 — Budgets | ≤ 400 appels et ≤ 60 000 triangles dans la vue : c'est le plafond du jeu depuis le lot 9j, le 45 000 de `CLAUDE.md` est l'ancien. Plan 9 : au plus 8 zombies riches en Élevé, 10 simples en Moyen. |
| P13 — Version | v0.10. Tests du journal et de publication adaptés à la partie C, dans les tests seulement ; bloc `[lot-14a]` avec `afficher: non`. |

**Note P11 (canal et lot 13).**
- `cinematique.html` porte `<meta name="zs-canal" content="source">`. L'assembleur ne réécrit que `jeu.html` (`ecrireCanalFichier`, `scripts/assemble.mjs` l.275, 286, 317) : sous `/dev/`, la page reste donc sur le canal `source`.
- Ses paramètres (`?cine=`, `?t=`, `?gfx=`, `?test=1`) sont lus par `pageSearch()` (`js/menu/adresse.js`).
- **Au lot 13**, elle sera retirée de la production comme les outils de débogage, mais **gardée sur les canaux `source` et `dev`** pour le mode capture du lot 14e. C'est pourquoi ses tests ont leur propre zone (`cinematiques` dans `tests/selection.json`) et non la zone `pages-techniques` « à retirer au lot 13 ».

## 9. Partie B — animatique (réalisée)
### Fichiers
| Fichier | Rôle |
|---|---|
| `js/core/cinematique/timeline.js` | Pur. `validerCatalogue`, `validerTimeline`, `estDebloquee`, `etatA` (t → état), `sonsEntre`, `sonsUtilises`, `planIndexA`, `planSuivant`, `planPrecedent`, `debutPlan`, `dureeTotale`. |
| `js/core/cinematique/avion.js` | Pur. `avionIntact({ echelle, cockpit })` à partir de `modeleAvion('p51')`, sans le modifier. |
| `data/cinematique/index.json` | Catalogue. |
| `data/cinematique/niveau-1.json` | Timeline des 12 plans, 80 s, toutes les valeurs provisoires. |
| `cinematique.html`, `css/cinematique.css` | Page technique, `noindex`, chemins relatifs. |
| `js/cinematique-page/main.js` | Chargement, boucle, commandes, mesure, grain de film, accès de test. |
| `js/cinematique-page/carte.js` | Vrai monde du jeu, construit comme par `js/game/main.js` et `game.js`, plus le feu de l'épave. |
| `js/cinematique-page/vol.js` | Plateau de vol : ciel du crépuscule, campagne qui défile, lumières basses. |
| `js/cinematique-page/acteurs.js` | Personnages du kit v2, P-51 intact, Colt couché, blocs gris. |
| `js/cinematique-page/sons.js` | Lecteur de sons propre à la page. |

Autres fichiers touchés :
- textes : clés `dev.cinematique.*` et `game.cinematique.niveau-1` (français seul) ;
- jetons `--game-ciel-*`, `--game-campagne` et `--game-provisoire` dans `css/tokens.css` ;
- `ENTRIES.push('cinematique.html')` dans `scripts/build.mjs` ;
- test e2e ajouté aux essentiels de `playwright.config.js` ;
- zone `cinematiques` dans `tests/selection.json` et classement dans `scripts/tests/classement.json`.

**Rien ne change dans le jeu.** `jeu.html`, le menu, la sauvegarde, `modeleAvion` et le décor sont intacts : les empreintes sha256 sont vérifiées par `tests/unit/cinematique.test.js`, et un test vérifie que ni `jeu.html`, ni `js/menu/`, ni `js/game/`, ni `js/save/` ne mentionnent la cinématique.

### Format réalisé (écarts avec le §5)
- **Catalogue** : `fichier` vaut toujours `<id>.json` (imposé par la validation). La page charge `data/cinematique/${id}.json` : cette forme littérale reçoit l'empreinte `?v=` du site construit.
- **Timeline**, en plus du §5 :
  - `figurants` : maximum de figurants par préréglage (`faible`, `moyen`, `eleve`) ; un acteur porte `figurant: rang`.
  - `brume` : réglage par défaut ; chaque plan a sa `brume` `{ pres, loin, nappes }` (`nappes: false` = seulement `scene.fog`, pour les caméras basses).
  - `fenetre` : `{ id: 'F4', planches: 4 }` par défaut ; dans un plan, des clés `{ t, planches, reparation }`.
  - `feu` et `noir` : courbes `[t, valeur]`.
  - `grain` : intensité du grain de film.
  - `defilement` : vitesse du sol du plateau de vol, en unités par seconde.
  - `provisoire` : clés i18n des pièces provisoires du plan, affichées en haut à gauche.
- **Acteurs** :
  - `attache: { parent, place }` : personnage ou bloc posé dans l'avion intact, à la place `pilote` ou `arriere`. Sa position devient un décalage dans le repère de l'avion.
  - Champs propres à chaque modèle : `tenue`, `lampe` (lampe coudée du Survivant), `pistolet` (pistolet d'origine du kit), `cockpit`.
  - Clés partielles : une valeur absente reprend la dernière valeur connue.
  - Phase en cycles : une `vitesse` la fait avancer sans saut ; sans vitesse, elle est interpolée d'une clé à l'autre.
- **Mouvement réduit** : un mouvement de caméra plus rapide que `reduit.vitesseMax` (400 unités/s) ou `reduit.angleMax` (60°/s) devient une coupe franche vers la clé d'arrivée. Aucune secousse. Grain figé. Hélice immobile (le disque reste).

### Page
- **Commandes** : choix de la cinématique, plan précédent et suivant, lecture et pause, barre de temps, vitesse (0,25, 0,5, 0,75, 1), préréglage (Faible, Moyen, Élevé : la page se recharge au même temps), plein écran (et verrouillage en paysage s'il est permis), masquer les commandes.
- **Affichage** : numéro et nom du plan, liste des pièces provisoires, panneau de mesure (i/s, appels, triangles, préréglage), message en portrait sur téléphone.
- **Clavier** (`event.code`) : Espace, flèches gauche et droite, F.
- **Sons** : seuls ceux de la timeline sont calculés, dès le chargement (échantillons seulement, comme l'écran de préparation du jeu ; les sons du menu en premier). Le contexte audio naît au premier geste et rien n'est joué avant. Les sons s'arrêtent à la pause et au déplacement de la tête de lecture. Les recettes de l'atelier calculées d'habitude à la demande (`preload` 0 : vent, feu, lointains, cœur) sont calculées ici en une variante.
- **Accès de test** (`?test=1`) : `window.__zsCine` avec `getState()`, `aller(t)`, `plan(i)` et `lecture(on)`.

### Mesures (Chromium sans carte graphique, 667 × 375)
| Préréglage | Plan | Appels | Triangles |
|---|---|---|---|
| Élevé | 1 à 4 (plateau de vol) | 9 à 12 | ≈ 5 300 |
| Élevé | 5 à 12 | 30 à 49 | 13 100 à 18 400 |
| Élevé | 9 (8 silhouettes riches) | 49 | 29 935 |
| Moyen | 9 (10 silhouettes simples) | 53 | 22 747 |

Toutes ces valeurs sont loin des plafonds (400 appels et 60 000 triangles). Les images par seconde de cette machine ne disent rien des téléphones : la mesure du propriétaire vient à la partie C. Avion intact : 234 triangles à l'extérieur, 318 avec le cockpit.

### Limites connues de l'animatique
- Personnages debout, enfoncés dans le fuselage (aucune pose assise) : tête à 1,95 m, sous le haut de la verrière.
- Le camarade zombie est un soldat de genre joueur.
- La course est une marche accélérée ; le saut par la fenêtre est un glissement ; ramasser le Colt est un changement de personnage (pilote sans arme, puis pilote au pistolet d'origine du kit).
- Pas de fumée en piqué ; campagne sans relief.
- Au plan 5, l'épave du jeu est déjà sur la carte : le cadrage regarde l'avion arriver et laisse l'épave hors champ, puis le noir couvre l'impact.
- Fin : version « premier lancement » seulement (la caméra monte jusqu'à la vue du jeu). VHS, « REC », manche 1 et retour au menu : lot 14d.
- Ces points sont listés plan par plan dans la page.

## 10. Retours 1 du propriétaire (après la fusion dans `dev`)
| Retour | Suite |
|---|---|
| Visages absents (comme les avatars du menu, `js/menu/avatar.js`) | **Lot 14b** : modèles nouveaux. |
| Plus d'animations (bras, corps) | **Lot 14b** : animations nouvelles, interdites en 14a. |
| Personnages qui dépassent de l'avion | Fait : racine plus basse (tête à 1,8 m, seules la tête et le haut des épaules dépassent du rebord), verrière moins transparente (0,45). Vraie pose assise : lot 14b. |
| On voit l'avion de la carte au crash ; celui de la cinématique rentre dedans | Fait : piste `epave` de la timeline (plan 5 : cachée jusqu'à l'impact, à 1,55 s, dans le noir). |
| Le pilote « vole » pour sortir de l'avion | Fait : il sort par le côté de l'épave (côté de l'aile arrachée, au sud), au sol, à terre, cadré serré. |
| Le camarade traverse l'avion | Fait : il sort par le même côté, au sol, se relève (`relevage`), avance puis saute sur le pilote. |
| Il manque l'animation du saut par la fenêtre | Fait : ellipse au montage (coupe de l'élan dehors à la réception dedans). Animation pour enjamber : lot 14b. |
| Construction des fenêtres trop longue | Fait : plan 11 de 9 à 5,5 s ; seules les deux dernières planches sont montrées, puis les mains. **Durée totale : 76,5 s** (au lieu de 80 s ; P8 révisé par ce retour). |
| « Trop simpliste, manque de construction » | En partie : montage (coupes, cadrages serrés, ellipses). Le fond (gestes, visages, poses) relève du lot 14b. |

**Retours 2 (29/11).** Planches : au plan 11, la fenêtre repart de zéro et chaque geste de réparation pose **deux planches** (0 → 2 → 4). C'est propre à la cinématique ; dans le jeu, une réparation pose toujours une planche.

**Épave cachée avant l'impact (retours 1).**
- L'épave du jeu est fusionnée avec tout le décor de 1942 (maillage `decor-epoque`) et avec le sol (cratère, traînée). On ne peut donc pas la masquer seule.
- `carte.js` recalcule ses triangles exacts avec les fonctions pures qui les ont produits : `objetsDeSection` et `specCratere` de `decor-epoque.js`, `craterTriangles` et `trailTriangles` de `epaves.js`. Ils sont reconnus par leur centre, au demi-unité près.
- Chaque maillage qui en contient reçoit une copie sans eux, échangée selon la piste `epave`. Mesure : 2 maillages, 576 triangles retirés (avion 260, cratère 196, traînée 120). La fumée `feu-fumee-avion` est cachée en même temps.
- Mêmes matières, donc aucun appel de dessin en plus. Rien n'est modifié dans le jeu.
- L'état est exposé par `__zsCine.getState().epave` et vérifié par le test e2e.

**Site construit.** Correctif fusionné dans `dev` par Nowyyy/Z-Survival#202. La validation du catalogue comparait le fichier à la forme `${c.id}.json`, que l'empreinte `?v=` réécrivait. La comparaison passe maintenant par une expression régulière, et un test passe `js/core/cinematique/` dans la réécriture du build.

## 11. Mesure sur les téléphones du propriétaire et décision (partie C)
| Préréglage | Images par seconde (panneau de mesure, lecture) |
|---|---|
| Moyen | 60 stables, du début à la fin |
| Élevé | 60, puis environ 35 pendant la montée finale de la caméra (plan 12 : vue large de la carte, ombres 1 024, lumières dynamiques des lampes) |

**Décision : la cinématique se joue en temps réel dans le jeu.** Le seuil proposé (30 i/s stables au préréglage Moyen) est dépassé partout. La version vidéo n'est pas nécessaire en jeu ; le mode capture du lot 14e reste prévu pour le teaser YouTube.

À suivre au lot 14d : en Élevé, la vue large du plan 12 descend à environ 35 i/s. Elle reste au-dessus du seuil ; si besoin, alléger ce seul plan (lumières des lampes ou ombres pendant la montée).

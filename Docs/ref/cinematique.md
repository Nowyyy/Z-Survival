# Cinématiques — déplacées dans un dépôt à part
Les cinématiques de Z-Survival se développent dans **`Nowyyy/Z-Survival-Cinematiques`** depuis le 29/11/2026 (décision du propriétaire, lot 14a).

- **Ce qui y est** :
  - la page des cinématiques et l'animatique du niveau 1 (76,5 s, 12 plans, temps réel) ;
  - leur logique pure (`js/core/cinematique/`), leurs données (`data/cinematique/`), leurs tests ;
  - la fiche complète (relevé, format, décisions P1 à P13, retours, mesure sur téléphone) et le bilan du lot 14a.
- **Copie figée** : le dépôt contient 114 fichiers du jeu (commit `9835cab` de `dev`), jamais modifiés là-bas. Un besoin dans un fichier du jeu se règle ici, puis par une nouvelle copie (`scripts/copie-jeu.mjs` de ce dépôt-là).
- **Ici** : rien de la cinématique, aucune entrée du journal (une entrée en v0.10 aurait fait afficher « V0.10 » par le menu à trois barres).
- **Retour dans le jeu** : le lot 14d se fera dans ce dépôt (Z-Survival). Décisions à reprendre depuis la fiche du dépôt des cinématiques :
  - déclenchement au premier « JOUER » (Histoire, monde 1), après le menu (pilier 16) ;
  - mémoire « vue » dans `zs.save.v2` (`cinematiques.vues`), jamais `zs.device.v1` ;
  - pas de lancement automatique quand la sauvegarde est verrouillée, en mode essai ou sous `?test=1` sans `store=local` ;
  - entrée « Cinématiques » dans le menu à trois barres, après Crédits ;
  - lecture en temps réel (60 i/s en Moyen sur les téléphones du propriétaire).

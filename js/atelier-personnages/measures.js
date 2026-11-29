// Caméra du jeu pour l'atelier des personnages (lot 3j), sans DOM ni Three.js. Lot 9l : les mesures (createMeasures, ZOMBIE_SLOTS), sans
// appelant depuis le retrait des sections « Mesures » au lot 9g, sont retirées (décision 13 de Docs/ref/fin-v09-audit.md).
import { gameCamera } from '../core/character-parts.js';
import { fitDistance } from '../core/viewport.js';

// Caméra du jeu à 667 × 375 (carte par défaut) : world : world.json de la carte, render : render.json, camera : camera.json.
export function gameView(world, render, camera, width = 667, height = 375) {
  const zoom = world?.zoom ?? camera?.zoom ?? 2.5;
  const distance = fitDistance(width / height, { width: world.room.width, height: world.room.height }, render.camera.tilt, render.camera.fov, render.camera.margin) / zoom;
  return gameCamera({ fov: render.camera.fov, tilt: render.camera.tilt, distance, width, height });
}

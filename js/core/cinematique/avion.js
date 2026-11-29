// Lot 14a — P-51 intact de la cinématique (Docs/ref/cinematique.md, §2). Construit à partir de modeleAvion('p51') (js/core/decor-epoque.js),
// appelée telle quelle et jamais modifiée : copie de ses pièces, sans l'aile arrachée (moignon et débris), sans l'hélice tordue ; ajouts propres à
// la cinématique : aile gauche entière (miroir de l'aile droite, comme les variantes intactes), verrière allongée vers l'arrière (siège de passager,
// modification de terrain), deux sièges, intérieur du cockpit en blocs gris « provisoire », hélice droite et disque de rotation (repère du moyeu,
// pour tourner autour de l'axe x). Triangulation reprise de decor-epoque.js SANS la coupe au sol (l'avion vole). Pur : ni Three.js ni DOM.
import { MATIERES, modeleAvion, regionUv } from '../decor-epoque.js';

export const ECHELLE_JEU = 22; // unités par mètre de l'épave du jeu (modeleAvion)
export const ECHELLE_PERSOS = 35; // unités par mètre des personnages (1,75 m ≈ 61 unités)
export const VERRIERE_ARRIERE = -1.6; // m : bout arrière de la verrière allongée (d'origine : -0,7)
export const BUDGET = Object.freeze({ exterieur: 700, cockpit: 1500 });
const RETIREES = Object.freeze(['moignon-g', 'aile-g']);
const HEXA = [[0, 3, 2, 1], [4, 5, 6, 7], [0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7]];
// Hélice droite (P-51 : 4 pales de 1,7 m, angles de l'hélice du jeu sans pliure ni coude).
const PALES = Object.freeze([20, 110, 200, 290]);
const PALE = Object.freeze({ longueur: 1.7, pied: 0.15, corde: 0.24, epaisseur: 0.05 });
const DISQUE = Object.freeze({ cotes: 16, rayon: 1.7, avance: 0.06 });
// Places (m, repère de l'avion : x vers le nez, y en haut, z à droite) : assise du pilote et du passager. Le personnage est debout (aucune
// pose assise en 14a) : sa racine est enfoncée pour que sa tête soit sous la verrière (voir RACINE_ASSIS).
const SIEGES = Object.freeze({ pilote: 0.25, arriere: -1.05 });
const ASSISE = 0.85;
const RACINE_ASSIS = -0.8; // m sous l'assise : racine d'un personnage debout (tête à 1,8 m, sous le haut de la verrière : 2,0 m) ; seules la tête et le haut des épaules dépassent du rebord (retours du propriétaire)

const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const unit = (v) => {
  const l = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / l, v[1] / l, v[2] / l];
};
const r3 = (v) => Math.round(v * 1000) / 1000;
const boite = (id, mat, group, [x0, x1], [y0, y1], [z0, z1], s) => ({
  id, mat, group, faces: HEXA,
  pts: [[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], [x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0]].map((p) => p.map((v) => v * s)),
});

// Coordonnées de texture : même règle que uvFace de decor-epoque.js (projection sur le plan le plus proche de la normale, région de l'atlas).
function uvFace(poly, n, mat, id) {
  const M = MATIERES[mat] ?? MATIERES.olive;
  const r = regionUv(M.region);
  const ax = Math.abs(n[0]);
  const ay = Math.abs(n[1]);
  const az = Math.abs(n[2]);
  let A;
  let B;
  if (ay >= ax && ay >= az) {
    A = (p) => p[0];
    B = (p) => -p[2] * Math.sign(n[1] || 1);
  } else if (ax >= az) {
    A = (p) => -p[2] * Math.sign(n[0]);
    B = (p) => p[1];
  } else {
    A = (p) => p[0] * Math.sign(n[2]);
    B = (p) => p[1];
  }
  const as = poly.map(A);
  const bs = poly.map(B);
  const a0 = Math.min(...as);
  const b0 = Math.min(...bs);
  const sa = Math.max(1e-6, Math.max(...as) - a0);
  const sb = Math.max(1e-6, Math.max(...bs) - b0);
  if (M.ajuste) return poly.map((p, i) => [r.u0 + ((as[i] - a0) / sa) * (r.u1 - r.u0), r.v0 + ((bs[i] - b0) / sb) * (r.v1 - r.v0)]);
  let h = 2166136261;
  for (const ch of String(id)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  const e = Math.max(1, M.echelle ?? 60);
  const wu = Math.min(1, sa / e);
  const wv = Math.min(1, sb / e);
  const ou = (((h >>> 0) % 997) / 997) * (1 - wu);
  const ov = (((h >>> 10) % 991) / 991) * (1 - wv);
  return poly.map((p, i) => [r.u0 + (ou + ((as[i] - a0) / sa) * wu) * (r.u1 - r.u0), r.v0 + (ov + ((bs[i] - b0) / sb) * wv) * (r.v1 - r.v0)]);
}

// Triangulation sans coupe au sol : faces orientées vers l'extérieur (centre de la pièce), plaques selon leur normale imposée.
// → [{ part, mat, group, p: [[x, y, z] × 3], n, uv }], coordonnées multipliées par k.
export function trianguler(pieces, k = 1) {
  const tris = [];
  for (const piece of pieces) {
    const centre = piece.pts.reduce((s, p) => [s[0] + p[0], s[1] + p[1], s[2] + p[2]], [0, 0, 0]).map((v) => v / piece.pts.length);
    for (const f of piece.faces) {
      let poly = f.map((i) => piece.pts[i]);
      let n = unit(cross(sub(poly[1], poly[0]), sub(poly[2], poly[0])));
      const ref = piece.plaque ?? null;
      const dehors = ref ? dot3(n, ref) : dot3(n, sub(poly.reduce((s, p) => [s[0] + p[0], s[1] + p[1], s[2] + p[2]], [0, 0, 0]).map((v) => v / poly.length), centre));
      if (dehors < 0) {
        poly = [...poly].reverse();
        n = n.map((v) => -v);
      }
      if (!poly.every((p) => p.every(Number.isFinite)) || Math.hypot(...n) < 0.5) continue;
      const uv = uvFace(poly, n, piece.mat, piece.id);
      for (let i = 1; i + 1 < poly.length; i += 1) {
        const p = [poly[0], poly[i], poly[i + 1]];
        if (Math.hypot(...cross(sub(p[1], p[0]), sub(p[2], p[0]))) < 1e-6) continue;
        tris.push({ part: piece.id, mat: piece.mat, group: piece.group, p: p.map((v) => v.map((c) => r3(c * k))), n: n.map((v) => Math.round(v * 10000) / 10000), uv: [uv[0], uv[i], uv[i + 1]].map((q) => q.map((v) => Math.round(v * 100000) / 100000)) });
      }
    }
  }
  return tris;
}

// Verrière allongée : les quatre sommets arrière (x minimal) reculent jusqu'à VERRIERE_ARRIERE, leur bas descend à 1,40 m (dessus du fuselage).
function verriereAllongee(piece, s) {
  const xMin = Math.min(...piece.pts.map((p) => p[0]));
  const arriere = (p) => Math.abs(p[0] - xMin) < 1e-6;
  const basArriere = Math.min(...piece.pts.filter(arriere).map((p) => p[1]));
  return { ...piece, pts: piece.pts.map((p) => (arriere(p) ? [VERRIERE_ARRIERE * s, Math.abs(p[1] - basArriere) < 1e-6 ? 1.4 * s : p[1], p[2]] : [...p])) };
}

// Hélice droite et disque, dans le repère du moyeu (x vers l'avant ; l'hélice tourne autour de x).
function piecesHelice(s) {
  const pieces = PALES.map((a, i) => {
    const r = a * (Math.PI / 180);
    const rad = [0, Math.sin(r), Math.cos(r)];
    const tan = [0, Math.cos(r), -Math.sin(r)];
    const pt = (dx, rr, tt) => [dx * s, (rad[1] * rr + tan[1] * tt) * s, (rad[2] * rr + tan[2] * tt) * s];
    const e = PALE.epaisseur / 2;
    const c0 = PALE.corde / 2;
    const c1 = c0 * 0.7;
    return {
      id: `pale-${i + 1}`, mat: 'acier', group: 'helice', faces: HEXA,
      pts: [pt(-e, PALE.pied, -c0), pt(e, PALE.pied, -c0), pt(e, PALE.pied, c0), pt(-e, PALE.pied, c0), pt(-e, PALE.longueur, -c1), pt(e, PALE.longueur, -c1), pt(e, PALE.longueur, c1), pt(-e, PALE.longueur, c1)],
    };
  });
  const cercle = Array.from({ length: DISQUE.cotes }, (_, i) => {
    const a = (i / DISQUE.cotes) * Math.PI * 2;
    return [DISQUE.avance * s, Math.sin(a) * DISQUE.rayon * s, Math.cos(a) * DISQUE.rayon * s];
  });
  const disque = [
    { id: 'disque-avant', mat: 'acier', group: 'disque', pts: cercle, faces: [[...cercle.keys()]], plaque: [1, 0, 0] },
    { id: 'disque-arriere', mat: 'acier', group: 'disque', pts: cercle, faces: [[...cercle.keys()]], plaque: [-1, 0, 0] },
  ];
  return { pales: pieces, disque };
}

// Intérieur du cockpit (provisoire, blocs gris) et sièges.
function piecesCockpit(s) {
  const P = 'provisoire';
  const siege = (id, x) => [
    boite(`${id}-assise`, P, 'cockpit', [x - 0.25, x + 0.25], [ASSISE - 0.08, ASSISE], [-0.24, 0.24], s),
    boite(`${id}-dossier`, P, 'cockpit', [x - 0.33, x - 0.25], [ASSISE, ASSISE + 0.62], [-0.24, 0.24], s),
  ];
  return [
    ...siege('siege-pilote', SIEGES.pilote),
    ...siege('siege-arriere', SIEGES.arriere),
    boite('tableau-de-bord', P, 'cockpit', [0.92, 0.98], [1.05, 1.5], [-0.36, 0.36], s),
    boite('manche', P, 'cockpit', [0.58, 0.63], [0.5, 1.05], [-0.025, 0.025], s),
    boite('cloison', P, 'cockpit', [-1.62, -1.58], [0.4, 1.45], [-0.4, 0.4], s),
  ];
}

// → { echelle, corps: triangles (fuselage, ailes, queue, verrière, marquages, cockpit si demandé), helice: { moyeu, pales, disque },
//     places: { pilote, arriere } (racine d'un personnage, en unités), stats }.
export function avionIntact({ echelle = ECHELLE_PERSOS, cockpit = true } = {}) {
  const { modele, echelle: s0 } = modeleAvion('p51');
  const s = s0; // les pièces de modeleAvion sont en unités du jeu (22 par mètre) : tout est construit à cette échelle puis mis à l'échelle k
  const k = (Number.isFinite(echelle) && echelle > 0 ? echelle : ECHELLE_PERSOS) / s0;
  const gardees = modele.pieces.filter((p) => !RETIREES.includes(p.id) && !p.id.startsWith('pale-')).map((p) => (p.id === 'verriere' ? verriereAllongee(p, s) : { ...p, pts: p.pts.map((q) => [...q]) }));
  const aileD = modele.pieces.find((p) => p.id === 'aile-d');
  const aileG = { id: 'aile-g', mat: aileD.mat, group: 'aile', faces: aileD.faces, pts: aileD.pts.map(([x, y, z]) => [x, y, -z]) };
  const pieces = [...gardees, aileG, ...(cockpit ? piecesCockpit(s) : [])];
  const corps = trianguler(pieces, k);
  const h = piecesHelice(s);
  const pales = trianguler(h.pales, k);
  const disque = trianguler(h.disque, k);
  const moyeu = [r3(4.7 * s * k), r3(0.8 * s * k), 0];
  const place = (x) => [r3(x * s * k), r3((ASSISE + RACINE_ASSIS) * s * k), 0];
  const nb = (g) => corps.filter((t) => t.group === g).length;
  const exterieur = corps.filter((t) => t.group !== 'cockpit').length + pales.length + disque.length;
  return {
    echelle: s0 * k,
    corps,
    helice: { moyeu, pales, disque },
    places: { pilote: place(SIEGES.pilote), arriere: place(SIEGES.arriere) },
    stats: { corps: corps.length, cockpit: nb('cockpit'), pales: pales.length, disque: disque.length, exterieur, total: corps.length + pales.length + disque.length },
  };
}

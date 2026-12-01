import type { Vec } from './geometry';

/* Rotation de la vue : la zone de travail tourne, le document ne change pas. */

/** Angle ramené entre −180 (exclu) et 180 (inclus), arrondi au centième. */
export function normalizeViewAngle(deg: number): number {
  let a = ((((deg + 180) % 360) + 360) % 360) - 180;
  if (a === -180) a = 180;
  return Math.round(a * 100) / 100 || 0;
}

/**
 * Taille du cadre (avant rotation) qui, une fois tourné de `deg` autour de son centre, recouvre
 * entièrement une zone de w × h : aucun coin vide à l'écran.
 */
export function rotatedFrame(w: number, h: number, deg: number): { w: number; h: number } {
  const r = (deg * Math.PI) / 180;
  const c = Math.abs(Math.cos(r));
  const s = Math.abs(Math.sin(r));
  return { w: w * c + h * s, h: w * s + h * c };
}

/**
 * Point du cadre non tourné (origine en haut à gauche) que l'on voit sous le point `p` de l'écran,
 * le cadre ayant son centre en `centre` et tournant de `deg` degrés dans le sens des aiguilles d'une montre.
 */
export function screenToFrame(p: Vec, centre: Vec, frame: { w: number; h: number }, deg: number): Vec {
  const r = (deg * Math.PI) / 180;
  const c = Math.cos(r);
  const s = Math.sin(r);
  const dx = p.x - centre.x;
  const dy = p.y - centre.y;
  return { x: dx * c + dy * s + frame.w / 2, y: -dx * s + dy * c + frame.h / 2 };
}

/** Comme `screenToFrame` pour un déplacement (sans centre ni origine). */
export function screenVectorToFrame(v: Vec, deg: number): Vec {
  const r = (deg * Math.PI) / 180;
  const c = Math.cos(r);
  const s = Math.sin(r);
  return { x: v.x * c + v.y * s, y: -v.x * s + v.y * c };
}

/** Position à l'écran d'un point du cadre non tourné (l'inverse de `screenToFrame`). */
export function frameToScreen(p: Vec, centre: Vec, frame: { w: number; h: number }, deg: number): Vec {
  const r = (deg * Math.PI) / 180;
  const c = Math.cos(r);
  const s = Math.sin(r);
  const dx = p.x - frame.w / 2;
  const dy = p.y - frame.h / 2;
  return { x: centre.x + dx * c - dy * s, y: centre.y + dx * s + dy * c };
}

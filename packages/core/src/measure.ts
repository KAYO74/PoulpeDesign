import type { Vec } from './geometry';

/* Mesures sur le canevas (règle) : longueur, angle et écarts entre deux points du document. */

export interface Measure {
  /** Longueur du segment, en pixels du document. */
  length: number;
  /** Angle en degrés, de −180 à 180 : 0 vers la droite, positif vers le haut (sens des mathématiques). */
  angle: number;
  dx: number;
  dy: number;
}

export function measureLine(a: Vec, b: Vec): Measure {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const raw = (Math.atan2(-dy + 0, dx) * 180) / Math.PI;
  // Évite « −0 » et les bruits d'arrondi à l'affichage.
  const angle = Math.abs(raw) < 1e-9 ? 0 : raw;
  return { length: Math.hypot(dx, dy), angle, dx, dy };
}

/** Ramène `b` sur la demi-droite la plus proche d'un multiple de `step` degrés autour de `a`. */
export function snapAngle(a: Vec, b: Vec, step = 15): Vec {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len = Math.hypot(dx, dy);
  if (len === 0) return b;
  const snapped = Math.round(Math.atan2(dy, dx) / ((step * Math.PI) / 180)) * ((step * Math.PI) / 180);
  return { x: a.x + Math.cos(snapped) * len, y: a.y + Math.sin(snapped) * len };
}

/** Texte d'une valeur de mesure : une décimale, sans « .0 » inutile. */
export function formatMeasure(v: number): string {
  const r = Math.round(v * 10) / 10;
  return String(Object.is(r, -0) ? 0 : r);
}

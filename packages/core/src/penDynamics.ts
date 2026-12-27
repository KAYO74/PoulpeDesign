/*
 * Dynamique du pinceau avec un stylet : comment la pression, l'inclinaison et le sens du trait
 * changent la taille, le flux, l'angle et la rondeur de chaque touche. Calcul pur : la souris
 * (pression 1, pas d'inclinaison) donne toujours la touche de base.
 */

/** Réglages du pinceau qui comptent ici (sous-ensemble de `BrushSettings` de l'éditeur). */
export interface PenBrush {
  /** Angle de base (degrés) et rondeur (%) de la touche. */
  angle?: number;
  roundness?: number;
  /** La pression change la taille (% , 100 par défaut) et le flux (%, 0 par défaut). */
  pressureSize?: number;
  pressureFlow?: number;
  /** Courbe de réponse de la pression, de -100 (plus dure) à 100 (plus douce). 0 : linéaire. */
  pressureCurve?: number;
  /** Taille minimale (% de la taille) à pression nulle (5 par défaut). */
  minSize?: number;
  /** D'où vient l'angle : fixe, suit le sens du trait, ou suit l'inclinaison du stylet. */
  angleMode?: 'fixed' | 'direction' | 'tilt';
  /** L'inclinaison du stylet aplatit la touche (%, 0 par défaut). */
  tiltFlatten?: number;
}

export interface PenInput {
  /** 0 à 1 ; 1 pour la souris. */
  pressure: number;
  /** Inclinaison du stylet, en degrés (-90 à 90) ; 0 sans inclinaison. */
  tiltX: number;
  tiltY: number;
  /** Sens du trait en degrés (0 = vers la droite), absent au premier point. */
  direction?: number;
}

export interface DabDynamics {
  /** Facteur de taille (0 à 1). */
  sizeK: number;
  /** Facteur de flux (0 à 1). */
  flowK: number;
  /** Angle de la touche, en degrés. */
  angle: number;
  /** Rondeur de la touche (0 à 1, 1 = ronde). */
  roundness: number;
}

const clamp = (v: number, lo: number, hi: number) => (v < lo ? lo : v > hi ? hi : v);

/** Pression ramenée par la courbe de réponse : courbe > 0, il faut moins appuyer pour un trait plein. */
export function shapePressure(pressure: number, curve = 0): number {
  const p = clamp(Number.isFinite(pressure) ? pressure : 1, 0, 1);
  if (!curve) return p;
  return p ** (2 ** (-clamp(curve, -100, 100) / 50));
}

export function dabDynamics(b: PenBrush, input: PenInput): DabDynamics {
  const shaped = shapePressure(input.pressure, b.pressureCurve);
  const ps = clamp((b.pressureSize ?? 100) / 100, 0, 1);
  const pf = clamp((b.pressureFlow ?? 0) / 100, 0, 1);
  const min = clamp((b.minSize ?? 5) / 100, 0.01, 1);
  const sizeK = Math.max(min, 1 - ps * (1 - shaped));
  const flowK = Math.max(0.02, 1 - pf * (1 - shaped));
  const tilted = input.tiltX !== 0 || input.tiltY !== 0;
  let angle = b.angle ?? 0;
  if (b.angleMode === 'direction' && input.direction !== undefined) angle += input.direction;
  else if (b.angleMode === 'tilt' && tilted) angle += (Math.atan2(input.tiltY, input.tiltX) * 180) / Math.PI;
  let roundness = Math.max(0.01, (b.roundness ?? 100) / 100);
  if (b.tiltFlatten && tilted) {
    const t = Math.min(1, Math.hypot(input.tiltX, input.tiltY) / 90);
    roundness = Math.max(0.05, roundness * (1 - (b.tiltFlatten / 100) * t * 0.9));
  }
  return { sizeK, flowK, angle, roundness };
}

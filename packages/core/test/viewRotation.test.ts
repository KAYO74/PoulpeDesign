import { describe, expect, it } from 'vitest';
import { normalizeViewAngle, frameToScreen, rotatedFrame, screenToFrame, screenVectorToFrame } from '../src';

describe('rotation de la vue', () => {
  it('ramène l’angle entre −180 et 180', () => {
    expect(normalizeViewAngle(190)).toBe(-170);
    expect(normalizeViewAngle(-190)).toBe(170);
    expect(normalizeViewAngle(360)).toBe(0);
    expect(normalizeViewAngle(180)).toBe(180);
    expect(normalizeViewAngle(-180)).toBe(180);
    expect(normalizeViewAngle(12.346)).toBe(12.35);
  });

  it('le cadre recouvre la zone, quel que soit l’angle', () => {
    expect(rotatedFrame(800, 600, 0)).toEqual({ w: 800, h: 600 });
    const q = rotatedFrame(800, 600, 90);
    expect(q.w).toBeCloseTo(600);
    expect(q.h).toBeCloseTo(800);
    const d = rotatedFrame(800, 600, 45);
    expect(d.w).toBeCloseTo((800 + 600) / Math.SQRT2);
  });

  it('un clic se retrouve dans le cadre non tourné, et inversement', () => {
    const centre = { x: 500, y: 300 };
    const frame = rotatedFrame(800, 600, 30);
    for (const deg of [0, 30, 90, -45, 180]) {
      const f = rotatedFrame(800, 600, deg);
      const local = { x: 120, y: 340 };
      const screen = frameToScreen(local, centre, f, deg);
      const back = screenToFrame(screen, centre, f, deg);
      expect(back.x).toBeCloseTo(local.x);
      expect(back.y).toBeCloseTo(local.y);
    }
    // Quart de tour : le haut du cadre (rotation à 90° horaire) se retrouve à droite de l'écran.
    const top = frameToScreen({ x: frame.w / 2, y: 0 }, centre, { w: 100, h: 100 }, 90);
    expect(top.x).toBeGreaterThan(centre.x);
  });

  it('un déplacement vers la droite de l’écran, vue à 90°, descend dans le cadre', () => {
    const v = screenVectorToFrame({ x: 10, y: 0 }, 90);
    expect(v.x).toBeCloseTo(0);
    expect(v.y).toBeCloseTo(-10);
  });
});

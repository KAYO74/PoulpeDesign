import { describe, expect, it } from 'vitest';
import { dabDynamics, shapePressure } from '../src';

const mouse = { pressure: 1, tiltX: 0, tiltY: 0 };

describe('dynamique du stylet', () => {
  it('la souris donne la touche de base', () => {
    expect(dabDynamics({}, mouse)).toEqual({ sizeK: 1, flowK: 1, angle: 0, roundness: 1 });
    expect(dabDynamics({ angle: 30, roundness: 50 }, mouse)).toMatchObject({ angle: 30, roundness: 0.5 });
  });

  it('la pression change la taille (au minimum 5 %), pas le flux par défaut', () => {
    const half = dabDynamics({}, { ...mouse, pressure: 0.5 });
    expect(half.sizeK).toBeCloseTo(0.5);
    expect(half.flowK).toBe(1);
    expect(dabDynamics({}, { ...mouse, pressure: 0 }).sizeK).toBeCloseTo(0.05);
    expect(dabDynamics({ minSize: 30 }, { ...mouse, pressure: 0 }).sizeK).toBeCloseTo(0.3);
  });

  it('la pression peut changer le flux, et la taille peut l\u2019ignorer', () => {
    const d = dabDynamics({ pressureSize: 0, pressureFlow: 100 }, { ...mouse, pressure: 0.25 });
    expect(d.sizeK).toBe(1);
    expect(d.flowK).toBeCloseTo(0.25);
  });

  it('la courbe de réponse adoucit ou durcit la pression', () => {
    expect(shapePressure(0.5, 0)).toBe(0.5);
    expect(shapePressure(0.5, 50)).toBeGreaterThan(0.7);
    expect(shapePressure(0.5, -50)).toBeLessThan(0.3);
    expect(shapePressure(0, 80)).toBe(0);
    expect(shapePressure(1, -80)).toBe(1);
    expect(shapePressure(NaN, 20)).toBe(1);
  });

  it('l\u2019angle suit le trait ou l\u2019inclinaison, la touche s\u2019aplatit en inclinant', () => {
    expect(dabDynamics({ angleMode: 'direction', angle: 10 }, { ...mouse, direction: 45 }).angle).toBe(55);
    expect(dabDynamics({ angleMode: 'direction' }, mouse).angle).toBe(0);
    expect(dabDynamics({ angleMode: 'tilt' }, { ...mouse, tiltX: 0, tiltY: 40 }).angle).toBeCloseTo(90);
    expect(dabDynamics({ angleMode: 'tilt', angle: 5 }, mouse).angle).toBe(5);
    const flat = dabDynamics({ tiltFlatten: 100 }, { ...mouse, tiltX: 60, tiltY: 0 });
    expect(flat.roundness).toBeLessThan(0.5);
    expect(dabDynamics({ tiltFlatten: 100 }, mouse).roundness).toBe(1);
  });
});

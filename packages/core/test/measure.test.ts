import { describe, expect, it } from 'vitest';
import { formatMeasure, measureLine, snapAngle } from '../src';

describe('règle', () => {
  it('longueur, écarts et angle (positif vers le haut)', () => {
    const m = measureLine({ x: 10, y: 10 }, { x: 13, y: 6 });
    expect(m.length).toBeCloseTo(5);
    expect(m.dx).toBe(3);
    expect(m.dy).toBe(-4);
    expect(m.angle).toBeCloseTo(53.13, 2);
    expect(measureLine({ x: 0, y: 0 }, { x: 5, y: 0 }).angle).toBe(0);
    expect(measureLine({ x: 0, y: 0 }, { x: -5, y: 0 }).angle).toBeCloseTo(180);
    expect(measureLine({ x: 0, y: 0 }, { x: 0, y: 5 }).angle).toBeCloseTo(-90);
  });

  it('aimante l’angle par pas de 15° sans changer la longueur', () => {
    const a = { x: 0, y: 0 };
    const b = snapAngle(a, { x: 100, y: -22 });
    const m = measureLine(a, b);
    expect(m.angle).toBeCloseTo(15, 5);
    expect(m.length).toBeCloseTo(Math.hypot(100, 22), 5);
    expect(snapAngle(a, a)).toEqual(a);
  });

  it('formate à une décimale', () => {
    expect(formatMeasure(12.34)).toBe('12.3');
    expect(formatMeasure(12)).toBe('12');
    expect(formatMeasure(-0.04)).toBe('0');
  });
});

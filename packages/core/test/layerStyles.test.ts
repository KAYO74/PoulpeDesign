import { describe, expect, it } from 'vitest';
import {
  EFFECT_TYPES,
  activeEffects,
  artboardToSvg,
  createDocument,
  createRect,
  defaultEffect,
  effectMargin,
} from '../src';

describe('styles de calque', () => {
  it('chaque type a un réglage par défaut actif, et ils sont tous listés', () => {
    for (const t of ['satin', 'colorOverlay', 'gradientOverlay', 'outline'] as const) {
      expect(EFFECT_TYPES).toContain(t);
      expect(defaultEffect(t)).toMatchObject({ type: t, enabled: true });
    }
  });

  it('le contour extérieur ou centré agrandit la zone des effets, pas le contour intérieur', () => {
    const o = (position: 'outside' | 'inside' | 'center') => ({
      ...(defaultEffect('outline') as Extract<ReturnType<typeof defaultEffect>, { type: 'outline' }>),
      width: 20,
      position,
    });
    expect(effectMargin([o('outside')])).toBe(22);
    expect(effectMargin([o('center')])).toBe(22);
    expect(effectMargin([o('inside')])).toBe(2);
  });

  it('activeEffects garde les styles actifs, dans l’ordre', () => {
    const rect = createRect({ x: 0, y: 0, width: 10, height: 10 });
    rect.effects = [
      { ...defaultEffect('outline'), enabled: false },
      defaultEffect('colorOverlay'),
      defaultEffect('satin'),
    ];
    expect(activeEffects(rect).map((e) => e.type)).toEqual(['satin', 'colorOverlay']);
  });

  it('l’export SVG traduit contour, satin et couleur en filtre', () => {
    const doc = createDocument({ width: 100, height: 100 });
    const rect = createRect({ x: 10, y: 10, width: 50, height: 50 });
    rect.effects = [defaultEffect('outline'), defaultEffect('satin'), defaultEffect('colorOverlay')];
    doc.artboards[0].children.push(rect);
    const svg = artboardToSvg(doc, doc.artboards[0]);
    expect(svg).toContain('feMorphology');
    expect(svg).toContain('operator="dilate"');
    expect(svg).toContain('operator="xor"');
    // Contour intérieur : érosion seulement.
    rect.effects = [{ ...defaultEffect('outline'), position: 'inside' } as never];
    const inner = artboardToSvg(doc, doc.artboards[0]);
    expect(inner).toContain('operator="erode"');
    expect(inner).not.toContain('operator="dilate"');
  });
});

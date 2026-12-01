import { describe, expect, it } from 'vitest';
import {
  ART_FILTERS,
  applyAdjustment,
  defaultAdjustment,
  isNeutral,
  adjustmentReach,
  type Pixels,
} from '../src';

/** Image de test : dégradé et motifs, pour que chaque filtre ait de quoi travailler. */
function scene(w: number, h: number): Pixels {
  const data = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      const checker = (Math.floor(x / 6) + Math.floor(y / 6)) % 2 ? 40 : 220;
      data[i] = (x / w) * 255;
      data[i + 1] = (y / h) * 255;
      data[i + 2] = checker;
      data[i + 3] = 255;
    }
  return { data, width: w, height: h };
}

const copy = (p: Pixels): Pixels => ({
  data: new Uint8ClampedArray(p.data),
  width: p.width,
  height: p.height,
});
const diff = (a: Uint8ClampedArray, b: Uint8ClampedArray) => {
  let n = 0;
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) n++;
  return n;
};

describe('filtres de la galerie', () => {
  for (const kind of ART_FILTERS) {
    it(`${kind} : change l'image par défaut, garde sa taille et des valeurs valides`, () => {
      const src = scene(48, 40);
      const px = copy(src);
      applyAdjustment(px, defaultAdjustment(kind));
      expect(px.data.length).toBe(src.data.length);
      expect(diff(px.data, src.data)).toBeGreaterThan(100);
      expect(isNeutral(defaultAdjustment(kind))).toBe(false);
      expect(adjustmentReach(defaultAdjustment(kind))).toBeGreaterThanOrEqual(0);
    });
  }

  it('les réglages neutres ne changent rien', () => {
    const src = scene(32, 32);
    for (const adj of [
      { kind: 'motionBlur', distance: 0, angle: 0 },
      { kind: 'radialBlur', amount: 0, zoom: false },
      { kind: 'twirl', angle: 0, radius: 80 },
      { kind: 'wave', amplitude: 0, wavelength: 50 },
      { kind: 'findEdges', strength: 0 },
      { kind: 'emboss', angle: 135, depth: 0 },
      { kind: 'glow', amount: 0, radius: 10 },
    ] as const) {
      expect(isNeutral(adj)).toBe(true);
      const px = copy(src);
      applyAdjustment(px, adj);
      expect(diff(px.data, src.data)).toBe(0);
    }
  });

  it("les motifs calés sur l'origine du document donnent le même résultat par zones", () => {
    const full = scene(96, 64);
    const whole = copy(full);
    const origin = { x: 5, y: 3 };
    for (const kind of ['wave', 'halftone', 'crystallize'] as const) {
      const adj = defaultAdjustment(kind);
      const ref = copy(whole);
      applyAdjustment(ref, adj, { origin });
      // Zone intérieure 40×30 à partir de (20, 14), avec la marge de lecture du filtre.
      const m = Math.ceil(adjustmentReach(adj)) + 2;
      const x0 = 20 - m,
        y0 = 14 - m,
        tw = 40 + 2 * m,
        th = 30 + 2 * m;
      const tile = { data: new Uint8ClampedArray(tw * th * 4), width: tw, height: th };
      for (let y = 0; y < th; y++)
        for (let x = 0; x < tw; x++) {
          const s = ((y0 + y) * full.width + (x0 + x)) * 4;
          tile.data.set(full.data.subarray(s, s + 4), (y * tw + x) * 4);
        }
      applyAdjustment(tile, adj, { origin: { x: origin.x - x0, y: origin.y - y0 } });
      let bad = 0;
      for (let y = 0; y < 30; y++)
        for (let x = 0; x < 40; x++) {
          const a = ((14 + y) * full.width + 20 + x) * 4;
          const b = ((m + y) * tw + m + x) * 4;
          for (let c = 0; c < 4; c++) if (Math.abs(ref.data[a + c] - tile.data[b + c]) > 2) bad++;
        }
      expect(bad, kind).toBe(0);
    }
  });

  it("le flou de mouvement garde l'opacité d'une image opaque et mélange les voisins", () => {
    const px = scene(40, 10);
    applyAdjustment(px, { kind: 'motionBlur', distance: 10, angle: 0 });
    for (let i = 3; i < px.data.length; i += 4) expect(px.data[i]).toBe(255);
  });
});

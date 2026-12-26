import { gaussianBlurred, luma, type AdjustOptions, type Pixels } from './adjust';

/*
 * Filtres artistiques de la galerie : flou de mouvement, flou radial, torsion, vague, peinture à
 * l'huile, contours, relief, trames, cristaux, halo. Chacun agit sur les pixels de l'image (en
 * place) ; les tailles sont en pixels du document (× `scale` pour ceux de l'image), et les motifs
 * qui dépendent de la position se calent sur l'origine du document (`origin`) pour que l'aperçu
 * par zones donne le même résultat que l'image entière.
 */

export const ART_FILTERS = [
  'motionBlur',
  'radialBlur',
  'twirl',
  'wave',
  'oilPaint',
  'findEdges',
  'emboss',
  'halftone',
  'crystallize',
  'glow',
] as const;

export type ArtFilterKind = (typeof ART_FILTERS)[number];

export type ArtFilter =
  | { kind: 'motionBlur'; distance: number; angle: number }
  | { kind: 'radialBlur'; amount: number; zoom: boolean }
  | { kind: 'twirl'; angle: number; radius: number }
  | { kind: 'wave'; amplitude: number; wavelength: number }
  | { kind: 'oilPaint'; radius: number; levels: number }
  | { kind: 'findEdges'; strength: number }
  | { kind: 'emboss'; angle: number; depth: number }
  | { kind: 'halftone'; size: number }
  | { kind: 'crystallize'; size: number }
  | { kind: 'glow'; amount: number; radius: number };

export function isArtFilter(a: { kind: string }): a is ArtFilter {
  return (ART_FILTERS as readonly string[]).includes(a.kind);
}

export function defaultArtFilter(kind: ArtFilterKind): ArtFilter {
  switch (kind) {
    case 'motionBlur':
      return { kind, distance: 30, angle: 0 };
    case 'radialBlur':
      return { kind, amount: 30, zoom: false };
    case 'twirl':
      return { kind, angle: 200, radius: 80 };
    case 'wave':
      return { kind, amplitude: 12, wavelength: 80 };
    case 'oilPaint':
      return { kind, radius: 4, levels: 20 };
    case 'findEdges':
      return { kind, strength: 100 };
    case 'emboss':
      return { kind, angle: 135, depth: 100 };
    case 'halftone':
      return { kind, size: 10 };
    case 'crystallize':
      return { kind, size: 24 };
    case 'glow':
      return { kind, amount: 60, radius: 20 };
  }
}

/** Marge (pixels du document) que le filtre lit autour de chaque pixel. */
export function artFilterReach(f: ArtFilter): number {
  switch (f.kind) {
    case 'motionBlur':
      return f.distance;
    case 'radialBlur':
      return 160;
    case 'twirl':
      return 400;
    case 'wave':
      return f.amplitude * 2;
    case 'oilPaint':
      return f.radius;
    case 'findEdges':
    case 'emboss':
      return 2;
    case 'halftone':
    case 'crystallize':
      return f.size * 2;
    case 'glow':
      return f.radius * 3;
  }
}

/** Réglage neutre : le filtre ne change rien. */
export function artFilterIsNeutral(f: ArtFilter): boolean {
  switch (f.kind) {
    case 'motionBlur':
      return f.distance <= 0;
    case 'radialBlur':
      return f.amount <= 0;
    case 'twirl':
      return f.angle === 0;
    case 'wave':
      return f.amplitude <= 0;
    case 'findEdges':
      return f.strength <= 0;
    case 'emboss':
      return f.depth <= 0;
    case 'glow':
      return f.amount <= 0;
    default:
      return false;
  }
}

const clamp = (v: number, lo: number, hi: number) => (v < lo ? lo : v > hi ? hi : v);

/** Échantillon bilinéaire (alpha prémultiplié) de `src` en (x, y) dans `out` (4 valeurs), bords répétés. */
function sample(src: Uint8ClampedArray, w: number, h: number, x: number, y: number, out: number[]): void {
  let fx = x - 0.5,
    fy = y - 0.5;
  fx = fx < 0 ? 0 : fx > w - 1 ? w - 1 : fx;
  fy = fy < 0 ? 0 : fy > h - 1 ? h - 1 : fy;
  const x0 = fx | 0,
    y0 = fy | 0;
  const x1 = x0 + 1 < w ? x0 + 1 : w - 1,
    y1 = y0 + 1 < h ? y0 + 1 : h - 1;
  const ax = fx - x0,
    ay = fy - y0;
  const i00 = (y0 * w + x0) * 4,
    i10 = (y0 * w + x1) * 4,
    i01 = (y1 * w + x0) * 4,
    i11 = (y1 * w + x1) * 4;
  const k00 = (1 - ax) * (1 - ay),
    k10 = ax * (1 - ay),
    k01 = (1 - ax) * ay,
    k11 = ax * ay;
  const a00 = src[i00 + 3] * k00,
    a10 = src[i10 + 3] * k10,
    a01 = src[i01 + 3] * k01,
    a11 = src[i11 + 3] * k11;
  const a = a00 + a10 + a01 + a11;
  if (a > 0) {
    out[0] = (src[i00] * a00 + src[i10] * a10 + src[i01] * a01 + src[i11] * a11) / a;
    out[1] = (src[i00 + 1] * a00 + src[i10 + 1] * a10 + src[i01 + 1] * a01 + src[i11 + 1] * a11) / a;
    out[2] = (src[i00 + 2] * a00 + src[i10 + 2] * a10 + src[i01 + 2] * a01 + src[i11 + 2] * a11) / a;
  } else out[0] = out[1] = out[2] = 0;
  out[3] = a;
}

/**
 * Comme `sample`, mais ajoute les sommes pondérées (alpha prémultiplié) à `acc` au lieu de les
 * ramener à une couleur : pour les flous, qui font la moyenne de nombreux échantillons, cela évite
 * une division et des allocations par échantillon (le même résultat, bien plus vite).
 */
function accumulate(
  src: Uint8ClampedArray,
  w: number,
  h: number,
  x: number,
  y: number,
  acc: Float64Array,
): void {
  let fx = x - 0.5,
    fy = y - 0.5;
  fx = fx < 0 ? 0 : fx > w - 1 ? w - 1 : fx;
  fy = fy < 0 ? 0 : fy > h - 1 ? h - 1 : fy;
  const x0 = fx | 0,
    y0 = fy | 0;
  const x1 = x0 + 1 < w ? x0 + 1 : w - 1,
    y1 = y0 + 1 < h ? y0 + 1 : h - 1;
  const ax = fx - x0,
    ay = fy - y0;
  const i00 = (y0 * w + x0) * 4,
    i10 = (y0 * w + x1) * 4,
    i01 = (y1 * w + x0) * 4,
    i11 = (y1 * w + x1) * 4;
  const k00 = (1 - ax) * (1 - ay),
    k10 = ax * (1 - ay),
    k01 = (1 - ax) * ay,
    k11 = ax * ay;
  const a00 = src[i00 + 3] * k00,
    a10 = src[i10 + 3] * k10,
    a01 = src[i01 + 3] * k01,
    a11 = src[i11 + 3] * k11;
  acc[0] += src[i00] * a00 + src[i10] * a10 + src[i01] * a01 + src[i11] * a11;
  acc[1] += src[i00 + 1] * a00 + src[i10 + 1] * a10 + src[i01 + 1] * a01 + src[i11 + 1] * a11;
  acc[2] += src[i00 + 2] * a00 + src[i10 + 2] * a10 + src[i01 + 2] * a01 + src[i11 + 2] * a11;
  acc[3] += a00 + a10 + a01 + a11;
}

function put(data: Uint8ClampedArray, i: number, p: number[]): void {
  data[i] = p[0];
  data[i + 1] = p[1];
  data[i + 2] = p[2];
  data[i + 3] = p[3];
}

/** Cadre de référence (le plan de travail, ou l'image entière). */
function frameOf(px: Pixels, opts: AdjustOptions) {
  return opts.frame ?? { x: 0, y: 0, width: px.width, height: px.height };
}

export function applyArtFilter(px: Pixels, f: ArtFilter, opts: AdjustOptions = {}): void {
  const { data, width: w, height: h } = px;
  if (w * h === 0 || artFilterIsNeutral(f)) return;
  const scale = opts.scale ?? 1;
  // Origine du document, en pixels de l'image : les motifs s'y calent.
  const ox = opts.origin?.x ?? 0,
    oy = opts.origin?.y ?? 0;
  const src = new Uint8ClampedArray(data);
  const p = [0, 0, 0, 0];
  const acc = new Float64Array(4);
  switch (f.kind) {
    case 'motionBlur': {
      const len = Math.max(1, f.distance * scale);
      const steps = clamp(Math.round(len), 1, 96);
      const a = (f.angle * Math.PI) / 180;
      const dx = Math.cos(a) * len,
        dy = -Math.sin(a) * len;
      for (let y = 0; y < h; y++)
        for (let x = 0; x < w; x++) {
          acc.fill(0);
          for (let s = 0; s < steps; s++) {
            const t = steps === 1 ? 0 : s / (steps - 1) - 0.5;
            accumulate(src, w, h, x + 0.5 + dx * t, y + 0.5 + dy * t, acc);
          }
          const i = (y * w + x) * 4;
          const al = acc[3];
          if (al > 0) {
            data[i] = acc[0] / al;
            data[i + 1] = acc[1] / al;
            data[i + 2] = acc[2] / al;
          }
          data[i + 3] = al / steps;
        }
      return;
    }
    case 'radialBlur': {
      const fr = frameOf(px, opts);
      const cx = fr.x + fr.width / 2,
        cy = fr.y + fr.height / 2;
      const steps = 20;
      const k = (f.amount / 100) * 0.5;
      for (let y = 0; y < h; y++)
        for (let x = 0; x < w; x++) {
          const vx = x + 0.5 - cx,
            vy = y + 0.5 - cy;
          acc.fill(0);
          for (let s = 0; s < steps; s++) {
            const t = (s / (steps - 1) - 0.5) * k;
            let sx: number, sy: number;
            if (f.zoom) {
              sx = cx + vx * (1 + t);
              sy = cy + vy * (1 + t);
            } else {
              const c = Math.cos(t),
                sn = Math.sin(t);
              sx = cx + vx * c - vy * sn;
              sy = cy + vx * sn + vy * c;
            }
            accumulate(src, w, h, sx, sy, acc);
          }
          const i = (y * w + x) * 4;
          const al = acc[3];
          if (al > 0) {
            data[i] = acc[0] / al;
            data[i + 1] = acc[1] / al;
            data[i + 2] = acc[2] / al;
          }
          data[i + 3] = al / steps;
        }
      return;
    }
    case 'twirl': {
      const fr = frameOf(px, opts);
      const cx = fr.x + fr.width / 2,
        cy = fr.y + fr.height / 2;
      const rad = Math.max(1, (f.radius / 100) * (Math.min(fr.width, fr.height) / 2));
      const ang = (f.angle * Math.PI) / 180;
      for (let y = 0; y < h; y++)
        for (let x = 0; x < w; x++) {
          const vx = x + 0.5 - cx,
            vy = y + 0.5 - cy;
          const d = Math.hypot(vx, vy);
          if (d >= rad) continue;
          const t = 1 - d / rad;
          const a = ang * t * t;
          const c = Math.cos(a),
            s = Math.sin(a);
          sample(src, w, h, cx + vx * c - vy * s, cy + vx * s + vy * c, p);
          put(data, (y * w + x) * 4, p);
        }
      return;
    }
    case 'wave': {
      const amp = f.amplitude * scale;
      const wl = Math.max(2, f.wavelength * scale);
      const k = (Math.PI * 2) / wl;
      for (let y = 0; y < h; y++)
        for (let x = 0; x < w; x++) {
          const ax = x - ox,
            ay = y - oy;
          sample(src, w, h, x + 0.5 + amp * Math.sin(ay * k), y + 0.5 + amp * Math.sin(ax * k), p);
          put(data, (y * w + x) * 4, p);
        }
      return;
    }
    case 'oilPaint': {
      const r = clamp(Math.round(f.radius * scale), 1, 12);
      const levels = clamp(Math.round(f.levels), 2, 64);
      const count = new Uint16Array(levels);
      const sr = new Float32Array(levels),
        sg = new Float32Array(levels),
        sb = new Float32Array(levels);
      for (let y = 0; y < h; y++)
        for (let x = 0; x < w; x++) {
          count.fill(0);
          sr.fill(0);
          sg.fill(0);
          sb.fill(0);
          const y0 = Math.max(0, y - r),
            y1 = Math.min(h - 1, y + r),
            x0 = Math.max(0, x - r),
            x1 = Math.min(w - 1, x + r);
          for (let yy = y0; yy <= y1; yy++)
            for (let xx = x0; xx <= x1; xx++) {
              const i = (yy * w + xx) * 4;
              const v = Math.min(
                levels - 1,
                Math.floor((luma(src[i], src[i + 1], src[i + 2]) / 256) * levels),
              );
              count[v]++;
              sr[v] += src[i];
              sg[v] += src[i + 1];
              sb[v] += src[i + 2];
            }
          let best = 0;
          for (let v = 1; v < levels; v++) if (count[v] > count[best]) best = v;
          const o = (y * w + x) * 4;
          const c = count[best] || 1;
          data[o] = sr[best] / c;
          data[o + 1] = sg[best] / c;
          data[o + 2] = sb[best] / c;
        }
      return;
    }
    case 'findEdges': {
      const k = f.strength / 100;
      const L = (x: number, y: number) => {
        const i = (clamp(y, 0, h - 1) * w + clamp(x, 0, w - 1)) * 4;
        return luma(src[i], src[i + 1], src[i + 2]);
      };
      for (let y = 0; y < h; y++)
        for (let x = 0; x < w; x++) {
          const gx =
            -L(x - 1, y - 1) -
            2 * L(x - 1, y) -
            L(x - 1, y + 1) +
            L(x + 1, y - 1) +
            2 * L(x + 1, y) +
            L(x + 1, y + 1);
          const gy =
            -L(x - 1, y - 1) -
            2 * L(x, y - 1) -
            L(x + 1, y - 1) +
            L(x - 1, y + 1) +
            2 * L(x, y + 1) +
            L(x + 1, y + 1);
          const e = clamp(255 - Math.hypot(gx, gy), 0, 255);
          const i = (y * w + x) * 4;
          data[i] = src[i] + (e - src[i]) * k;
          data[i + 1] = src[i + 1] + (e - src[i + 1]) * k;
          data[i + 2] = src[i + 2] + (e - src[i + 2]) * k;
        }
      return;
    }
    case 'emboss': {
      const a = (f.angle * Math.PI) / 180;
      const dx = Math.cos(a),
        dy = -Math.sin(a);
      const k = f.depth / 100;
      const L = (x: number, y: number) => {
        const i = (clamp(Math.round(y), 0, h - 1) * w + clamp(Math.round(x), 0, w - 1)) * 4;
        return luma(src[i], src[i + 1], src[i + 2]);
      };
      for (let y = 0; y < h; y++)
        for (let x = 0; x < w; x++) {
          const v = clamp(128 + (L(x + dx, y + dy) - L(x - dx, y - dy)) * k, 0, 255);
          const i = (y * w + x) * 4;
          data[i] = data[i + 1] = data[i + 2] = v;
        }
      return;
    }
    case 'halftone': {
      const s = Math.max(3, f.size * scale);
      const half = s / 2;
      for (let y = 0; y < h; y++)
        for (let x = 0; x < w; x++) {
          const gx = x - ox,
            gy = y - oy;
          const cx = (Math.floor(gx / s) + 0.5) * s + ox,
            cy = (Math.floor(gy / s) + 0.5) * s + oy;
          const ci = (clamp(Math.floor(cy), 0, h - 1) * w + clamp(Math.floor(cx), 0, w - 1)) * 4;
          const dark = 1 - luma(src[ci], src[ci + 1], src[ci + 2]) / 255;
          const rad = Math.sqrt(dark) * half * 1.15;
          const d = Math.hypot(x + 0.5 - cx, y + 0.5 - cy);
          const cover = clamp(rad - d + 0.5, 0, 1);
          const i = (y * w + x) * 4;
          const v = 255 * (1 - cover);
          data[i] = data[i + 1] = data[i + 2] = v;
        }
      return;
    }
    case 'crystallize': {
      const s = Math.max(3, f.size * scale);
      // Un point par case de la grille, décalé de façon fixe : la cellule d'un pixel est celle du point le plus proche.
      const seed = (cx: number, cy: number): [number, number] => {
        const hsh = Math.sin(cx * 127.1 + cy * 311.7) * 43758.5453;
        const hs2 = Math.sin(cx * 269.5 + cy * 183.3) * 43758.5453;
        return [
          (cx + 0.15 + 0.7 * (hsh - Math.floor(hsh))) * s,
          (cy + 0.15 + 0.7 * (hs2 - Math.floor(hs2))) * s,
        ];
      };
      for (let y = 0; y < h; y++)
        for (let x = 0; x < w; x++) {
          const gx = x - ox,
            gy = y - oy;
          const bx = Math.floor(gx / s),
            by = Math.floor(gy / s);
          let best = Infinity,
            sx = 0,
            sy = 0;
          for (let j = -1; j <= 1; j++)
            for (let i = -1; i <= 1; i++) {
              const [px2, py2] = seed(bx + i, by + j);
              const d = (px2 - gx) ** 2 + (py2 - gy) ** 2;
              if (d < best) {
                best = d;
                sx = px2;
                sy = py2;
              }
            }
          const ci = (clamp(Math.floor(sy + oy), 0, h - 1) * w + clamp(Math.floor(sx + ox), 0, w - 1)) * 4;
          const i = (y * w + x) * 4;
          data[i] = src[ci];
          data[i + 1] = src[ci + 1];
          data[i + 2] = src[ci + 2];
        }
      return;
    }
    case 'glow': {
      const blurred = gaussianBlurred({ data: src, width: w, height: h }, (f.radius * scale) / 2);
      const k = f.amount / 100;
      for (let i = 0; i < data.length; i += 4)
        for (let c = 0; c < 3; c++) {
          const a = src[i + c] / 255,
            b = (blurred[i + c] / 255) * k;
          data[i + c] = 255 * (1 - (1 - a) * (1 - b));
        }
      return;
    }
  }
}

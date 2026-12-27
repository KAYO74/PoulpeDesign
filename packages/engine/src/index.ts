import {
  parseColor,
  sampleStops,
  setAdjustmentEngine,
  type AdjustOptions,
  type Adjustment,
  type Pixels,
  type SeamSession,
} from '@poulpe/core';

/*
 * Moteur Rust de Poulpe Design (crates/poulpe-engine), compilé en WebAssembly.
 *
 * Il calcule les réglages d'image et les filtres à la place du code TypeScript, avec exactement
 * le même résultat, plus vite. Il tourne dans la page (navigateur et vue web de l'appli de
 * bureau), sans aller-retour avec le reste de l'appli : le rendu peut donc l'appeler image par
 * image. Tant qu'il n'est pas chargé, ou si un calcul échoue, le code TypeScript prend le relais.
 */

interface Exports {
  memory: WebAssembly.Memory;
  alloc(len: number): number;
  dealloc(ptr: number, len: number): void;
  apply(px: number, len: number, w: number, h: number, json: number, jsonLen: number): number;
  blur(px: number, len: number, w: number, h: number, sigma: number): number;
  heal?(dest: number, src: number, len: number, w: number, h: number, sigma: number): number;
  refine?(
    px: number,
    len: number,
    w: number,
    h: number,
    adjust: number,
    smooth: number,
    feather: number,
  ): number;
  proof?(px: number, len: number, lut: number, lutLen: number, grid: number): number;
  seam_begin?(px: number, w: number, h: number, protect: number): number;
  seam_next?(count: number, h: number, out: number): number;
  seam_end?(): void;
  ncc_scan?(
    a: number,
    aw: number,
    ah: number,
    b: number,
    bw: number,
    bh: number,
    x0: number,
    y0: number,
    nx: number,
    ny: number,
    out: number,
  ): number;
  version(): number;
}

let wasm: Exports | null = null;

/** Zone de travail réservée dans la mémoire du moteur, agrandie au besoin. */
const scratch = { ptr: 0, len: 0 };
const text = { ptr: 0, len: 0 };
const aux = { ptr: 0, len: 0 };

function reserve(zone: { ptr: number; len: number }, len: number): number {
  if (zone.len < len) {
    if (zone.len) wasm!.dealloc(zone.ptr, zone.len);
    zone.len = Math.max(len, zone.len * 2);
    zone.ptr = wasm!.alloc(zone.len);
  }
  return zone.ptr;
}

/** Temps passé dans le moteur, pour la fenêtre Diagnostic. */
const stats = { calls: 0, ms: 0, fallbacks: 0, pixels: 0 };

export interface EngineStats {
  /** Moteur Rust chargé et utilisé. */
  active: boolean;
  version: string | null;
  calls: number;
  /** Durée moyenne d'un calcul, en millisecondes. */
  meanMs: number;
  /** Calculs refusés par le moteur et faits en TypeScript. */
  fallbacks: number;
  /** Mémoire du moteur, en Mo. */
  memoryMb: number;
}

export function engineStats(): EngineStats {
  const v = wasm?.version();
  return {
    active: !!wasm,
    version: v ? `${Math.floor(v / 10000)}.${Math.floor(v / 100) % 100}.${v % 100}` : null,
    calls: stats.calls,
    meanMs: stats.calls ? stats.ms / stats.calls : 0,
    fallbacks: stats.fallbacks,
    memoryMb: wasm ? wasm.memory.buffer.byteLength / 1048576 : 0,
  };
}

/** Le réglage tel que le moteur le comprend : les couleurs du document sont converties en nombres. */
export function engineAdjustment(adj: Adjustment): Record<string, unknown> {
  switch (adj.kind) {
    case 'photoFilter': {
      const c = parseColor(adj.color);
      return { kind: adj.kind, rgb: [c.r, c.g, c.b], density: adj.density };
    }
    case 'gradientMap': {
      const gradient: number[] = new Array(768);
      for (let i = 0; i < 256; i++) {
        const col = parseColor(sampleStops(adj.stops, i / 255));
        gradient[i * 3] = col.r;
        gradient[i * 3 + 1] = col.g;
        gradient[i * 3 + 2] = col.b;
      }
      return { kind: adj.kind, gradient };
    }
    default:
      return adj as unknown as Record<string, unknown>;
  }
}

/** Le moteur a planté (mémoire épuisée) : on le débranche, le TypeScript prend le relais. */
function crash(e: unknown): false {
  console.warn('Moteur Rust débranché :', e);
  stopEngine();
  return false;
}

function run(px: Pixels, call: (ptr: number, len: number) => number): boolean {
  if (!wasm) return false;
  const t0 = performance.now();
  try {
    const len = px.data.length;
    const ptr = reserve(scratch, len);
    new Uint8Array(wasm.memory.buffer, ptr, len).set(px.data);
    const status = call(ptr, len);
    if (status !== 0) {
      stats.fallbacks++;
      return false;
    }
    px.data.set(new Uint8Array(wasm.memory.buffer, ptr, len));
  } catch (e) {
    return crash(e);
  }
  stats.calls++;
  stats.pixels += px.width * px.height;
  stats.ms += performance.now() - t0;
  return true;
}

const encoder = new TextEncoder();

/*
 * Réglages confiés au moteur WebAssembly : ceux où il est nettement plus rapide (mesuré sur une
 * photo de 12 Mpx : flous 3 fois plus rapides, teinte et seuil 2 fois). Pour les réglages
 * simples (une table par canal), le moteur JavaScript du navigateur est déjà aussi rapide, et
 * la copie des pixels vers le moteur coûterait plus qu'elle ne rapporte.
 */
const WASM_KINDS = new Set<Adjustment['kind']>([
  'gaussianBlur',
  'unsharpMask',
  'clarity',
  'denoise',
  'develop',
  'hsl',
  'threshold',
]);

/** Le moteur WebAssembly prend-il ce réglage en charge ? */
export function engineHandles(kind: Adjustment['kind']): boolean {
  return WASM_KINDS.has(kind);
}

/** Applique un réglage avec le moteur Rust. Faux si le moteur n'est pas là (rien n'est modifié). */
export function engineApply(px: Pixels, adj: Adjustment, opts: AdjustOptions = {}): boolean {
  if (!wasm || !WASM_KINDS.has(adj.kind)) return false;
  return engineApplyAny(px, adj, opts);
}

/** Comme `engineApply`, pour n'importe quel réglage (tests, comparaisons). */
export function engineApplyAny(px: Pixels, adj: Adjustment, opts: AdjustOptions = {}): boolean {
  if (!wasm) return false;
  const options = {
    scale: opts.scale ?? 1,
    origin: opts.origin ? [opts.origin.x, opts.origin.y] : [0, 0],
    frame: opts.frame ? [opts.frame.x, opts.frame.y, opts.frame.width, opts.frame.height] : null,
  };
  const json = encoder.encode(JSON.stringify({ adjustment: engineAdjustment(adj), options }));
  return run(px, (ptr, len) => {
    const j = reserve(text, json.length);
    new Uint8Array(wasm!.memory.buffer, j, json.length).set(json);
    return wasm!.apply(ptr, len, px.width, px.height, j, json.length);
  });
}

/** Flou gaussien (sur place) avec le moteur Rust. */
export function engineBlur(px: Pixels, sigma: number): boolean {
  return run(px, (ptr, len) => wasm!.blur(ptr, len, px.width, px.height, sigma));
}

/** Affinage d'un masque de sélection (sur place) avec le moteur Rust : faux si le moteur n'est pas là ou trop ancien. */
export function engineRefine(px: Pixels, o: { adjust: number; smooth: number; feather: number }): boolean {
  if (!wasm?.refine) return false;
  return run(px, (ptr, len) => wasm!.refine!(ptr, len, px.width, px.height, o.adjust, o.smooth, o.feather));
}

/** Correcteur avec le moteur Rust : null si le moteur n'est pas là ou trop ancien. */
export function engineHeal(dest: Pixels, src: Pixels, sigma: number): Uint8ClampedArray | null {
  if (!wasm?.heal || src.data.length !== dest.data.length) return null;
  const out = { data: new Uint8ClampedArray(dest.data), width: dest.width, height: dest.height };
  const ok = run(out, (ptr, len) => {
    const s = reserve(aux, len);
    new Uint8Array(wasm!.memory.buffer, s, len).set(src.data);
    return wasm!.heal!(ptr, s, len, dest.width, dest.height, sigma);
  });
  return ok ? out.data : null;
}

/** Notes de recalage du panorama avec le moteur Rust : null si le moteur n'est pas là ou trop ancien. */
export function engineNccScan(
  a: Float32Array,
  aw: number,
  ah: number,
  b: Float32Array,
  bw: number,
  bh: number,
  x0: number,
  y0: number,
  nx: number,
  ny: number,
): Float64Array | null {
  if (!wasm?.ncc_scan) return null;
  const sizes = [a.byteLength, b.byteLength, nx * ny * 8];
  const ptrs = sizes.map((n) => wasm!.alloc(n));
  try {
    // Les trois zones sont réservées d'abord : la mémoire peut grandir (et changer de tampon) à chaque réservation.
    new Float32Array(wasm.memory.buffer, ptrs[0], a.length).set(a);
    new Float32Array(wasm.memory.buffer, ptrs[1], b.length).set(b);
    if (wasm.ncc_scan(ptrs[0], aw, ah, ptrs[1], bw, bh, x0, y0, nx, ny, ptrs[2]) !== 0) {
      stats.fallbacks++;
      return null;
    }
    return new Float64Array(new Float64Array(wasm.memory.buffer, ptrs[2], nx * ny));
  } catch (e) {
    crash(e);
    return null;
  } finally {
    if (wasm) ptrs.forEach((p, i) => wasm!.dealloc(p, sizes[i]));
  }
}

/** Recherche des coutures de l'échelle selon le contenu avec le moteur Rust : null s'il n'est pas là ou trop ancien. */
export function engineCarve(
  data: Uint8ClampedArray,
  w: number,
  h: number,
  protect?: Uint8Array,
): SeamSession | null {
  if (!wasm?.seam_begin || !wasm.seam_next || !wasm.seam_end) return null;
  const px = wasm.alloc(data.length);
  const pp = protect ? wasm.alloc(protect.length) : 0;
  try {
    new Uint8Array(wasm.memory.buffer, px, data.length).set(data);
    if (protect) new Uint8Array(wasm.memory.buffer, pp, protect.length).set(protect);
    if (wasm.seam_begin(px, w, h, pp) !== 0) return null;
  } catch (e) {
    crash(e);
    return null;
  } finally {
    // Le moteur a gardé sa propre copie.
    if (wasm) {
      wasm.dealloc(px, data.length);
      if (protect) wasm.dealloc(pp, protect.length);
    }
  }
  return {
    next(count) {
      if (!wasm?.seam_next) throw new Error('moteur arrêté');
      const bytes = count * h * 4;
      const out = wasm.alloc(bytes);
      try {
        const n = wasm.seam_next(count, h, out);
        if (n < 0) throw new Error('pas de recherche en cours');
        const all = new Int32Array(new Int32Array(wasm.memory.buffer, out, n * h));
        return Array.from({ length: n }, (_, i) => all.subarray(i * h, (i + 1) * h));
      } finally {
        wasm?.dealloc(out, bytes);
      }
    },
    end() {
      wasm?.seam_end?.();
    },
  };
}

/** Épreuvage CMJN (sur place) avec le moteur Rust : faux si le moteur n'est pas là ou trop ancien. */
export function engineProof(data: Uint8ClampedArray, lut: Float32Array, grid: number): boolean {
  if (!wasm?.proof) return false;
  const px = { data, width: data.length / 4, height: 1 };
  return run(px, (ptr, len) => {
    const l = reserve(aux, lut.byteLength);
    if (l % 4) return 2;
    new Float32Array(wasm!.memory.buffer, l, lut.length).set(lut);
    return wasm!.proof!(ptr, len, l, lut.length, grid);
  });
}

/**
 * Charge le moteur (le fichier `wasm/poulpe_engine.wasm`) et le branche sur les réglages
 * d'image. Renvoie faux si le navigateur ne peut pas le charger : le TypeScript reste utilisé.
 */
export async function startEngine(source: BufferSource | Response | Promise<Response>): Promise<boolean> {
  try {
    const res = await source;
    const bytes = res instanceof Response ? await res.arrayBuffer() : res;
    const { instance } = await WebAssembly.instantiate(bytes, {});
    wasm = instance.exports as unknown as Exports;
    scratch.len = text.len = aux.len = 0;
    setAdjustmentEngine({
      apply: engineApply,
      blur: engineBlur,
      heal: engineHeal,
      refine: engineRefine,
      proof: engineProof,
      nccScan: engineNccScan,
      carve: engineCarve,
    });
    return true;
  } catch (e) {
    console.warn('Moteur Rust indisponible, calcul en TypeScript :', e);
    stopEngine();
    return false;
  }
}

/** Débranche le moteur : les réglages sont de nouveau calculés en TypeScript. */
export function stopEngine(): void {
  wasm = null;
  setAdjustmentEngine(null);
}

export function engineActive(): boolean {
  return !!wasm;
}
export * from './inpaint';
export * from './trace';
export * from './raw';
export * from './heic';

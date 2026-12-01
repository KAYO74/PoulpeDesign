import {
  gaussianBlurred,
  rgbaToCss,
  transparencyFrame,
  transparencyPaint,
  type SceneNode,
} from '@poulpe/core';
import { makeCanvas, type AnyCanvas, type AnyCtx } from './canvas';
import { fillEverywhere } from './paints';

/*
 * Briques des effets, appliquées au calque où un objet est rendu à part (voir `drawWithEffects`,
 * dans draw.ts) : flou, ombres et lueurs, puis transparence de l'objet.
 *
 * `blurred`, `castShadow` et `applyTransparency` sont internes au paquet : index.ts ne les
 * réexporte pas.
 */

let filterSupport: boolean | null = null;

/**
 * Le canevas sait-il flouter (`ctx.filter`) ? Ce n'est pas le cas de Safari ni de WebKitGTK (appli de
 * bureau sous Linux). Relire la valeur ne suffit pas : sur un moteur qui ne connaît pas la propriété,
 * l'affectation crée un attribut ordinaire et la relecture « réussit » ; le flou ne se ferait pas.
 */
function canFilter(): boolean {
  if (filterSupport === null) {
    const { ctx } = makeCanvas(1, 1);
    filterSupport = 'filter' in ctx;
    if (filterSupport) {
      ctx.filter = 'blur(2px)';
      filterSupport = ctx.filter === 'blur(2px)';
    }
  }
  return filterSupport;
}

/** Copie floutée d'un calque (écart type `sigma` en pixels). */
export function blurred(src: AnyCanvas, sigma: number): AnyCanvas {
  const { canvas, ctx } = makeCanvas(src.width, src.height);
  if (sigma <= 0.01) {
    ctx.drawImage(src, 0, 0);
    return canvas;
  }
  if (canFilter()) {
    ctx.filter = `blur(${sigma}px)`;
    ctx.drawImage(src, 0, 0);
    return canvas;
  }
  // Repli (WebKit) : flou gaussien calculé sur les pixels, par le moteur Rust quand il est chargé.
  const { ctx: from } = makeCanvas(src.width, src.height);
  from.drawImage(src, 0, 0);
  const px = from.getImageData(0, 0, src.width, src.height);
  px.data.set(gaussianBlurred({ data: px.data, width: px.width, height: px.height }, sigma));
  ctx.putImageData(px, 0, 0);
  return canvas;
}

const FAR = 100000;

/** Ombre seule d'un calque (sans le calque lui-même), ajoutée sur `out`. */
export function castShadow(
  out: AnyCtx,
  src: AnyCanvas,
  color: string,
  dx: number,
  dy: number,
  blur: number,
  op: GlobalCompositeOperation = 'source-over',
) {
  out.save();
  out.globalCompositeOperation = op;
  out.shadowColor = rgbaToCss(color);
  out.shadowBlur = blur;
  // Le calque est dessiné très loin, seule son ombre retombe à sa place.
  out.shadowOffsetX = dx + FAR;
  out.shadowOffsetY = dy;
  out.drawImage(src, -FAR, 0);
  out.restore();
}

/**
 * Transparence de l'objet (outil Transparence) : le calque déjà composé (contenu et effets) ne
 * garde que l'opacité du dégradé. `m` est la transformation du monde vers la toile d'origine,
 * décalée de (x0, y0) dans le calque.
 */
export function applyTransparency(c: AnyCtx, node: SceneNode, m: DOMMatrix, x0: number, y0: number): void {
  const t = node.transparency;
  if (!t) return;
  const f = transparencyFrame(node);
  c.save();
  c.setTransform(m.a, m.b, m.c, m.d, m.e - x0, m.f - y0);
  c.translate(f.x + f.width / 2, f.y + f.height / 2);
  if (f.rotation) c.rotate((f.rotation * Math.PI) / 180);
  c.translate(-f.width / 2, -f.height / 2);
  c.globalCompositeOperation = 'destination-in';
  fillEverywhere(c, transparencyPaint(t), f.width, f.height);
  c.restore();
}

// ————— Styles de calque : superpositions, contour, satin —————

/** Copie de `src` dont chaque pixel prend la couleur dessinée par `paint` (l'opacité du calque est gardée). */
function tinted(src: AnyCanvas, paint: (ctx: AnyCtx, w: number, h: number) => void): AnyCanvas {
  const { canvas, ctx } = makeCanvas(src.width, src.height);
  const { canvas: ink, ctx: inkCtx } = makeCanvas(src.width, src.height);
  paint(inkCtx, src.width, src.height);
  ctx.drawImage(src, 0, 0);
  ctx.globalCompositeOperation = 'source-in';
  ctx.drawImage(ink, 0, 0);
  return canvas;
}

/** `src` élargi de `r` pixels dans toutes les directions (copies décalées sur des cercles). */
function grown(src: AnyCanvas, r: number): AnyCanvas {
  const { canvas, ctx } = makeCanvas(src.width, src.height);
  ctx.drawImage(src, 0, 0);
  if (r <= 0.01) return canvas;
  const rings = r > 3 ? [r * 0.5, r] : [r];
  for (const rr of rings) {
    const n = Math.min(96, Math.max(16, Math.ceil((Math.PI * 2 * rr) / 1.2)));
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      ctx.drawImage(src, Math.cos(a) * rr, Math.sin(a) * rr);
    }
  }
  return canvas;
}

/** Inverse de l'opacité d'un calque : opaque là où il n'y a rien. */
function inverse(src: AnyCanvas): AnyCanvas {
  const { canvas, ctx } = makeCanvas(src.width, src.height);
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, src.width, src.height);
  ctx.globalCompositeOperation = 'destination-out';
  ctx.drawImage(src, 0, 0);
  return canvas;
}

export type StyleEffect = Extract<
  import('@poulpe/core').Effect,
  { type: 'colorOverlay' | 'gradientOverlay' | 'outline' | 'satin' }
>;

/**
 * Dessine sur `out` un style de calque (superposition, contour ou satin) qui suit la forme
 * visible de `layer`. `line` : début et fin du dégradé, en pixels du calque.
 */
export function drawStyleEffect(
  out: AnyCtx,
  layer: AnyCanvas,
  e: StyleEffect,
  scale: number,
  line: [{ x: number; y: number }, { x: number; y: number }],
): void {
  if (e.type === 'colorOverlay') {
    out.drawImage(
      tinted(layer, (c, w, h) => {
        c.fillStyle = rgbaToCss(e.color);
        c.fillRect(0, 0, w, h);
      }),
      0,
      0,
    );
  } else if (e.type === 'gradientOverlay') {
    const art = tinted(layer, (c, w, h) => {
      const g = c.createLinearGradient(line[0].x, line[0].y, line[1].x, line[1].y);
      g.addColorStop(0, rgbaToCss(e.from));
      g.addColorStop(1, rgbaToCss(e.to));
      c.fillStyle = g;
      c.fillRect(0, 0, w, h);
    });
    out.save();
    out.globalAlpha *= Math.max(0, Math.min(1, e.opacity / 100));
    out.drawImage(art, 0, 0);
    out.restore();
  } else if (e.type === 'outline') {
    const ink = (src: AnyCanvas) =>
      tinted(src, (c, w, h) => {
        c.fillStyle = rgbaToCss(e.color);
        c.fillRect(0, 0, w, h);
      });
    const w = Math.max(0, e.width * scale);
    const r = e.position === 'center' ? w / 2 : w;
    if (e.position !== 'inside') {
      // Anneau extérieur : le calque élargi, moins le calque lui-même.
      const ring = ink(grown(layer, r));
      const c = makeCanvas(ring.width, ring.height);
      c.ctx.drawImage(ring, 0, 0);
      c.ctx.globalCompositeOperation = 'destination-out';
      c.ctx.drawImage(layer, 0, 0);
      out.drawImage(c.canvas, 0, 0);
    }
    if (e.position !== 'outside') {
      // Anneau intérieur : l'extérieur élargi vers l'objet, gardé là où l'objet existe.
      const ring = ink(grown(inverse(layer), r));
      const c = makeCanvas(ring.width, ring.height);
      c.ctx.drawImage(ring, 0, 0);
      c.ctx.globalCompositeOperation = 'destination-in';
      c.ctx.drawImage(layer, 0, 0);
      out.drawImage(c.canvas, 0, 0);
    }
  } else {
    // Satin : la différence de deux copies décalées en sens inverse, adoucie et gardée dans l'objet.
    const a = (e.angle * Math.PI) / 180;
    const dx = Math.cos(a) * e.distance * scale,
      dy = -Math.sin(a) * e.distance * scale;
    const c = makeCanvas(layer.width, layer.height);
    c.ctx.drawImage(layer, dx, dy);
    c.ctx.globalCompositeOperation = 'xor';
    c.ctx.drawImage(layer, -dx, -dy);
    const soft = blurred(c.canvas, (e.size * scale) / 2);
    const k = makeCanvas(layer.width, layer.height);
    k.ctx.drawImage(soft, 0, 0);
    k.ctx.globalCompositeOperation = 'destination-in';
    k.ctx.drawImage(layer, 0, 0);
    out.drawImage(
      tinted(k.canvas, (cx, w, h) => {
        cx.fillStyle = rgbaToCss(e.color);
        cx.fillRect(0, 0, w, h);
      }),
      0,
      0,
    );
  }
}

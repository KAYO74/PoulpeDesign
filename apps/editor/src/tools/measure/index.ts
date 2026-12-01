import { measureLine, formatMeasure, snapAngle, findArtboard, type Vec } from '@poulpe/core';
import type { CanvasController } from '../../canvas/controller';
import { t } from '../../i18n';
import { editor, ui } from '../../store';
import type { ToolDelegate, ToolModule } from '../types';
import { RulerContext, SamplerContext } from './context';
import { MAX_SAMPLES, clearRuler, clearSamples, measureStore, type Sample } from './store';

/*
 * Outils de mesure (Persona Photo). L'Échantillonneur suit la couleur de quatre points au plus ; la
 * Règle mesure une distance et un angle. Les points restent dans le document tant qu'on ne les
 * efface pas, et se redessinent à chaque zoom. Les couleurs sont lues au dessin, avant les marques,
 * pour ne jamais lire ce qu'on vient de dessiner nous-mêmes.
 */

const GRAB = 10;
const dist = (a: Vec, b: Vec) => Math.hypot(a.x - b.x, a.y - b.y);
const hexOf = (d: Uint8ClampedArray) =>
  '#' + [d[0], d[1], d[2]].map((v) => v.toString(16).padStart(2, '0')).join('');

/** Le point est sur le plan de travail actif : hors de l'image il n'y a rien à mesurer en couleur. */
function onPage(p: Vec): boolean {
  const { doc, activeArtboardId } = editor.getState();
  const ab = findArtboard(doc, activeArtboardId);
  return !!ab && p.x >= ab.x && p.y >= ab.y && p.x < ab.x + ab.width && p.y < ab.y + ab.height;
}

type Drag = { kind: 'sample'; index: number } | { kind: 'ruler'; end: 'a' | 'b'; fresh: boolean } | null;

function measureDelegate(c: CanvasController): ToolDelegate {
  let drag: Drag = null;
  const unsub = measureStore.subscribe(() => c.requestDraw());
  const tool = () => ui.get().tool;

  const sampleAt = (s: Vec): number =>
    measureStore.get().samples.findIndex((p) => dist(c.toScreen(p), s) <= GRAB);

  function moveSample(index: number, p: Vec): void {
    measureStore.set((m) => ({ samples: m.samples.map((q, i) => (i === index ? { x: p.x, y: p.y } : q)) }));
  }

  function setEnd(end: 'a' | 'b', p: Vec, shift: boolean): void {
    const r = measureStore.get().ruler;
    if (!r) return;
    const other = end === 'a' ? r.b : r.a;
    const q = shift ? snapAngle(other, p) : p;
    measureStore.set({ ruler: { ...r, [end]: q } });
  }

  return {
    get busy() {
      return drag !== null;
    },
    pointerDown(e, p, s) {
      if (tool() === 'colorSampler') {
        const hit = sampleAt(s);
        if (e.altKey) {
          if (hit >= 0) measureStore.set((m) => ({ samples: m.samples.filter((_, i) => i !== hit) }));
          return true;
        }
        if (hit >= 0) {
          drag = { kind: 'sample', index: hit };
          return true;
        }
        if (!onPage(p)) return true;
        const next = [...measureStore.get().samples, { x: p.x, y: p.y }].slice(-MAX_SAMPLES);
        measureStore.set({ samples: next });
        drag = { kind: 'sample', index: next.length - 1 };
        return true;
      }
      if (tool() === 'ruler') {
        const r = measureStore.get().ruler;
        if (r) {
          if (dist(c.toScreen(r.a), s) <= GRAB) {
            drag = { kind: 'ruler', end: 'a', fresh: false };
            return true;
          }
          if (dist(c.toScreen(r.b), s) <= GRAB) {
            drag = { kind: 'ruler', end: 'b', fresh: false };
            return true;
          }
        }
        measureStore.set({ ruler: { a: { x: p.x, y: p.y }, b: { x: p.x, y: p.y } } });
        drag = { kind: 'ruler', end: 'b', fresh: true };
        return true;
      }
      return false;
    },
    pointerMove(e, p) {
      // Survol : la mire qui suit le pointeur se redessine.
      if (!drag) {
        if (tool() === 'colorSampler' || tool() === 'ruler') c.requestDraw();
        return false;
      }
      if (drag.kind === 'sample') moveSample(drag.index, p);
      else setEnd(drag.end, p, e.shiftKey);
      return true;
    },
    pointerUp(e, p, s) {
      if (!drag) return false;
      const d = drag;
      drag = null;
      if (d.kind === 'ruler') {
        const r = measureStore.get().ruler;
        // Un simple clic (sans glisser) efface la règle au lieu de laisser un trait vide.
        if (r && d.fresh && dist(c.toScreen(r.a), c.toScreen(r.b)) < 3) clearRuler();
      }
      void s;
      return true;
    },
    cancel() {
      drag = null;
    },
    leave() {
      if (tool() === 'colorSampler' || tool() === 'ruler') c.requestDraw();
    },
    key(e) {
      if ((e.key === 'Delete' || e.key === 'Backspace') && tool() === 'colorSampler') {
        clearSamples();
        return true;
      }
      if ((e.key === 'Delete' || e.key === 'Backspace') && tool() === 'ruler') {
        clearRuler();
        return true;
      }
      return false;
    },
    draw(ctx, color) {
      const which = tool();
      if (which === 'colorSampler') drawSamples(c, ctx, color);
      else if (which === 'ruler') drawRuler(c, ctx, color);
      if ((which === 'colorSampler' || which === 'ruler') && !drag) drawAim(c, ctx, color);
    },
    dispose() {
      unsub();
    },
  };
}

/** Mire qui suit le pointeur : l'endroit où le prochain point ou trait commencerait. */
function drawAim(c: CanvasController, ctx: CanvasRenderingContext2D, color: string): void {
  if (ui.get().cursor === null || !c.lastPointer) return;
  const { x, y } = c.lastPointer;
  ctx.save();
  for (const [w, stroke] of [
    [3, '#ffffff'],
    [1, color],
  ] as const) {
    ctx.lineWidth = w;
    ctx.strokeStyle = stroke;
    ctx.beginPath();
    ctx.arc(x, y, 6, 0, Math.PI * 2);
    ctx.moveTo(x - 11, y);
    ctx.lineTo(x - 3, y);
    ctx.moveTo(x + 3, y);
    ctx.lineTo(x + 11, y);
    ctx.moveTo(x, y - 11);
    ctx.lineTo(x, y - 3);
    ctx.moveTo(x, y + 3);
    ctx.lineTo(x, y + 11);
    ctx.stroke();
  }
  ctx.restore();
}

function drawSamples(c: CanvasController, ctx: CanvasRenderingContext2D, color: string): void {
  const samples = measureStore.get().samples;
  if (!samples.length) return;
  // 1. Lire toutes les couleurs, avant de dessiner la moindre marque.
  const read: Sample[] = samples.map((p) => {
    const s = c.toScreen(p);
    const inside = s.x >= 0 && s.y >= 0 && s.x < c.width && s.y < c.height && onPage(p);
    if (!inside) return { x: p.x, y: p.y };
    const px = ctx.getImageData(Math.round(s.x * c.dpr), Math.round(s.y * c.dpr), 1, 1).data;
    return { x: p.x, y: p.y, hex: hexOf(px) };
  });
  // Les valeurs lues sont gardées (la barre contextuelle les affiche) ; on ne redessine qu'au changement.
  if (read.some((p, i) => p.hex !== samples[i].hex)) {
    queueMicrotask(() =>
      measureStore.set((m) => ({
        samples: m.samples.map((q, i) =>
          read[i] && q.x === read[i].x && q.y === read[i].y ? { ...q, hex: read[i].hex } : q,
        ),
      })),
    );
  }
  // 2. Marques numérotées, puis le tableau des valeurs en haut à gauche.
  ctx.save();
  ctx.font = '600 11px ui-monospace, monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  read.forEach((p, i) => {
    const s = c.toScreen(p);
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(s.x, s.y, 8, 0, Math.PI * 2);
    ctx.stroke();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = color;
    ctx.stroke();
    ctx.fillStyle = 'rgba(0,0,0,0.7)';
    ctx.fillRect(s.x + 10, s.y - 17, 14, 14);
    ctx.fillStyle = '#ffffff';
    ctx.fillText(String(i + 1), s.x + 17, s.y - 10);
  });
  ctx.textAlign = 'left';
  const rows = read.filter((p) => p.hex);
  const rowH = 20;
  ctx.fillStyle = 'rgba(0,0,0,0.75)';
  const top = Math.max(10, c.height - rows.length * rowH - 18);
  ctx.fillRect(10, top, 168, rows.length * rowH + 8);
  rows.forEach((p, i) => {
    const y = top + 4 + i * rowH;
    ctx.fillStyle = p.hex!;
    ctx.fillRect(16, y, 14, 14);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1;
    ctx.strokeRect(16.5, y + 0.5, 13, 13);
    const rgb = [1, 3, 5].map((k) => parseInt(p.hex!.slice(k, k + 2), 16));
    ctx.fillStyle = '#ffffff';
    ctx.fillText(`${read.indexOf(p) + 1}  ${p.hex}  ${rgb.join(' ')}`, 38, y + 8);
  });
  ctx.restore();
}

function drawRuler(c: CanvasController, ctx: CanvasRenderingContext2D, color: string): void {
  const r = measureStore.get().ruler;
  if (!r) return;
  const a = c.toScreen(r.a);
  const b = c.toScreen(r.b);
  ctx.save();
  ctx.lineCap = 'round';
  for (const [w, stroke] of [
    [3, '#ffffff'],
    [1.25, color],
  ] as const) {
    ctx.lineWidth = w;
    ctx.strokeStyle = stroke;
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.stroke();
  }
  for (const q of [a, b]) {
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(q.x, q.y, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  const m = measureLine(r.a, r.b);
  const label = `${t('measure.length')} ${formatMeasure(m.length)} px   ${t('measure.angle')} ${formatMeasure(m.angle)}°`;
  ctx.font = '11px ui-monospace, monospace';
  const w = ctx.measureText(label).width + 12;
  const mx = (a.x + b.x) / 2;
  const my = (a.y + b.y) / 2;
  const lx = Math.min(Math.max(mx - w / 2, 4), Math.max(4, c.width - w - 4));
  const ly = Math.min(Math.max(my - 30, 4), Math.max(4, c.height - 24));
  ctx.fillStyle = 'rgba(0,0,0,0.78)';
  ctx.fillRect(lx, ly, w, 18);
  ctx.fillStyle = '#ffffff';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, lx + 6, ly + 9.5);
  ctx.restore();
}

const module: ToolModule = {
  delegate: measureDelegate,
  context: { colorSampler: SamplerContext, ruler: RulerContext },
};

export default module;

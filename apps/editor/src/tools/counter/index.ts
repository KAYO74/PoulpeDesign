import { findArtboard, type Vec } from '@poulpe/core';
import type { CanvasController } from '../../canvas/controller';
import { editor, ui } from '../../store';
import type { ToolDelegate, ToolModule } from '../types';
import { CounterContext } from './context';
import { clearCounter, counterStore } from './store';

/*
 * Compteur (Persona Photo) : un clic pose une marque numérotée, glisser la déplace, Alt + clic la
 * retire, Suppr efface tout. Le total s'affiche dans la barre contextuelle. Les marques ne changent
 * pas le document : elles restent à l'écran (avec la main, le zoom et la rotation de la vue aussi)
 * tant qu'on ne les efface pas, et repartent de zéro quand on change de document.
 */

const GRAB = 11;
const dist = (a: Vec, b: Vec) => Math.hypot(a.x - b.x, a.y - b.y);

function onPage(p: Vec): boolean {
  const { doc, activeArtboardId } = editor.getState();
  const ab = findArtboard(doc, activeArtboardId);
  return !!ab && p.x >= ab.x && p.y >= ab.y && p.x < ab.x + ab.width && p.y < ab.y + ab.height;
}

function counterDelegate(c: CanvasController): ToolDelegate {
  let drag: number | null = null;
  const unsub = counterStore.subscribe(() => c.requestDraw());
  const active = () => ui.get().tool === 'counter';
  const markAt = (s: Vec) => counterStore.get().marks.findIndex((p) => dist(c.toScreen(p), s) <= GRAB);

  return {
    get busy() {
      return drag !== null;
    },
    pointerDown(e, p, s) {
      if (!active()) return false;
      const hit = markAt(s);
      if (e.altKey) {
        if (hit >= 0) counterStore.set((m) => ({ marks: m.marks.filter((_, i) => i !== hit) }));
        return true;
      }
      if (hit >= 0) {
        drag = hit;
        return true;
      }
      if (!onPage(p)) return true;
      const marks = [...counterStore.get().marks, { x: p.x, y: p.y }];
      counterStore.set({ marks });
      drag = marks.length - 1;
      return true;
    },
    pointerMove(_e, p) {
      if (drag === null) {
        if (active()) c.requestDraw();
        return false;
      }
      const i = drag;
      counterStore.set((m) => ({ marks: m.marks.map((q, k) => (k === i ? { x: p.x, y: p.y } : q)) }));
      return true;
    },
    pointerUp() {
      if (drag === null) return false;
      drag = null;
      return true;
    },
    cancel() {
      drag = null;
    },
    leave() {
      if (active()) c.requestDraw();
    },
    key(e) {
      if (active() && e.key === 'Delete') {
        clearCounter();
        return true;
      }
      return false;
    },
    draw(ctx, color) {
      if (!active() && !['hand', 'zoom', 'rotateView'].includes(ui.get().tool)) return;
      const marks = counterStore.get().marks;
      ctx.save();
      ctx.font = '700 11px ui-monospace, monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      marks.forEach((m, i) => {
        const s = c.toScreen(m);
        ctx.fillStyle = color;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(s.x, s.y, 9, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.fillText(String(i + 1), s.x, s.y + 0.5);
      });
      // Mire qui suit le pointeur : l'endroit de la prochaine marque.
      if (active() && drag === null && ui.get().cursor !== null && c.lastPointer) {
        const { x, y } = c.lastPointer;
        ctx.setLineDash([3, 3]);
        for (const [w, stroke] of [
          [3, '#ffffff'],
          [1, color],
        ] as const) {
          ctx.lineWidth = w;
          ctx.strokeStyle = stroke;
          ctx.beginPath();
          ctx.arc(x, y, 9, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
      ctx.restore();
    },
    dispose() {
      unsub();
    },
  };
}

const module: ToolModule = { delegate: counterDelegate, context: { counter: CounterContext } };

export default module;

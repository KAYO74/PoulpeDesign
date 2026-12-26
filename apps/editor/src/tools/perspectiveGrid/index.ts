import type { CanvasController } from '../../canvas/controller';
import { ui } from '../../store';
import type { ToolDelegate, ToolModule } from '../types';
import { PerspectiveGridContext } from './context';
import { gridStore, placeGrid } from './store';

/*
 * Grille de perspective (Persona Dessin et Mise en page) : un clic la pose (un ou deux points de fuite),
 * on tire un point de fuite pour le déplacer, ou la ligne d'horizon pour la monter ou la descendre.
 * Les droites qui partent des points de fuite guident le tracé. Alt + clic retire la grille.
 */

const GRAB = 11;
const SHOWN_WITH = ['perspectiveGrid', 'hand', 'zoom', 'rotateView', 'pen', 'pencil', 'line', 'vectorBrush'];

type Drag = 'x1' | 'x2' | 'y';

function gridDelegate(c: CanvasController): ToolDelegate {
  let drag: Drag | null = null;
  const unsub = gridStore.subscribe(() => c.requestDraw());
  const active = () => ui.get().tool === 'perspectiveGrid';

  function hit(s: { x: number; y: number }): Drag | null {
    const g = gridStore.get();
    if (!g.on) return null;
    const p1 = c.toScreen({ x: g.x1, y: g.y });
    if (Math.hypot(p1.x - s.x, p1.y - s.y) <= GRAB) return 'x1';
    if (g.mode === 'two') {
      const p2 = c.toScreen({ x: g.x2, y: g.y });
      if (Math.hypot(p2.x - s.x, p2.y - s.y) <= GRAB) return 'x2';
    }
    return Math.abs(p1.y - s.y) <= 5 ? 'y' : null;
  }

  return {
    get busy() {
      return drag !== null;
    },
    pointerDown(e, p, s) {
      if (!active()) return false;
      if (e.altKey) {
        gridStore.set({ on: false });
        return true;
      }
      const h = hit(s);
      if (h) {
        drag = h;
        return true;
      }
      if (!gridStore.get().on) {
        placeGrid();
        // L'horizon (et, avec un seul point, le point de fuite) se pose là où l'on a cliqué.
        gridStore.set(gridStore.get().mode === 'one' ? { x1: p.x, y: p.y } : { y: p.y });
      }
      return true;
    },
    pointerMove(_e, p) {
      if (!drag) {
        if (active()) c.requestDraw();
        return false;
      }
      if (drag === 'y') gridStore.set({ y: p.y });
      else if (drag === 'x1') gridStore.set({ x1: p.x, y: p.y });
      else gridStore.set({ x2: p.x, y: p.y });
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
    key(e) {
      if (active() && e.key === 'Delete') {
        gridStore.set({ on: false });
        return true;
      }
      return false;
    },
    draw(ctx, color) {
      const g = gridStore.get();
      if (!g.on || !SHOWN_WITH.includes(ui.get().tool)) return;
      const reach = Math.hypot(c.width, c.height) * 3;
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, c.width, c.height);
      ctx.clip();
      const strokeAll = (w: number, stroke: string, alpha: number) => {
        ctx.lineWidth = w;
        ctx.strokeStyle = stroke;
        ctx.globalAlpha = alpha;
        ctx.stroke();
      };
      const horizon = c.toScreen({ x: g.x1, y: g.y }).y;
      const points = [c.toScreen({ x: g.x1, y: g.y })];
      if (g.mode === 'two') points.push(c.toScreen({ x: g.x2, y: g.y }));
      ctx.beginPath();
      for (const v of points)
        for (let i = 0; i < g.density; i++) {
          const a = (i / g.density) * Math.PI * 2;
          ctx.moveTo(v.x, v.y);
          ctx.lineTo(v.x + Math.cos(a) * reach, v.y + Math.sin(a) * reach);
        }
      strokeAll(1, color, 0.35);
      // Ligne d'horizon, plus marquée.
      ctx.beginPath();
      ctx.moveTo(0, horizon);
      ctx.lineTo(c.width, horizon);
      strokeAll(3, '#ffffff', 0.9);
      strokeAll(1.25, color, 1);
      ctx.globalAlpha = 1;
      for (const v of points) {
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = color;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(v.x, v.y, 5.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    },
    dispose() {
      unsub();
    },
  };
}

const module: ToolModule = {
  delegate: gridDelegate,
  context: { perspectiveGrid: PerspectiveGridContext },
};

export default module;

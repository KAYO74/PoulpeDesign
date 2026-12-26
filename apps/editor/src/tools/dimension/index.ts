import {
  createGroup,
  createPath,
  createText,
  findArtboard,
  formatMeasure,
  NONE,
  groupNodes,
  snapAngle,
  solid,
  type Vec,
} from '@poulpe/core';
import type { CanvasController } from '../../canvas/controller';
import { t } from '../../i18n';
import { normalizeTexts } from '../../normalize';
import { editor, ui } from '../../store';
import type { ToolDelegate, ToolModule } from '../types';

/*
 * Cote (Persona Dessin et Mise en page) : glisser d'un point à l'autre pour poser une cote, c'est-à-dire
 * un trait avec une barre à chaque bout et la longueur écrite à côté. La cote est un groupe ordinaire
 * (un tracé et un texte) qu'on modifie ensuite comme le reste. Maj aimante l'angle par pas de 15°.
 */

const COLOR = '#e5484d';

type Line = { a: Vec; b: Vec };

function build(l: Line, size: number): void {
  const ab = findArtboard(editor.doc, editor.getState().activeArtboardId);
  if (!ab) return;
  const dx = l.b.x - l.a.x,
    dy = l.b.y - l.a.y;
  const len = Math.hypot(dx, dy);
  const ux = dx / len,
    uy = dy / len;
  // Barres aux extrémités, perpendiculaires au trait.
  const h = size * 0.55;
  const nx = -uy * h,
    ny = ux * h;
  const pts: Vec[] = [
    l.a,
    l.b,
    { x: l.a.x + nx, y: l.a.y + ny },
    { x: l.a.x - nx, y: l.a.y - ny },
    { x: l.b.x + nx, y: l.b.y + ny },
    { x: l.b.x - nx, y: l.b.y - ny },
  ];
  const x0 = Math.min(...pts.map((p) => p.x)),
    y0 = Math.min(...pts.map((p) => p.y));
  const x1 = Math.max(...pts.map((p) => p.x)),
    y1 = Math.max(...pts.map((p) => p.y));
  const f = (n: number) => +n.toFixed(2);
  const d =
    `M${f(l.a.x)} ${f(l.a.y)}L${f(l.b.x)} ${f(l.b.y)}` +
    `M${f(l.a.x + nx)} ${f(l.a.y + ny)}L${f(l.a.x - nx)} ${f(l.a.y - ny)}` +
    `M${f(l.b.x + nx)} ${f(l.b.y + ny)}L${f(l.b.x - nx)} ${f(l.b.y - ny)}`;
  const line = createPath({
    x: x0,
    y: y0,
    width: Math.max(x1 - x0, 0.01),
    height: Math.max(y1 - y0, 0.01),
    d,
    viewBox: { x: x0, y: y0, width: Math.max(x1 - x0, 0.01), height: Math.max(y1 - y0, 0.01) },
    name: t('dimension.line'),
  });
  line.fill = NONE;
  line.stroke = { paint: solid(COLOR), width: Math.max(1, size / 10) };
  // Longueur, au-dessus du trait (côté « haut » de la page), à l'endroit.
  let angle = (Math.atan2(dy, dx) * 180) / Math.PI;
  if (angle > 90) angle -= 180;
  if (angle <= -90) angle += 180;
  const label = createText({
    x: 0,
    y: 0,
    width: 100,
    height: size * 1.2,
    text: `${formatMeasure(len)} px`,
    name: t('dimension.label'),
  });
  label.style = { ...label.style, fontSize: size, fontWeight: 600 };
  label.fill = solid(COLOR);
  normalizeTexts({ artboards: [{ children: [label] }] } as never);
  const mid = { x: (l.a.x + l.b.x) / 2, y: (l.a.y + l.b.y) / 2 };
  // Côté de la normale qui pointe vers le haut de la page (à droite pour un trait vertical).
  let px = -uy,
    py = ux;
  if (py > 1e-6 || (Math.abs(py) <= 1e-6 && px < 0)) {
    px = -px;
    py = -py;
  }
  const off = h + size * 0.75;
  const cx = mid.x + px * off;
  const cy = mid.y + py * off;
  label.x = cx - label.width / 2;
  label.y = cy - label.height / 2;
  label.rotation = angle;
  editor.apply('history.dimension', (doc) => {
    const target = findArtboard(doc, ab.id)!;
    target.children.push(line, label);
    groupNodes(doc, [line.id, label.id], createGroup([], t('dimension.name')));
    return [];
  });
}

function dimensionDelegate(c: CanvasController): ToolDelegate {
  let drag: Line | null = null;
  const active = () => ui.get().tool === 'dimension';
  const fontSize = () => {
    const ab = findArtboard(editor.doc, editor.getState().activeArtboardId);
    return ab ? Math.max(10, Math.round(Math.min(ab.width, ab.height) / 70)) : 16;
  };

  return {
    get busy() {
      return drag !== null;
    },
    pointerDown(_e, p) {
      if (!active()) return false;
      drag = { a: { x: p.x, y: p.y }, b: { x: p.x, y: p.y } };
      return true;
    },
    pointerMove(e, p) {
      if (!drag) {
        if (active()) c.requestDraw();
        return false;
      }
      drag = { a: drag.a, b: e.shiftKey ? snapAngle(drag.a, p) : { x: p.x, y: p.y } };
      c.requestDraw();
      return true;
    },
    pointerUp() {
      if (!drag) return false;
      const l = drag;
      drag = null;
      const a = c.toScreen(l.a),
        b = c.toScreen(l.b);
      if (Math.hypot(a.x - b.x, a.y - b.y) >= 4) build(l, fontSize());
      c.requestDraw();
      return true;
    },
    cancel() {
      drag = null;
    },
    leave() {
      if (active()) c.requestDraw();
    },
    key(e) {
      if (drag && e.key === 'Escape') {
        drag = null;
        c.requestDraw();
        return true;
      }
      return false;
    },
    draw(ctx, color) {
      if (!active()) return;
      ctx.save();
      if (drag) {
        const a = c.toScreen(drag.a),
          b = c.toScreen(drag.b);
        ctx.lineCap = 'round';
        for (const [w, stroke] of [
          [3, '#ffffff'],
          [1.25, COLOR],
        ] as const) {
          ctx.lineWidth = w;
          ctx.strokeStyle = stroke;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
        const label = `${formatMeasure(Math.hypot(drag.b.x - drag.a.x, drag.b.y - drag.a.y))} px`;
        ctx.font = '11px ui-monospace, monospace';
        const w = ctx.measureText(label).width + 12;
        const lx = Math.min(Math.max((a.x + b.x) / 2 - w / 2, 4), Math.max(4, c.width - w - 4));
        const ly = Math.min(Math.max((a.y + b.y) / 2 - 30, 4), Math.max(4, c.height - 24));
        ctx.fillStyle = 'rgba(0,0,0,0.78)';
        ctx.fillRect(lx, ly, w, 18);
        ctx.fillStyle = '#ffffff';
        ctx.textBaseline = 'middle';
        ctx.fillText(label, lx + 6, ly + 9.5);
      } else if (ui.get().cursor !== null && c.lastPointer) {
        // Mire qui suit le pointeur : le point de départ de la prochaine cote.
        const { x, y } = c.lastPointer;
        for (const [w, stroke] of [
          [3, '#ffffff'],
          [1, color],
        ] as const) {
          ctx.lineWidth = w;
          ctx.strokeStyle = stroke;
          ctx.beginPath();
          ctx.moveTo(x - 9, y);
          ctx.lineTo(x + 9, y);
          ctx.moveTo(x, y - 9);
          ctx.lineTo(x, y + 9);
          ctx.stroke();
        }
      }
      ctx.restore();
    },
  };
}

const module: ToolModule = { delegate: dimensionDelegate };

export default module;

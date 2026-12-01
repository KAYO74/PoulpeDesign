import { normalizeViewAngle } from '@poulpe/core';
import type { CanvasController } from '../../canvas/controller';
import { realEvent } from '../../canvas/rotatedEvents';
import { ui } from '../../store';
import type { ToolDelegate, ToolModule } from '../types';
import { RotateContext } from './context';

/*
 * Rotation de la vue : l'outil tourne la zone de travail autour de son centre (glisser), Maj aimante
 * par pas de 15°, un double-clic remet droit. Seule la vue tourne, jamais le document.
 */

export const STEP = 15;

export function setViewRotation(deg: number): void {
  const next = normalizeViewAngle(deg);
  if (next !== ui.get().viewRotation) ui.set({ viewRotation: next });
}

export function rotateViewBy(deg: number): void {
  setViewRotation(ui.get().viewRotation + deg);
}

function rotateDelegate(c: CanvasController): ToolDelegate {
  let drag: { a0: number; rot0: number } | null = null;
  const active = () => ui.get().tool === 'rotateView';
  /** Angle du pointeur autour du centre de la zone, en degrés d'écran. */
  const angleOf = (e: MouseEvent) => {
    const real = realEvent(e);
    const r = c.canvas.getBoundingClientRect();
    return (
      (Math.atan2(real.clientY - (r.top + r.height / 2), real.clientX - (r.left + r.width / 2)) * 180) /
      Math.PI
    );
  };
  return {
    get busy() {
      return drag !== null;
    },
    pointerDown(e) {
      if (!active() || e.button !== 0) return false;
      drag = { a0: angleOf(e), rot0: ui.get().viewRotation };
      return true;
    },
    pointerMove(e) {
      if (!drag) return false;
      let rot = drag.rot0 + (angleOf(e) - drag.a0);
      if (e.shiftKey) rot = Math.round(rot / STEP) * STEP;
      setViewRotation(rot);
      return true;
    },
    pointerUp() {
      if (!drag) return false;
      drag = null;
      return true;
    },
    doubleClick() {
      if (!active()) return false;
      setViewRotation(0);
      return true;
    },
    cancel() {
      drag = null;
    },
    draw(ctx, color) {
      if (!active()) return;
      // Repère fixe à l'écran : on annule la rotation du cadre pour dessiner droit.
      const rot = ui.get().viewRotation;
      ctx.save();
      ctx.translate(c.width / 2, c.height / 2);
      ctx.rotate((-rot * Math.PI) / 180);
      const R = 34;
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(0, 0, R, 0, Math.PI * 2);
      ctx.stroke();
      ctx.lineWidth = 1.25;
      ctx.strokeStyle = color;
      ctx.stroke();
      // Le nord du document : une aiguille rouge qui suit la rotation.
      ctx.rotate((rot * Math.PI) / 180);
      ctx.fillStyle = '#e5484d';
      ctx.beginPath();
      ctx.moveTo(0, -R + 4);
      ctx.lineTo(6, 0);
      ctx.lineTo(-6, 0);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(0, R - 4);
      ctx.lineTo(6, 0);
      ctx.lineTo(-6, 0);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
      ctx.save();
      ctx.translate(c.width / 2, c.height / 2);
      ctx.rotate((-rot * Math.PI) / 180);
      ctx.font = '600 12px ui-monospace, monospace';
      const label = `${Math.round(rot * 10) / 10}°`;
      const w = ctx.measureText(label).width + 12;
      ctx.fillStyle = 'rgba(0,0,0,0.78)';
      ctx.fillRect(-w / 2, R + 10, w, 18);
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, 0, R + 19.5);
      ctx.restore();
    },
  };
}

const module: ToolModule = { delegate: rotateDelegate, context: { rotateView: RotateContext } };

export default module;

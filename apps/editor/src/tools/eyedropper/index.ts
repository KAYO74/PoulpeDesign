import type { CanvasController } from '../../canvas/controller';
import { ui } from '../../store';
import type { ToolDelegate, ToolModule } from '../types';

/*
 * Pipette (Dessin, Photo, Mise en page) : pendant le survol, une pastille montre la couleur que le clic
 * prendrait, avec sa valeur. La couleur est lue au dessin, juste avant la pastille, pour ne jamais
 * lire la pastille elle-même.
 */

/** Écart entre le pointeur et la pastille, en pixels d'écran. */
const OFFSET = 22;
const RADIUS = 13;

function eyedropperDelegate(c: CanvasController): ToolDelegate {
  const active = () => ui.get().tool === 'eyedropper' && ui.get().cursor !== null;
  return {
    pointerMove() {
      if (ui.get().tool === 'eyedropper') c.requestDraw();
      return false;
    },
    leave() {
      if (ui.get().tool === 'eyedropper') c.requestDraw();
    },
    draw(ctx, color) {
      if (!active() || !c.lastPointer || c.gesture) return;
      const { x, y } = c.lastPointer;
      const px = ctx.getImageData(Math.round(x * c.dpr), Math.round(y * c.dpr), 1, 1).data;
      const hex = '#' + [px[0], px[1], px[2]].map((v) => v.toString(16).padStart(2, '0')).join('');
      const cx = x + OFFSET;
      const cy = y + OFFSET;
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, RADIUS, 0, Math.PI * 2);
      ctx.fillStyle = hex;
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#ffffff';
      ctx.stroke();
      ctx.lineWidth = 1;
      ctx.strokeStyle = color;
      ctx.beginPath();
      ctx.arc(cx, cy, RADIUS + 1.5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.font = '11px ui-monospace, monospace';
      const w = ctx.measureText(hex).width + 10;
      ctx.fillStyle = 'rgba(0,0,0,0.75)';
      ctx.fillRect(cx - w / 2, cy + RADIUS + 5, w, 17);
      ctx.fillStyle = '#ffffff';
      ctx.fillText(hex, cx - w / 2 + 5, cy + RADIUS + 18);
      ctx.restore();
    },
  };
}

const module: ToolModule = { delegate: eyedropperDelegate };

export default module;

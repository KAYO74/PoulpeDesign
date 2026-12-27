import { ICON_PATHS, type IconName } from '../../components/Icon';
import { simpleCursorsOn } from '../../canvas/cursors';
import type { CanvasController } from '../../canvas/controller';
import { ui, type ToolId } from '../../store';
import type { ToolDelegate, ToolModule } from '../types';

/*
 * Avec les curseurs simples du système, tous les outils ont la même croix : une petite icône de l'outil
 * suit le pointeur pour le reconnaître. Les outils qui dessinent déjà leur propre repère n'en ont pas.
 */

const OWN_INDICATOR = new Set<ToolId>([
  'select',
  'direct',
  'hand',
  'zoom',
  'text',
  'eyedropper',
  'stylePicker',
  'colorSampler',
  'ruler',
  'note',
  'perspectiveGrid',
  'dimension',
  'counter',
  'rotateView',
]);

const paths = new Map<string, Path2D>();

function badgeDelegate(c: CanvasController): ToolDelegate {
  return {
    pointerMove() {
      if (simpleCursorsOn(ui.get().settings) && !OWN_INDICATOR.has(ui.get().tool)) c.requestDraw();
      return false;
    },
    leave() {
      if (simpleCursorsOn(ui.get().settings)) c.requestDraw();
    },
    draw(ctx, color) {
      const { tool, cursor, settings } = ui.get();
      if (!simpleCursorsOn(settings) || cursor === null || c.gesture || OWN_INDICATOR.has(tool)) return;
      const d = ICON_PATHS[tool as IconName];
      if (!d || !c.lastPointer) return;
      let p = paths.get(tool);
      if (!p) paths.set(tool, (p = new Path2D(d)));
      ctx.save();
      ctx.translate(c.lastPointer.x + 10, c.lastPointer.y + 10);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3;
      ctx.stroke(p);
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.3;
      ctx.stroke(p);
      ctx.restore();
    },
  };
}

const module: ToolModule = { delegate: badgeDelegate };

export default module;

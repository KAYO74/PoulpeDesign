import { applyVectorFill, artboardAt, pathToSvg, vectorFillRegion, type Paint, type Vec } from '@poulpe/core';
import type { CanvasController } from '../../canvas/controller';
import { t } from '../../i18n';
import { editor, toast, ui } from '../../store';
import type { SubTool } from './common';
import { pathsState } from './state';

/*
 * Remplissage de zone vectoriel (Affinity Designer) : un clic dans une zone fermée formée par des
 * formes ou des traits crée une nouvelle forme, de la couleur de remplissage courante, qui couvre
 * exactement cette zone.
 */

/** Couleur de remplissage courante (à défaut, celle du contour, sinon un gris sombre). */
function fillPaint(): Paint {
  const d = ui.get().defaults;
  if (d.fill.type !== 'none') return d.fill;
  return d.stroke.paint.type !== 'none' ? d.stroke.paint : { type: 'solid', color: '#1a1a1d' };
}

export class VectorFillTool implements SubTool {
  constructor(private readonly c: CanvasController) {}

  readonly busy = false;

  pointerDown(_e: PointerEvent, p: Vec): boolean {
    const doc = editor.doc;
    const ab = artboardAt(doc, p);
    if (!ab) {
      toast(t('paths.fillNothing'));
      return true;
    }
    const fromSelection = pathsState.get().fillSource === 'selection';
    const ids = fromSelection ? editor.selection : null;
    if (fromSelection && !editor.selection.length) {
      toast(t('paths.fillNeedsSelection'));
      return true;
    }
    editor.setActiveArtboard(ab.id);
    let made: string | null = null;
    editor.apply('history.vectorFill', (d) => {
      made = applyVectorFill(d, ab.id, p, fillPaint(), t('paths.fillName'), ids, 0.05 / this.c.view.zoom);
      if (!made) return;
      // Zones de la sélection : elle reste choisie pour remplir d'autres zones.
      return ids ? [...ids] : [made];
    });
    if (!made) toast(t('paths.fillNothing'));
    return true;
  }

  /** Zone survolée, montrée avant le clic (contour du monde déjà converti en tracé 2D). */
  private hover: Path2D | null = null;
  private pending: Vec | null = null;
  private frame = 0;

  /** Survol : calcule la zone que le clic remplirait, au plus une fois par image affichée. */
  pointerMove(_e: PointerEvent, p: Vec): boolean {
    this.pending = p;
    this.frame ||= requestAnimationFrame(() => {
      this.frame = 0;
      const at = this.pending;
      if (!at) return;
      this.hover = this.regionAt(at);
      this.c.requestDraw();
    });
    return false;
  }

  private regionAt(p: Vec): Path2D | null {
    const doc = editor.doc;
    const ab = artboardAt(doc, p);
    if (!ab) return null;
    const fromSelection = pathsState.get().fillSource === 'selection';
    if (fromSelection && !editor.selection.length) return null;
    const ids = fromSelection ? editor.selection : null;
    const region = vectorFillRegion(doc, ab.id, p, ids, 0.05 / this.c.view.zoom);
    return region ? new Path2D(pathToSvg(region.cmds)) : null;
  }

  pointerUp(): boolean {
    return false;
  }

  leave(): void {
    this.hover = null;
    this.pending = null;
  }

  cancel(): void {
    this.hover = null;
    this.pending = null;
  }

  draw(ctx: CanvasRenderingContext2D, color: string): void {
    if (!this.hover || ui.get().tool !== 'vectorFill') return;
    const v = this.c.view;
    ctx.save();
    ctx.translate(v.panX, v.panY);
    ctx.scale(v.zoom, v.zoom);
    ctx.globalAlpha = 0.28;
    ctx.fillStyle = color;
    ctx.fill(this.hover, 'evenodd');
    ctx.globalAlpha = 1;
    ctx.lineWidth = 1.5 / v.zoom;
    ctx.strokeStyle = color;
    ctx.stroke(this.hover);
    ctx.restore();
  }
}

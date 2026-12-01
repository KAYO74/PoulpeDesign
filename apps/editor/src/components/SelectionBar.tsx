import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { findNode, selectionBounds, type SceneNode } from '@poulpe/core';
import { command, runCommand, type CommandId } from '../commands';
import { useT } from '../i18n';
import { useEditor, useUi } from '../store';
import { Icon, type IconName } from './Icon';
import { getController } from './Viewport';

/*
 * Barre d'actions rapides sous la sélection (comme la « task bar » contextuelle d'Illustrator) :
 * les gestes les plus courants selon ce qui est sélectionné, sans aller chercher dans les menus.
 * Elle se cache pendant un geste (déplacement, redimensionnement), l'édition d'un texte ou une fenêtre.
 */

interface Action {
  id: CommandId;
  icon: IconName;
}

/** Actions proposées pour ces objets, dans l'ordre d'affichage (groupes séparés par `null`). */
export function selectionActions(nodes: SceneNode[]): (Action | null)[] {
  if (!nodes.length) return [];
  const many = nodes.length > 1;
  const all = (type: SceneNode['type']) => nodes.every((n) => n.type === type);
  const has = (type: SceneNode['type']) => nodes.some((n) => n.type === type);
  const out: (Action | null)[] = [
    { id: 'edit.duplicate', icon: 'duplicate' },
    { id: 'edit.delete', icon: 'trash' },
    null,
    { id: 'arrange.front', icon: 'front' },
    { id: 'arrange.back', icon: 'back' },
  ];
  if (many) {
    out.push(
      null,
      { id: 'arrange.alignHCenter', icon: 'alignHCenter' },
      { id: 'arrange.alignVCenter', icon: 'alignVCenter' },
      { id: 'layer.group', icon: 'group' },
    );
  } else if (nodes[0].type === 'group') {
    out.push(null, { id: 'layer.ungroup', icon: 'ungroup' });
  }
  if (!has('group') || many) out.push(null, { id: 'arrange.flipH', icon: 'flipH' });
  if (all('image')) {
    out.push(
      { id: 'arrange.flipV', icon: 'flipV' },
      null,
      { id: 'image.removeBackground', icon: 'magicEraser' },
      { id: 'layer.addMask', icon: 'addMask' },
    );
  } else if (nodes.some((n) => n.type === 'text')) {
    out.push({ id: 'text.toCurves', icon: 'path' });
  } else if (!has('image') && !has('group') && !has('adjustment') && !has('symbol')) {
    out.push({ id: 'arrange.flipV', icon: 'flipV' }, { id: 'layer.convertToCurves', icon: 'path' });
  }
  return out;
}

export function SelectionBar() {
  const t = useT();
  const state = useEditor();
  // Suit le zoom et le défilement.
  const view = useUi((s) => s.view);
  const tool = useUi((s) => s.tool);
  const enabled = useUi((s) => s.settings.selectionBar);
  const busy = useUi((s) => s.dialog !== null || s.editingTextId !== null);
  const [dragging, setDragging] = useState(false);
  const bar = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<{ left: number; top: number } | null>(null);

  // Pendant un geste sur le canevas (glisser, redimensionner…), la barre s'efface.
  useEffect(() => {
    const down = (e: PointerEvent) => {
      if ((e.target as HTMLElement | null)?.classList?.contains('main-canvas')) setDragging(true);
    };
    const up = () => setDragging(false);
    window.addEventListener('pointerdown', down, true);
    window.addEventListener('pointerup', up, true);
    window.addEventListener('pointercancel', up, true);
    return () => {
      window.removeEventListener('pointerdown', down, true);
      window.removeEventListener('pointerup', up, true);
      window.removeEventListener('pointercancel', up, true);
    };
  }, []);

  const ids = state.selection;
  const nodes = ids.map((id) => findNode(state.doc, id)?.node).filter((n): n is SceneNode => !!n);
  const actions = enabled && tool === 'select' && !busy && !dragging ? selectionActions(nodes) : [];
  const box = actions.length ? selectionBounds(state.doc, ids) : null;

  useLayoutEffect(() => {
    const c = getController();
    const el = bar.current;
    if (!box || !c || !el) {
      setPos(null);
      return;
    }
    const a = c.toScreen({ x: box.x, y: box.y });
    const b = c.toScreen({ x: box.x + box.width, y: box.y + box.height });
    const w = el.offsetWidth,
      h = el.offsetHeight;
    const area = c.canvas.getBoundingClientRect();
    const GAP = 12;
    let top = b.y + GAP;
    if (top + h > area.height - 4) top = Math.max(4, a.y - h - GAP);
    // Un objet plus grand que l'écran : la barre reste en bas de la vue.
    if (top + h > area.height - 4) top = area.height - h - 8;
    const left = Math.min(Math.max(4, (a.x + b.x) / 2 - w / 2), Math.max(4, area.width - w - 4));
    setPos((p) => (p && p.left === left && p.top === top ? p : { left, top }));
  }, [box, view, actions.length]);

  if (!actions.length) return null;
  return (
    <div
      ref={bar}
      className="selbar"
      role="toolbar"
      aria-label={t('selbar.label')}
      data-testid="selbar"
      style={{ left: pos?.left ?? 0, top: pos?.top ?? 0, visibility: pos ? 'visible' : 'hidden' }}
    >
      {actions.map((a, i) =>
        a ? (
          <button
            key={a.id}
            className="btn small icon"
            title={t(command(a.id).label)}
            aria-label={t(command(a.id).label)}
            data-testid={`selbar-${a.id}`}
            disabled={command(a.id).enabled ? !command(a.id).enabled!() : false}
            onClick={() => runCommand(a.id)}
          >
            <Icon name={a.icon} />
          </button>
        ) : (
          <span key={`sep${i}`} className="selbar-sep" aria-hidden="true" />
        ),
      )}
    </div>
  );
}

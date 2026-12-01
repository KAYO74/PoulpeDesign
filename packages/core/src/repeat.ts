import { boxCenter, type Box } from './geometry';
import { createGroup } from './factory';
import {
  cloneWithNewIds,
  normalizeAngle,
  rotateNode,
  scaleNode,
  selectionBounds,
  topLevelIds,
  walkDocument,
  translateNode,
} from './tree';
import type { PoulpeDocument, SceneNode } from './types';

/*
 * Répétition : copies de la sélection en grille, en cercle ou en miroir. Les copies forment un
 * groupe placé au-dessus des originaux, qui ne bougent pas.
 */

export type RepeatParams =
  | { mode: 'grid'; cols: number; rows: number; gapX: number; gapY: number }
  /** `radius` : distance entre le centre de la sélection et le centre du cercle (en dessous). */
  | { mode: 'radial'; count: number; radius: number; angle: number; rotate: boolean }
  | { mode: 'mirror'; axis: 'h' | 'v' | 'both'; gap: number };

export type RepeatMode = RepeatParams['mode'];

/** Plafond de copies, pour ne pas figer l'application. */
export const MAX_REPEAT = 400;

export function defaultRepeat(mode: RepeatMode, box?: Box | null): RepeatParams {
  const size = box ? Math.max(box.width, box.height) : 100;
  if (mode === 'grid')
    return { mode, cols: 3, rows: 3, gapX: Math.round(size * 0.2), gapY: Math.round(size * 0.2) };
  if (mode === 'radial') return { mode, count: 8, radius: Math.round(size * 1.5), angle: 360, rotate: true };
  return { mode, axis: 'h', gap: 0 };
}

/** Nombre de copies que donnera la répétition (sans l'original). */
export function repeatCount(p: RepeatParams): number {
  if (p.mode === 'grid') return Math.max(0, Math.min(MAX_REPEAT + 1, p.cols * p.rows) - 1);
  if (p.mode === 'radial') return Math.max(0, Math.min(MAX_REPEAT, Math.round(p.count) - 1));
  return p.axis === 'both' ? 3 : 1;
}

/** Retourne un objet (et ses enfants) par rapport à une droite ; la rotation s'inverse aussi. */
function mirrorNode(n: SceneNode, sx: number, sy: number, origin: { x: number; y: number }): void {
  scaleNode(n, sx, sy, origin);
  const flip = (m: SceneNode) => {
    if (m.type === 'group') m.children.forEach(flip);
    else m.rotation = sx * sy < 0 ? -m.rotation : m.rotation;
  };
  flip(n);
}

/** Les copies (listes d'objets, une liste par copie) de la sélection `src`, dont la boîte est `b`. */
export function repeatCopies(src: SceneNode[], b: Box, p: RepeatParams): SceneNode[][] {
  const copies: SceneNode[][] = [];
  const make = (fn: (n: SceneNode) => void) => {
    const list = src.map((n) => {
      const c = cloneWithNewIds(n);
      fn(c);
      return c;
    });
    copies.push(list);
  };
  if (p.mode === 'grid') {
    const cols = Math.max(1, Math.round(p.cols)),
      rows = Math.max(1, Math.round(p.rows));
    for (let j = 0; j < rows; j++)
      for (let i = 0; i < cols; i++) {
        if (!i && !j) continue;
        if (copies.length >= MAX_REPEAT) return copies;
        const dx = i * (b.width + p.gapX),
          dy = j * (b.height + p.gapY);
        make((n) => translateNode(n, dx, dy));
      }
  } else if (p.mode === 'radial') {
    const count = Math.max(1, Math.min(MAX_REPEAT + 1, Math.round(p.count)));
    const c = boxCenter(b);
    const pivot = { x: c.x, y: c.y + p.radius };
    // Tour complet : les `count` positions sont réparties sur 360° ; sinon, entre la première et la dernière.
    const step = p.angle >= 360 ? 360 / count : p.angle / Math.max(1, count - 1);
    for (let k = 1; k < count; k++) {
      const deg = step * k;
      make((n) => {
        rotateNode(n, deg, pivot);
        if (!p.rotate) {
          const back = (m: SceneNode) => {
            if (m.type === 'group') m.children.forEach(back);
            else m.rotation = normalizeAngle(m.rotation - deg);
          };
          // Position tournée, orientation d'origine : on remet l'angle de chaque objet.
          back(n);
        }
      });
    }
  } else {
    const gx = b.x + b.width + p.gap / 2,
      gy = b.y + b.height + p.gap / 2;
    // Le miroir passe à `gap / 2` du bord : l'axe est à droite (ou en dessous) de la sélection.
    if (p.axis === 'h' || p.axis === 'both') make((n) => mirrorNode(n, -1, 1, { x: gx, y: 0 }));
    if (p.axis === 'v' || p.axis === 'both') make((n) => mirrorNode(n, 1, -1, { x: 0, y: gy }));
    if (p.axis === 'both') make((n) => mirrorNode(n, -1, -1, { x: gx, y: gy }));
  }
  return copies;
}

/**
 * Répète la sélection. Renvoie l'id du groupe des copies (placé juste au-dessus de l'objet le
 * plus haut de la sélection), ou null s'il n'y a rien à copier.
 */
export function applyRepeat(
  doc: PoulpeDocument,
  ids: string[],
  p: RepeatParams,
  name: string,
): string | null {
  const picked = new Set(topLevelIds(doc, ids));
  // Dans l'ordre d'empilement : le dernier est le plus haut.
  const top = [...walkDocument(doc)].filter((l) => picked.has(l.node.id) && !l.node.locked);
  if (!top.length) return null;
  const b = selectionBounds(
    doc,
    top.map((l) => l.node.id),
  );
  if (!b) return null;
  const copies = repeatCopies(
    top.map((l) => l.node),
    b,
    p,
  );
  if (!copies.length) return null;
  const group = createGroup(copies.flat(), name);
  const last = top[top.length - 1];
  last.parent.children.splice(last.parent.children.indexOf(last.node) + 1, 0, group);
  return group.id;
}

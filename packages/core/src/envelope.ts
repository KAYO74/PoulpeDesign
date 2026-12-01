import { exactBounds } from './bezier';
import type { Box, PathCommand, Vec } from './geometry';
import { pathNodeFromWorld } from './boolean';
import { findNode, topLevelIds, walkDocument } from './tree';
import type { PoulpeDocument, SceneNode } from './types';
import { worldOutline } from './vector';

/*
 * Déformation d'enveloppe : les contours des objets suivent une courbe (arc, bombé, drapeau,
 * vague, torsion, perspective). Chaque segment est découpé en petits morceaux dont les points
 * sont déplacés, pour que la forme reste lisse. Le résultat est un tracé modifiable.
 */

export const ENVELOPE_STYLES = ['arc', 'bulge', 'flag', 'wave', 'twist', 'perspective'] as const;
export type EnvelopeStyle = (typeof ENVELOPE_STYLES)[number];

export interface EnvelopeParams {
  style: EnvelopeStyle;
  /** Force de −100 à 100 (le signe inverse le sens). */
  bend: number;
  /** Déformation selon l'axe vertical plutôt qu'horizontal (arc, drapeau, vague, perspective). */
  vertical: boolean;
}

export function defaultEnvelope(): EnvelopeParams {
  return { style: 'arc', bend: 50, vertical: false };
}

/** Déplacement d'un point de coordonnées normalisées (u, v) dans la boîte (0 à 1 de chaque côté). */
function displace(p: EnvelopeParams, box: Box, u: number, v: number): Vec {
  const k = p.bend / 100;
  const w = box.width,
    h = box.height;
  // Axe de la déformation : le long (`s`) et en travers (`t`) ; sans effet sur les formes symétriques.
  const s = p.vertical ? v : u;
  const t = p.vertical ? u : v;
  let ds = 0,
    dt = 0; // déplacements dans les axes (s, t) en fraction de la boîte
  switch (p.style) {
    case 'arc':
      dt = -k * 0.5 * (1 - (2 * s - 1) ** 2) * 1;
      break;
    case 'flag':
      dt = k * 0.25 * Math.sin(2 * Math.PI * s);
      break;
    case 'wave':
      dt = k * 0.25 * Math.sin(2 * Math.PI * s * 2);
      break;
    case 'perspective': {
      // Le côté `t = 1` se resserre (positif) ou s'élargit : les lignes convergent.
      ds = (s - 0.5) * -k * 0.8 * t;
      break;
    }
    case 'bulge': {
      const x = 2 * u - 1,
        y = 2 * v - 1;
      const r2 = Math.min(2, x * x + y * y);
      const f = k * 0.5 * (1 - r2 / 2);
      return { x: box.x + ((x * (1 + f) + 1) / 2) * w, y: box.y + ((y * (1 + f) + 1) / 2) * h };
    }
    case 'twist': {
      const x = (2 * u - 1) * (w / 2),
        y = (2 * v - 1) * (h / 2);
      const r = Math.hypot(x / (w / 2 || 1), y / (h / 2 || 1));
      const a = k * Math.PI * Math.max(0, 1 - r / 1.42);
      const c = Math.cos(a),
        sn = Math.sin(a);
      return { x: box.x + w / 2 + x * c - y * sn, y: box.y + h / 2 + x * sn + y * c };
    }
  }
  const du = p.vertical ? dt : ds,
    dv = p.vertical ? ds : dt;
  return { x: box.x + (u + du) * w, y: box.y + (v + dv) * h };
}

const PIECES_LINE = 16;
const PIECES_CURVE = 10;

/** Déforme des commandes de tracé (dans le monde) selon l'enveloppe donnée par `box`. */
export function envelopeCommands(cmds: PathCommand[], box: Box, p: EnvelopeParams): PathCommand[] {
  const w = box.width || 1,
    h = box.height || 1;
  const map = (x: number, y: number): Vec => displace(p, box, (x - box.x) / w, (y - box.y) / h);
  const out: PathCommand[] = [];
  let cx = 0,
    cy = 0,
    sx = 0,
    sy = 0;
  for (const c of cmds) {
    if (c.op === 'M') {
      const q = map(c.x, c.y);
      out.push({ op: 'M', x: q.x, y: q.y });
      cx = sx = c.x;
      cy = sy = c.y;
    } else if (c.op === 'Z') {
      // La ligne de fermeture est aussi déformée.
      if (cx !== sx || cy !== sy) pushLine(out, cx, cy, sx, sy, map);
      out.push(c);
      cx = sx;
      cy = sy;
    } else if (c.op === 'L') {
      pushLine(out, cx, cy, c.x, c.y, map);
      cx = c.x;
      cy = c.y;
    } else {
      // Courbe : N morceaux (de Casteljau), chacun ramené en cubique entre points déplacés.
      for (let i = 0; i < PIECES_CURVE; i++) {
        const t0 = i / PIECES_CURVE,
          t1 = (i + 1) / PIECES_CURVE;
        const seg = cubicPiece(cx, cy, c, t0, t1);
        const a1 = map(seg.x1, seg.y1),
          a2 = map(seg.x2, seg.y2),
          e = map(seg.x, seg.y);
        out.push({ op: 'C', x1: a1.x, y1: a1.y, x2: a2.x, y2: a2.y, x: e.x, y: e.y });
      }
      cx = c.x;
      cy = c.y;
    }
  }
  return out;
}

function pushLine(
  out: PathCommand[],
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  map: (x: number, y: number) => Vec,
) {
  // Une cubique par morceau, dont les poignées sont au tiers et aux deux tiers du morceau.
  for (let i = 0; i < PIECES_LINE; i++) {
    const a = i / PIECES_LINE,
      b = (i + 1) / PIECES_LINE;
    const pt = (t: number) => map(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t);
    const h1 = pt(a + (b - a) / 3),
      h2 = pt(a + ((b - a) * 2) / 3),
      e = pt(b);
    out.push({ op: 'C', x1: h1.x, y1: h1.y, x2: h2.x, y2: h2.y, x: e.x, y: e.y });
  }
}

/** Morceau [t0, t1] d'une cubique, sous forme de cubique (points de contrôle et arrivée). */
function cubicPiece(
  x0: number,
  y0: number,
  c: Extract<PathCommand, { op: 'C' }>,
  t0: number,
  t1: number,
): { x1: number; y1: number; x2: number; y2: number; x: number; y: number } {
  const at = (t: number) => {
    const u = 1 - t;
    return {
      x: u * u * u * x0 + 3 * u * u * t * c.x1 + 3 * u * t * t * c.x2 + t * t * t * c.x,
      y: u * u * u * y0 + 3 * u * u * t * c.y1 + 3 * u * t * t * c.y2 + t * t * t * c.y,
    };
  };
  const d = (t: number) => {
    const u = 1 - t;
    return {
      x: 3 * u * u * (c.x1 - x0) + 6 * u * t * (c.x2 - c.x1) + 3 * t * t * (c.x - c.x2),
      y: 3 * u * u * (c.y1 - y0) + 6 * u * t * (c.y2 - c.y1) + 3 * t * t * (c.y - c.y2),
    };
  };
  const a = at(t0),
    b = at(t1),
    da = d(t0),
    db = d(t1);
  const k = (t1 - t0) / 3;
  return { x1: a.x + da.x * k, y1: a.y + da.y * k, x2: b.x - db.x * k, y2: b.y - db.y * k, x: b.x, y: b.y };
}

/** Un objet que l'on sait déformer : une forme ou un tracé (pas un texte ni une image). */
function warpable(n: SceneNode): boolean {
  return n.type !== 'text' && n.type !== 'image' && n.type !== 'adjustment' && n.type !== 'group';
}

function leaves(nodes: SceneNode[], out: SceneNode[] = []): SceneNode[] {
  for (const n of nodes) {
    if (n.locked || !n.visible) continue;
    if (n.type === 'group') leaves(n.children, out);
    else out.push(n);
  }
  return out;
}

/** Y a-t-il quelque chose à déformer dans cette sélection ? */
export function canEnvelope(doc: PoulpeDocument, ids: string[]): boolean {
  const top = topLevelIds(doc, ids)
    .map((id) => findNode(doc, id)?.node)
    .filter((n): n is SceneNode => !!n);
  return leaves(top).some(warpable);
}

/**
 * Déforme les formes et tracés de la sélection (et ceux de ses groupes) : ils deviennent des
 * tracés qui suivent l'enveloppe, commune à toute la sélection. Renvoie les ids, ou null s'il n'y
 * avait rien à déformer.
 */
export function applyEnvelope(
  doc: PoulpeDocument,
  ids: string[],
  p: EnvelopeParams,
  name: string,
): string[] | null {
  const top = new Set(topLevelIds(doc, ids));
  const roots = [...walkDocument(doc)].filter((l) => top.has(l.node.id) && !l.node.locked).map((l) => l.node);
  const targets = leaves(roots).filter(warpable);
  if (!targets.length) return null;
  const outlines = targets.map((n) => worldOutline(n)!);
  let box: Box | null = null;
  for (const o of outlines) {
    const b = exactBounds(o);
    if (!b) continue;
    if (!box) box = { ...b };
    else {
      const x1 = Math.max(box.x + box.width, b.x + b.width),
        y1 = Math.max(box.y + box.height, b.y + b.height);
      box = { x: Math.min(box.x, b.x), y: Math.min(box.y, b.y), width: 0, height: 0 };
      box.width = x1 - box.x;
      box.height = y1 - box.y;
    }
  }
  if (!box) return null;
  const made = new Map<string, SceneNode>();
  targets.forEach((n, i) => {
    const warped = envelopeCommands(outlines[i], box!, p);
    const node = pathNodeFromWorld(warped, n, name);
    node.id = n.id;
    node.name = n.name;
    node.visible = n.visible;
    if (n.type === 'path' && n.fillRule) node.fillRule = n.fillRule;
    made.set(n.id, node);
  });
  const swap = (children: SceneNode[]) => {
    for (let i = 0; i < children.length; i++) {
      const c = children[i];
      if (made.has(c.id)) children[i] = made.get(c.id)!;
      else if (c.type === 'group') swap(c.children);
    }
  };
  for (const ab of doc.artboards) swap(ab.children);
  return [...made.keys()];
}

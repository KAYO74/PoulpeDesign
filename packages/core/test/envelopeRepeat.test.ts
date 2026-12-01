import { describe, expect, it } from 'vitest';
import {
  MAX_REPEAT,
  applyEnvelope,
  applyRepeat,
  canEnvelope,
  createDocument,
  createEllipse,
  createGroup,
  createImage,
  createRect,
  defaultRepeat,
  envelopeCommands,
  exactBounds,
  findNode,
  repeatCount,
  worldOutline,
  nodeBounds,
  type PathCommand,
} from '../src';

const rectPath = (x: number, y: number, w: number, h: number): PathCommand[] => [
  { op: 'M', x, y },
  { op: 'L', x: x + w, y },
  { op: 'L', x: x + w, y: y + h },
  { op: 'L', x, y: y + h },
  { op: 'Z' },
];

describe("déformation d'enveloppe", () => {
  const box = { x: 0, y: 0, width: 100, height: 60 };

  it('une force nulle ne change pas la forme', () => {
    const src = rectPath(0, 0, 100, 60);
    const out = envelopeCommands(src, box, { style: 'arc', bend: 0, vertical: false });
    const b = exactBounds(out)!;
    expect(b.x).toBeCloseTo(0);
    expect(b.y).toBeCloseTo(0);
    expect(b.width).toBeCloseTo(100);
    expect(b.height).toBeCloseTo(60);
  });

  it("l'arc plie le haut et le bas vers le haut, le milieu monte le plus", () => {
    const out = envelopeCommands(rectPath(0, 0, 100, 60), box, { style: 'arc', bend: 100, vertical: false });
    const b = exactBounds(out)!;
    expect(b.y).toBeLessThan(-20); // le milieu est monté
    expect(b.height).toBeCloseTo(60 + 30, 0); // les bords restent à leur place
  });

  it('en vertical, la déformation se fait sur l’autre axe', () => {
    const h = exactBounds(
      envelopeCommands(rectPath(0, 0, 100, 60), box, { style: 'arc', bend: 100, vertical: false }),
    )!;
    const v = exactBounds(
      envelopeCommands(rectPath(0, 0, 100, 60), box, { style: 'arc', bend: 100, vertical: true }),
    )!;
    expect(h.width).toBeCloseTo(100, 0);
    expect(v.height).toBeCloseTo(60, 0);
    expect(v.width).toBeGreaterThan(100);
  });

  it('chaque style donne un tracé valide, plus fin que la source', () => {
    for (const style of ['arc', 'bulge', 'flag', 'wave', 'twist', 'perspective'] as const) {
      const out = envelopeCommands(rectPath(0, 0, 100, 60), box, { style, bend: 60, vertical: false });
      expect(out.length).toBeGreaterThan(20);
      for (const c of out) {
        if (c.op === 'Z') continue;
        expect(Number.isFinite(c.x) && Number.isFinite(c.y)).toBe(true);
      }
    }
  });

  it('transforme les formes de la sélection en tracés, garde les ids, ignore texte et image', () => {
    const doc = createDocument({ width: 400, height: 300 });
    const rect = createRect({ x: 10, y: 10, width: 100, height: 60 });
    const circle = createEllipse({ x: 150, y: 20, width: 60, height: 60 });
    const grp = createGroup([circle], 'G');
    const img = createImage({ x: 0, y: 0, width: 20, height: 20, assetId: 'a' });
    doc.artboards[0].children.push(rect, grp, img);
    expect(canEnvelope(doc, [rect.id])).toBe(true);
    expect(canEnvelope(doc, [img.id])).toBe(false);
    const ids = applyEnvelope(
      doc,
      [rect.id, grp.id, img.id],
      { style: 'wave', bend: 50, vertical: false },
      'Courbe',
    )!;
    expect(ids.sort()).toEqual([circle.id, rect.id].sort());
    expect(findNode(doc, rect.id)!.node.type).toBe('path');
    expect(findNode(doc, circle.id)!.node.type).toBe('path');
    expect(findNode(doc, img.id)!.node.type).toBe('image');
    // Le rectangle, déformé, n'a plus la même boîte de contour.
    expect(worldOutline(findNode(doc, rect.id)!.node)!.length).toBeGreaterThan(20);
    expect(applyEnvelope(doc, [img.id], { style: 'arc', bend: 10, vertical: false }, 'x')).toBeNull();
  });
});

describe('répétition', () => {
  const setup = () => {
    const doc = createDocument({ width: 600, height: 600 });
    const r = createRect({ x: 100, y: 100, width: 50, height: 40 });
    doc.artboards[0].children.push(r);
    return { doc, r };
  };
  const copiesOf = (doc: ReturnType<typeof setup>['doc'], gid: string) =>
    (findNode(doc, gid)!.node as { children: { x: number; y: number; rotation: number; width: number }[] })
      .children;

  it('grille : cols × rows − 1 copies, espacées de la taille plus l’écart', () => {
    const { doc, r } = setup();
    const p = { mode: 'grid', cols: 3, rows: 2, gapX: 10, gapY: 20 } as const;
    expect(repeatCount(p)).toBe(5);
    const gid = applyRepeat(doc, [r.id], p, 'Répétition')!;
    const c = copiesOf(doc, gid);
    expect(c).toHaveLength(5);
    expect(c[0]).toMatchObject({ x: 160, y: 100 }); // (1,0)
    expect(c[2]).toMatchObject({ x: 100, y: 160 }); // (0,1)
    expect(c[4]).toMatchObject({ x: 220, y: 160 }); // (2,1)
    // L'original ne bouge pas, et le groupe est au-dessus.
    expect(findNode(doc, r.id)!.node).toMatchObject({ x: 100, y: 100 });
    expect(doc.artboards[0].children.at(-1)!.id).toBe(gid);
  });

  it('radiale : copies autour d’un centre, tournées ou non', () => {
    const { doc, r } = setup();
    const p = { mode: 'radial', count: 4, radius: 100, angle: 360, rotate: true } as const;
    const gid = applyRepeat(doc, [r.id], p, 'Répétition')!;
    const c = copiesOf(doc, gid);
    expect(c.map((n) => Math.round(n.rotation))).toEqual([90, 180, -90]);
    const doc2 = setup();
    const gid2 = applyRepeat(doc2.doc, [doc2.r.id], { ...p, rotate: false }, 'R')!;
    expect(copiesOf(doc2.doc, gid2).every((n) => n.rotation === 0)).toBe(true);
    // Les copies sont à la même distance du centre du cercle.
    const centre = { x: 125, y: 120 + 100 };
    for (const n of copiesOf(doc2.doc, gid2) as { x: number; y: number; width: number }[]) {
      const cx = n.x + 25,
        cy = n.y + 20;
      expect(Math.hypot(cx - centre.x, cy - centre.y)).toBeCloseTo(100, 3);
    }
  });

  it('miroir : l’image réfléchie est de l’autre côté, à la même taille', () => {
    const { doc, r } = setup();
    const gid = applyRepeat(doc, [r.id], { mode: 'mirror', axis: 'h', gap: 20 }, 'M')!;
    const c = copiesOf(doc, gid);
    expect(c).toHaveLength(1);
    // Axe à x = 150 + 10 : le bord droit (150) devient 170, la copie occupe 170–220.
    expect(c[0].x).toBeCloseTo(170);
    expect(c[0].width).toBeCloseTo(50);
    const both = applyRepeat(doc, [r.id], { mode: 'mirror', axis: 'both', gap: 0 }, 'M')!;
    expect(copiesOf(doc, both)).toHaveLength(3);
  });

  it('plafonne le nombre de copies', () => {
    const { doc, r } = setup();
    const gid = applyRepeat(doc, [r.id], { mode: 'grid', cols: 100, rows: 100, gapX: 0, gapY: 0 }, 'G')!;
    expect(copiesOf(doc, gid)).toHaveLength(MAX_REPEAT);
    expect(repeatCount({ mode: 'grid', cols: 100, rows: 100, gapX: 0, gapY: 0 })).toBe(MAX_REPEAT);
  });

  it('une sélection verrouillée ou vide ne donne rien', () => {
    const { doc, r } = setup();
    r.locked = true;
    expect(applyRepeat(doc, [r.id], defaultRepeat('grid', nodeBounds(r)), 'x')).toBeNull();
    expect(applyRepeat(doc, [], defaultRepeat('grid'), 'x')).toBeNull();
  });
});

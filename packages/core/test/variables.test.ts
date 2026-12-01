import { describe, expect, it } from 'vitest';
import {
  addMode,
  addVariable,
  boundPaint,
  createDocument,
  createRect,
  decodePoulpe,
  encodePoulpe,
  findNode,
  nextMode,
  removeMode,
  removeVariable,
  setActiveMode,
  setVariableColor,
  syncVariables,
  variableColor,
  variableUsage,
} from '../src';

function setup() {
  const doc = createDocument({ width: 200, height: 200 });
  const a = createRect({ x: 0, y: 0, width: 50, height: 50 });
  const b = createRect({ x: 60, y: 0, width: 50, height: 50 });
  doc.artboards[0].children.push(a, b);
  const bg = addVariable(doc, 'Fond', '#ffffff', 'Clair');
  const ink = addVariable(doc, 'Texte', '#111111', 'Clair');
  a.fill = boundPaint(doc, bg)!;
  a.stroke = { ...a.stroke, paint: boundPaint(doc, ink)! };
  doc.artboards[0].background = boundPaint(doc, bg)!;
  return { doc, a, b, bg, ink };
}
const fillOf = (doc: ReturnType<typeof setup>['doc'], id: string) =>
  (findNode(doc, id)!.node as { fill: { color: string } }).fill.color;

describe('variables de couleur', () => {
  it('crée un mode et une couleur par mode', () => {
    const { doc, bg } = setup();
    expect(doc.colorVars!.modes).toHaveLength(1);
    const dark = addMode(doc, 'Sombre', 'Clair');
    expect(doc.colorVars!.items[0].values[dark]).toBe('#ffffff'); // part du mode actif
    expect(variableColor(doc.colorVars, bg)).toBe('#ffffff');
  });

  it('changer la valeur recolore tous les objets liés, et eux seuls', () => {
    const { doc, a, b, bg } = setup();
    const light = doc.colorVars!.active;
    const bBefore = fillOf(doc, b.id);
    setVariableColor(doc, bg, light, '#fafafa');
    expect(fillOf(doc, a.id)).toBe('#fafafa');
    expect((doc.artboards[0].background as { color: string }).color).toBe('#fafafa');
    expect(fillOf(doc, b.id)).toBe(bBefore);
    expect(variableUsage(doc, bg)).toBe(2);
  });

  it('changer de mode applique les couleurs du mode (fond, remplissage, contour)', () => {
    const { doc, a, bg, ink } = setup();
    const dark = addMode(doc, 'Sombre', 'Clair');
    setVariableColor(doc, bg, dark, '#101010');
    setVariableColor(doc, ink, dark, '#eeeeee');
    expect(fillOf(doc, a.id)).toBe('#ffffff'); // toujours en mode clair
    expect(setActiveMode(doc, dark)).toBe(true);
    expect(fillOf(doc, a.id)).toBe('#101010');
    expect((a.stroke.paint as { color: string }).color).toBe('#eeeeee');
    expect((doc.artboards[0].background as { color: string }).color).toBe('#101010');
    expect(nextMode(doc)).toBe(true); // retour au clair
    expect(fillOf(doc, a.id)).toBe('#ffffff');
  });

  it('supprimer une variable détache les objets, qui gardent leur couleur', () => {
    const { doc, a, bg } = setup();
    removeVariable(doc, bg);
    expect(a.fill).toEqual({ type: 'solid', color: '#ffffff' });
    expect(variableUsage(doc, bg)).toBe(0);
  });

  it('supprimer un mode : le dernier reste, le mode actif bascule', () => {
    const { doc, a, bg } = setup();
    const light = doc.colorVars!.active;
    const dark = addMode(doc, 'Sombre', 'Clair');
    setVariableColor(doc, bg, dark, '#101010');
    setActiveMode(doc, dark);
    expect(removeMode(doc, dark)).toBe(true);
    expect(doc.colorVars!.active).toBe(light);
    expect(fillOf(doc, a.id)).toBe('#ffffff');
    expect(removeMode(doc, light)).toBe(false);
  });

  it('une couleur modifiée à la main (peinture sans lien) n’est plus touchée', () => {
    const { doc, a, bg } = setup();
    a.fill = { type: 'solid', color: '#ff0000' };
    setVariableColor(doc, bg, doc.colorVars!.active, '#00ff00');
    expect(fillOf(doc, a.id)).toBe('#ff0000');
    syncVariables(doc);
    expect(fillOf(doc, a.id)).toBe('#ff0000');
  });

  it('survit à l’enregistrement .poulpe', () => {
    const { doc, a } = setup();
    addMode(doc, 'Sombre', 'Clair');
    const back = decodePoulpe(encodePoulpe(doc));
    expect(back.colorVars?.modes.map((m) => m.name)).toEqual(['Clair', 'Sombre']);
    expect(back.colorVars?.items).toHaveLength(2);
    expect((findNode(back, a.id)!.node as { fill: { variable?: string } }).fill.variable).toBeTruthy();
  });
});

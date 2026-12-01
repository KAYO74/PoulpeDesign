import { newId } from './ids';
import type { Color, Paint, PoulpeDocument, SceneNode, Stroke } from './types';
import { isStyled } from './tree';

/*
 * Variables de couleur avec modes (clair, sombre, marque A…) : une variable a une couleur par
 * mode ; un objet y est lié par son remplissage ou son contour. Changer de mode ou la valeur
 * d'une variable recolore tous les objets liés. La couleur reste écrite dans chaque objet
 * (rendu et exports ne changent pas) ; seul `variable` indique le lien.
 */

export interface ColorMode {
  id: string;
  name: string;
}

export interface ColorVariable {
  id: string;
  name: string;
  /** Couleur par identifiant de mode. */
  values: Record<string, Color>;
}

export interface ColorVariables {
  modes: ColorMode[];
  /** Mode actif : celui dont les couleurs s'affichent. */
  active: string;
  items: ColorVariable[];
}

/** Les variables du document, créées avec un premier mode si besoin. */
export function ensureVariables(doc: PoulpeDocument, firstMode: string): ColorVariables {
  if (!doc.colorVars || !doc.colorVars.modes.length) {
    const id = newId('mode');
    doc.colorVars = { modes: [{ id, name: firstMode }], active: id, items: doc.colorVars?.items ?? [] };
  }
  return doc.colorVars;
}

/** Couleur d'une variable dans le mode actif (à défaut, dans son premier mode). */
export function variableColor(vars: ColorVariables | undefined, id: string): Color | null {
  const v = vars?.items.find((x) => x.id === id);
  if (!v) return null;
  return v.values[vars!.active] ?? Object.values(v.values)[0] ?? null;
}

export function addVariable(doc: PoulpeDocument, name: string, color: Color, firstMode: string): string {
  const vars = ensureVariables(doc, firstMode);
  const values: Record<string, Color> = {};
  for (const m of vars.modes) values[m.id] = color;
  const v: ColorVariable = { id: newId('var'), name, values };
  vars.items.push(v);
  return v.id;
}

export function renameVariable(doc: PoulpeDocument, id: string, name: string): void {
  const v = doc.colorVars?.items.find((x) => x.id === id);
  if (v) v.name = name;
}

/** Change la couleur d'une variable dans un mode, et recolore les objets liés. */
export function setVariableColor(doc: PoulpeDocument, id: string, modeId: string, color: Color): void {
  const v = doc.colorVars?.items.find((x) => x.id === id);
  if (!v) return;
  v.values[modeId] = color;
  syncVariables(doc);
}

/** Supprime une variable : les objets liés gardent leur couleur actuelle, sans lien. */
export function removeVariable(doc: PoulpeDocument, id: string): void {
  const vars = doc.colorVars;
  if (!vars) return;
  vars.items = vars.items.filter((v) => v.id !== id);
  syncVariables(doc);
}

/** Nouveau mode, qui part des couleurs du mode actif. */
export function addMode(doc: PoulpeDocument, name: string, firstMode: string): string {
  const vars = ensureVariables(doc, firstMode);
  const m: ColorMode = { id: newId('mode'), name };
  for (const v of vars.items)
    v.values[m.id] = v.values[vars.active] ?? Object.values(v.values)[0] ?? '#000000';
  vars.modes.push(m);
  return m.id;
}

export function renameMode(doc: PoulpeDocument, id: string, name: string): void {
  const m = doc.colorVars?.modes.find((x) => x.id === id);
  if (m) m.name = name;
}

/** Supprime un mode (il en reste toujours un). Faux si c'était le dernier. */
export function removeMode(doc: PoulpeDocument, id: string): boolean {
  const vars = doc.colorVars;
  if (!vars || vars.modes.length < 2 || !vars.modes.some((m) => m.id === id)) return false;
  vars.modes = vars.modes.filter((m) => m.id !== id);
  for (const v of vars.items) delete v.values[id];
  if (vars.active === id) vars.active = vars.modes[0].id;
  syncVariables(doc);
  return true;
}

/** Passe à un autre mode : tous les objets liés prennent les couleurs de ce mode. */
export function setActiveMode(doc: PoulpeDocument, id: string): boolean {
  const vars = doc.colorVars;
  if (!vars || !vars.modes.some((m) => m.id === id)) return false;
  vars.active = id;
  syncVariables(doc);
  return true;
}

/** Passe au mode suivant (pour une commande ou un raccourci). */
export function nextMode(doc: PoulpeDocument): boolean {
  const vars = doc.colorVars;
  if (!vars || vars.modes.length < 2) return false;
  const i = vars.modes.findIndex((m) => m.id === vars.active);
  return setActiveMode(doc, vars.modes[(i + 1) % vars.modes.length].id);
}

/** Nombre d'objets (fonds de page compris) liés à la variable. */
export function variableUsage(doc: PoulpeDocument, id: string): number {
  let n = 0;
  forEachPaint(doc, (p) => {
    if (p.type === 'solid' && p.variable === id) n++;
    return null;
  });
  return n;
}

/** Peinture unie liée à une variable, dans le mode actif. */
export function boundPaint(doc: PoulpeDocument, id: string): Paint | null {
  const color = variableColor(doc.colorVars, id);
  return color ? { type: 'solid', color, variable: id } : null;
}

/**
 * Parcourt toutes les peintures du document (fonds, remplissages, contours) ; `fn` renvoie la
 * peinture de remplacement, ou null pour la laisser telle quelle.
 */
function forEachPaint(doc: PoulpeDocument, fn: (p: Paint) => Paint | null): void {
  // On n'écrit que ce qui change : le document peut être figé (lecture seule).
  const stroke = (s: Stroke): Stroke | null => {
    const next = fn(s.paint);
    return next ? { ...s, paint: next } : null;
  };
  const visit = (n: SceneNode) => {
    if (n.type === 'group') {
      n.children.forEach(visit);
      return;
    }
    if (!isStyled(n)) return;
    const f = fn(n.fill);
    if (f) n.fill = f;
    const st = stroke(n.stroke);
    if (st) n.stroke = st;
    if (n.strokes) {
      const list = n.strokes.map((x) => stroke(x) ?? x);
      if (list.some((x, i) => x !== n.strokes![i])) n.strokes = list;
    }
  };
  for (const ab of doc.artboards) {
    const b = fn(ab.background);
    if (b) ab.background = b;
    ab.children.forEach(visit);
  }
  // Les symboles gardent leurs propres objets : ils suivent aussi les variables.
  for (const sym of Object.values(doc.symbols ?? {})) sym.children.forEach(visit);
}

/** Remet dans chaque objet lié la couleur de sa variable (et détache ceux dont la variable n'existe plus). */
export function syncVariables(doc: PoulpeDocument): void {
  const vars = doc.colorVars;
  forEachPaint(doc, (p) => {
    if (p.type !== 'solid' || !p.variable) return null;
    const color = variableColor(vars, p.variable);
    if (color === null) return { type: 'solid', color: p.color };
    return color === p.color ? null : { type: 'solid', color, variable: p.variable };
  });
}

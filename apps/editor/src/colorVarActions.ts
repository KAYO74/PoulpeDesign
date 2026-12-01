import {
  addMode,
  addVariable,
  boundPaint,
  removeMode,
  removeVariable,
  renameMode,
  renameVariable,
  setActiveMode,
  setVariableColor,
} from '@poulpe/core';
import { setPaint } from './actions';
import { t } from './i18n';
import { editor, ui } from './store';

/* Variables de couleur et modes : chaque action est une étape d'historique. */

const firstMode = () => t('colorvar.modeLight');

export function openColorVariables(): void {
  ui.set({ dialog: 'colorVars' });
}

/** Nouvelle variable de la couleur donnée ; renvoie son id. */
export function createVariable(color: string, name?: string): string {
  let id = '';
  editor.apply('history.colorVar', (d) => {
    const n = (d.colorVars?.items.length ?? 0) + 1;
    id = addVariable(d, name ?? t('colorvar.defaultName', { n }), color, firstMode());
  });
  return id;
}

/** Lie le remplissage ou le contour de la sélection à une variable. */
export function bindToVariable(target: 'fill' | 'stroke', id: string): void {
  const paint = boundPaint(editor.doc, id);
  if (paint) setPaint(target, paint);
}

export function setVariable(id: string, modeId: string, color: string): void {
  editor.apply('history.colorVar', (d) => setVariableColor(d, id, modeId, color));
}

export function renameVar(id: string, name: string): void {
  editor.apply('history.colorVar', (d) => renameVariable(d, id, name));
}

export function deleteVar(id: string): void {
  editor.apply('history.colorVar', (d) => removeVariable(d, id));
}

export function createMode(): void {
  editor.apply('history.colorMode', (d) => {
    addMode(d, t('colorvar.defaultMode', { n: (d.colorVars?.modes.length ?? 1) + 1 }), firstMode());
  });
}

export function renameModeAction(id: string, name: string): void {
  editor.apply('history.colorMode', (d) => renameMode(d, id, name));
}

export function deleteMode(id: string): void {
  editor.apply('history.colorMode', (d) => void removeMode(d, id));
}

export function switchMode(id: string): void {
  editor.apply('history.colorMode', (d) => void setActiveMode(d, id));
}

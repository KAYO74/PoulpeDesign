import {
  applyEnvelope,
  applyRepeat,
  canEnvelope,
  repeatCount,
  selectionBounds,
  topLevelIds,
  defaultRepeat,
  type EnvelopeParams,
  type RepeatMode,
  type RepeatParams,
} from '@poulpe/core';
import { t } from './i18n';
import { editor, ui } from './store';

/*
 * Déformation d'enveloppe et répétition : chaque fenêtre travaille dans un geste de l'éditeur.
 * L'aperçu s'affiche dans le document, Appliquer en fait une seule étape d'historique, Annuler
 * revient à l'état d'avant.
 */

export function canEnvelopeSel(): boolean {
  return canEnvelope(editor.doc, editor.selection);
}

export function canRepeatSel(): boolean {
  return topLevelIds(editor.doc, editor.selection).length > 0;
}

export function openEnvelope(): void {
  if (!canEnvelopeSel()) return;
  editor.begin();
  ui.set({ dialog: 'envelope' });
}

export function openRepeat(): void {
  if (!canRepeatSel()) return;
  editor.begin();
  ui.set({ dialog: 'repeat' });
}

export function previewEnvelope(p: EnvelopeParams): void {
  const ids = editor.selection;
  editor.preview((d) => {
    applyEnvelope(d, ids, p, t('name.curve'));
  });
}

export function previewRepeat(p: RepeatParams): void {
  const ids = editor.selection;
  editor.preview((d) => {
    applyRepeat(d, ids, p, t('repeat.name'));
  });
}

export function repeatDefaults(mode: RepeatMode): RepeatParams {
  return defaultRepeat(mode, selectionBounds(editor.doc, editor.selection));
}

export { repeatCount };

/** Ferme la fenêtre : garde (une étape d'historique) ou abandonne l'aperçu. */
export function closeGesture(keep: boolean, label: string): void {
  ui.set({ dialog: null });
  if (keep) editor.commit(label);
  else editor.cancel();
}

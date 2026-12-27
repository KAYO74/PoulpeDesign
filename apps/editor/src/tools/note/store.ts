import { Store, editor } from '../../store';

/* Note choisie (celle dont on lit ou écrit le texte dans la barre contextuelle). */
export const noteStore = new Store<{ selected: string | null }>({ selected: null });

export function deleteNote(id: string): void {
  flushDraft();
  editor.apply('history.noteDelete', (d) => {
    d.notes = (d.notes ?? []).filter((n) => n.id !== id);
    if (!d.notes.length) delete d.notes;
    return [];
  });
  if (noteStore.get().selected === id) noteStore.set({ selected: null });
}

/*
 * Texte en cours d'écriture, gardé avec l'identifiant de SA note : un clic sur une autre note (ou sur
 * l'image) fait perdre le focus au champ après le changement de note, il ne faut pas écrire le texte
 * dans la mauvaise.
 */
let draft: { id: string; text: string } | null = null;

export function setDraft(id: string, text: string): void {
  draft = { id, text };
}

/** Enregistre le texte en cours dans sa note (une seule étape d'historique), puis l'oublie. */
export function flushDraft(): void {
  const d = draft;
  draft = null;
  if (!d) return;
  const n = editor.doc.notes?.find((q) => q.id === d.id);
  if (!n || n.text === d.text) return;
  editor.apply('history.noteEdit', (doc) => {
    const q = doc.notes?.find((x) => x.id === d.id);
    if (q) q.text = d.text;
    return [];
  });
}

/** Donne le focus au champ de texte une fois la barre mise à jour. */
export function focusNoteField(): void {
  document.querySelector<HTMLInputElement>('[data-testid=note-text]')?.focus();
  setTimeout(() => {
    requestAnimationFrame(() => document.querySelector<HTMLInputElement>('[data-testid=note-text]')?.focus());
  }, 0);
}

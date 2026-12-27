import { Store, editor } from '../../store';

/* Note choisie (celle dont on lit ou écrit le texte dans la barre contextuelle). */
export const noteStore = new Store<{ selected: string | null }>({ selected: null });

export function deleteNote(id: string): void {
  editor.apply('history.noteDelete', (d) => {
    d.notes = (d.notes ?? []).filter((n) => n.id !== id);
    if (!d.notes.length) delete d.notes;
    return [];
  });
  if (noteStore.get().selected === id) noteStore.set({ selected: null });
}

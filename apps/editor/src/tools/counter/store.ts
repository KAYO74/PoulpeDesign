import type { Vec } from '@poulpe/core';
import { Store, editor } from '../../store';

/* Marques du Compteur (Persona Photo), en pixels du document, dans l'ordre où elles sont posées. */

export const counterStore = new Store<{ marks: Vec[] }>({ marks: [] });

export function clearCounter(): void {
  counterStore.set({ marks: [] });
}

/* Les marques suivent le document : si on en change, elles repartent de zéro. */
let docId = editor.doc.id;
editor.subscribe(() => {
  if (editor.doc.id === docId) return;
  docId = editor.doc.id;
  if (counterStore.get().marks.length) clearCounter();
});

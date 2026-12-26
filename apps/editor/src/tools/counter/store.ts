import type { Vec } from '@poulpe/core';
import { Store } from '../../store';

/* Marques du Compteur (Persona Photo), en pixels du document, dans l'ordre où elles sont posées. */

export const counterStore = new Store<{ marks: Vec[] }>({ marks: [] });

export function clearCounter(): void {
  counterStore.set({ marks: [] });
}

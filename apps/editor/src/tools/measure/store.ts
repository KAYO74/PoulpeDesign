import type { Vec } from '@poulpe/core';
import { Store } from '../../store';

/* Points de l'Échantillonneur de couleur et trait de la Règle (Persona Photo), en pixels du document. */

export const MAX_SAMPLES = 4;

export interface Sample extends Vec {
  /** Couleur lue au dernier dessin, « #rrggbb ». */
  hex?: string;
}

export interface MeasureState {
  samples: Sample[];
  ruler: { a: Vec; b: Vec } | null;
}

export const measureStore = new Store<MeasureState>({ samples: [], ruler: null });

export function clearSamples(): void {
  measureStore.set({ samples: [] });
}

export function clearRuler(): void {
  measureStore.set({ ruler: null });
}

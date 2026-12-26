import { findArtboard } from '@poulpe/core';
import { Store, editor } from '../../store';

/*
 * Grille de perspective : points de fuite et ligne d'horizon, en pixels du document. C'est une aide
 * au dessin, qui n'entre pas dans le document : elle reste à l'écran jusqu'à ce qu'on la retire.
 */

export type GridMode = 'one' | 'two';

export interface GridState {
  on: boolean;
  mode: GridMode;
  /** Hauteur de l'horizon. */
  y: number;
  /** Points de fuite (le second ne sert qu'en mode « deux points »). */
  x1: number;
  x2: number;
  /** Nombre de droites qui partent de chaque point de fuite. */
  density: number;
}

export const gridStore = new Store<GridState>({ on: false, mode: 'one', y: 0, x1: 0, x2: 0, density: 24 });

/** Pose la grille sur le plan de travail actif : l'horizon au tiers haut, les points de fuite écartés. */
export function placeGrid(mode: GridMode = gridStore.get().mode): void {
  const ab = findArtboard(editor.doc, editor.getState().activeArtboardId);
  const x = ab?.x ?? 0,
    y = ab?.y ?? 0,
    w = ab?.width ?? 1000,
    h = ab?.height ?? 1000;
  gridStore.set({
    on: true,
    mode,
    y: y + h * 0.4,
    x1: mode === 'one' ? x + w / 2 : x + w * 0.05,
    x2: x + w * 0.95,
  });
}

export function clearGrid(): void {
  gridStore.set({ on: false });
}

import { useSyncExternalStore } from 'react';

/*
 * Fichiers ouverts ou enregistrés récemment (Fichier > Ouvrir un fichier récent), comme dans
 * Photoshop et Affinity. Appli de bureau seulement : le navigateur ne peut pas rouvrir un fichier
 * par son chemin. Gardé dans le stockage local.
 */

const KEY = 'poulpe.recent';
const MAX = 10;

function load(): string[] {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? '[]');
    return Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string').slice(0, MAX) : [];
  } catch {
    return [];
  }
}

let list: string[] = load();
const listeners = new Set<() => void>();

function save(next: string[]): void {
  list = next;
  listeners.forEach((l) => l());
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* stockage indisponible */
  }
}

/** Liste des chemins, le plus récent d'abord. */
export const recentFiles = (): string[] => list;
export function subscribeRecent(fn: () => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}
export const useRecentFiles = (): string[] => useSyncExternalStore(subscribeRecent, recentFiles);

/** Ajoute un chemin en tête (un document sans chemin, comme ceux du navigateur, est ignoré). */
export function rememberRecent(path: string | null | undefined): void {
  if (!path || !/[\\/]/.test(path)) return;
  save([path, ...list.filter((p) => p !== path)].slice(0, MAX));
}

export function forgetRecent(path: string): void {
  save(list.filter((p) => p !== path));
}

export function clearRecent(): void {
  save([]);
}

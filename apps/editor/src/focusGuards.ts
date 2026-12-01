/* Où le clavier appartient au champ qui a le focus, et où les raccourcis du document restent valables. */

const NON_TEXT_INPUTS = new Set([
  'checkbox',
  'radio',
  'range',
  'color',
  'button',
  'submit',
  'reset',
  'file',
  'image',
]);
const FIELD = 'input, textarea, select, [contenteditable="true"]';

/** Le focus est dans un champ où l'on tape du texte ou un nombre (pas une case, un curseur, une couleur…). */
export function isTextEntry(el: Element | null): boolean {
  const f = el?.closest(FIELD) as HTMLElement | null;
  if (!f) return false;
  if (f instanceof HTMLInputElement) return !NON_TEXT_INPUTS.has(f.type);
  return !(f instanceof HTMLSelectElement);
}

/**
 * Un raccourci du document doit-il laisser la main au champ qui a le focus ? Les champs de texte
 * gardent tout le clavier ; une case, un curseur, une couleur ou une liste ne gardent que les touches
 * sans Ctrl ni Cmd (flèches, Espace, lettres) : Ctrl+Z annule bien dans le document.
 */
export function fieldOwnsKey(e: { ctrlKey: boolean; metaKey: boolean }, el: Element | null): boolean {
  if (!el?.closest(FIELD)) return false;
  if (isTextEntry(el)) return true;
  return !(e.ctrlKey || e.metaKey);
}

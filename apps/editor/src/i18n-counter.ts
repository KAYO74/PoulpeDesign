/*
 * Textes du Compteur de la Persona Photo.
 */

export const frCounter = {
  'tool.counter': 'Compteur',
  'hint.counter': 'clic pour poser une marque numérotée, glisser pour la déplacer, Alt+clic pour la retirer.',
  'tip.counter.desc': 'Comptez des objets sur une image.',
  'tip.counter.how':
    '**Cliquer** pour poser une marque, **glisser** pour la déplacer, **Alt**+**Cliquer** pour la retirer, **Suppr** pour tout effacer.',
  'counter.total': 'Total : {n}',
};

export const enCounter: Record<keyof typeof frCounter, string> = {
  'tool.counter': 'Counter',
  'hint.counter': 'click to drop a numbered mark, drag to move it, Alt+click to remove it.',
  'tip.counter.desc': 'Count objects in an image.',
  'tip.counter.how':
    '**Click** to drop a mark, **drag** to move it, **Alt**+**Click** to remove it, **Delete** to clear all.',
  'counter.total': 'Total: {n}',
};

export type MessageKeyCounter = keyof typeof frCounter;

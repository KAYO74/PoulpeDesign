/*
 * Textes de la barre d'actions sous la sélection.
 */

export const frSelBar = {
  'selbar.label': 'Actions rapides sur la sélection',
  'selbar.pref': 'Barre d’actions sous la sélection',
  'cursors.simple': 'Curseurs simples du système (clic toujours sous la pointe)',
};

export type MessageKeySelBar = keyof typeof frSelBar;

export const enSelBar: Record<MessageKeySelBar, string> = {
  'selbar.label': 'Quick actions for the selection',
  'selbar.pref': 'Quick-actions bar under the selection',
  'cursors.simple': 'Simple system cursors (click always under the pointer tip)',
};

/*
 * Onglets de documents : ouvrir plusieurs projets à la fois.
 */

export const frDocTabs = {
  'tabs.new': 'Nouveau document',
  'tabs.close': 'Fermer le document',
  'tabs.rename': 'Double-cliquer pour renommer',
  'history.renameDoc': 'Document renommé',
  'file.unsavedAll': 'Des documents ont des modifications non enregistrées. Continuer quand même ?',
} as const;

export type MessageKeyDocTabs = keyof typeof frDocTabs;

export const enDocTabs: Record<MessageKeyDocTabs, string> = {
  'tabs.new': 'New document',
  'tabs.close': 'Close document',
  'tabs.rename': 'Double-click to rename',
  'history.renameDoc': 'Document renamed',
  'file.unsavedAll': 'Some documents have unsaved changes. Continue anyway?',
};

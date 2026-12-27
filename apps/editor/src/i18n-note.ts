/*
 * Textes de l'outil Note.
 */

export const frNote = {
  'tool.note': 'Note',
  'history.note': 'Note',
  'history.noteEdit': 'Texte de la note',
  'history.noteMove': 'Déplacer la note',
  'history.noteDelete': 'Supprimer la note',
  'hint.note': 'clic pour poser une note, glisser pour la déplacer, Alt+clic ou Suppr pour la retirer.',
  'tip.note.desc': 'Laissez un commentaire sur le document, jamais exporté.',
  'tip.note.how':
    '**Cliquer** pour poser une note et l’écrire dans la barre du haut, **glisser** pour la déplacer, **Alt**+**Cliquer** ou **Suppr** pour la retirer.',
  'note.count': '{n} note(s)',
  'note.placeholder': 'Écrire la note…',
  'note.delete': 'Supprimer',
  'note.empty': 'Cliquez sur l’image pour poser une note.',
};

export const enNote: Record<keyof typeof frNote, string> = {
  'tool.note': 'Note',
  'history.note': 'Note',
  'history.noteEdit': 'Note text',
  'history.noteMove': 'Move note',
  'history.noteDelete': 'Delete note',
  'hint.note': 'click to drop a note, drag to move it, Alt+click or Delete to remove it.',
  'tip.note.desc': 'Leave a comment on the document, never exported.',
  'tip.note.how':
    '**Click** to drop a note and write it in the top bar, **drag** to move it, **Alt**+**Click** or **Delete** to remove it.',
  'note.count': '{n} note(s)',
  'note.placeholder': 'Write the note…',
  'note.delete': 'Delete',
  'note.empty': 'Click on the image to drop a note.',
};

export type MessageKeyNote = keyof typeof frNote;

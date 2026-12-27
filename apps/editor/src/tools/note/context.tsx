import { useEffect, useState } from 'react';
import { useT } from '../../i18n';
import { editor, useEditor, useStore } from '../../store';
import { deleteNote, noteStore } from './store';

/* Barre contextuelle de l'outil Note : le texte de la note choisie. */

export function NoteContext() {
  const t = useT();
  const selected = useStore(noteStore, (s) => s.selected);
  const notes = useEditor().doc.notes ?? [];
  const note = notes.find((n) => n.id === selected) ?? null;
  const [text, setText] = useState(note?.text ?? '');
  useEffect(() => setText(note?.text ?? ''), [note?.id, note?.text]);

  const commit = () => {
    if (!note || text === note.text) return;
    editor.apply('history.noteEdit', (d) => {
      const n = d.notes?.find((q) => q.id === note.id);
      if (n) n.text = text;
      return [];
    });
  };

  return (
    <>
      <span className="measure-chip" data-testid="note-count">
        {t('note.count', { n: notes.length })}
      </span>
      {note ? (
        <>
          <input
            className="field"
            style={{ width: 280 }}
            data-testid="note-text"
            autoFocus
            value={text}
            placeholder={t('note.placeholder')}
            onChange={(e) => setText(e.target.value)}
            onBlur={commit}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                commit();
                (e.target as HTMLInputElement).blur();
              }
              e.stopPropagation();
            }}
          />
          <button className="btn small" data-testid="note-delete" onClick={() => deleteNote(note.id)}>
            {t('note.delete')}
          </button>
        </>
      ) : (
        <span className="ctx-dim">{t('note.empty')}</span>
      )}
    </>
  );
}

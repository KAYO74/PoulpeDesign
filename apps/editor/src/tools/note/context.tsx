import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useT } from '../../i18n';
import { useEditor, useStore } from '../../store';
import { deleteNote, flushDraft, noteStore, setDraft } from './store';

/* Barre contextuelle de l'outil Note : le texte de la note choisie. */

export function NoteContext() {
  const t = useT();
  const selected = useStore(noteStore, (s) => s.selected);
  const notes = useEditor().doc.notes ?? [];
  const note = notes.find((n) => n.id === selected) ?? null;
  const [text, setText] = useState(note?.text ?? '');
  useEffect(() => setText(note?.text ?? ''), [note?.id, note?.text]);

  const field = useRef<HTMLInputElement>(null);
  // Le champ prend le focus dès qu'une note est choisie : on peut écrire tout de suite.
  useLayoutEffect(() => {
    if (note?.id) field.current?.focus();
  }, [note?.id]);

  const commit = () => flushDraft();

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
            ref={field}
            value={text}
            placeholder={t('note.placeholder')}
            onChange={(e) => {
              setText(e.target.value);
              if (note) setDraft(note.id, e.target.value);
            }}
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

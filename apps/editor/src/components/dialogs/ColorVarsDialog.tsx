import { useEffect, useRef, useState } from 'react';
import { variableUsage } from '@poulpe/core';
import { useT } from '../../i18n';
import {
  createMode,
  createVariable,
  deleteMode,
  deleteVar,
  renameModeAction,
  renameVar,
  setVariable,
  switchMode,
} from '../../colorVarActions';
import { useEditor } from '../../store';
import { Modal } from './Modal';
import { close } from './close';

/** Couleur choisie avec le sélecteur du système : appliquée quand il se ferme (une étape d'historique). */
function ColorCell({
  value,
  label,
  testId,
  onCommit,
}: {
  value: string;
  label: string;
  testId: string;
  onCommit: (c: string) => void;
}) {
  const ref = useRef<HTMLInputElement>(null);
  const [draft, setDraft] = useState(value);
  useEffect(() => setDraft(value), [value]);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const fn = () => onCommit(el.value);
    el.addEventListener('change', fn);
    return () => el.removeEventListener('change', fn);
  });
  return (
    <input
      ref={ref}
      type="color"
      className="color-input"
      aria-label={label}
      data-testid={testId}
      value={draft.slice(0, 7)}
      onChange={(e) => setDraft(e.target.value)}
    />
  );
}

/** Variables de couleur : une couleur par mode, un mode actif ; les objets liés suivent. */
export function ColorVarsDialog() {
  const t = useT();
  const { doc } = useEditor();
  const vars = doc.colorVars;
  const modes = vars?.modes ?? [];
  const items = vars?.items ?? [];
  const cols = { gridTemplateColumns: `150px repeat(${modes.length}, minmax(110px, 1fr)) 70px` };
  return (
    <Modal title={t('colorvar.title')} onClose={close} wide={modes.length >= 3} xl={modes.length >= 4}>
      <p className="note">{t('colorvar.hint')}</p>
      {items.length === 0 ? (
        <p className="note">{t('colorvar.empty')}</p>
      ) : (
        <div className="cvars" data-testid="colorvars">
          <div className="cvars-row cvars-head" style={cols}>
            <span />
            {modes.map((m) => (
              <span key={m.id} className="cvars-mode">
                <input
                  className="field"
                  value={m.name}
                  aria-label={t('colorvar.modeName')}
                  data-testid={`cvar-mode-name-${m.id}`}
                  onChange={(e) => renameModeAction(m.id, e.target.value)}
                />
                <button
                  className={`btn small${vars?.active === m.id ? ' primary' : ''}`}
                  data-testid={`cvar-mode-use-${m.id}`}
                  aria-pressed={vars?.active === m.id}
                  onClick={() => switchMode(m.id)}
                >
                  {vars?.active === m.id ? t('colorvar.active') : t('colorvar.use')}
                </button>
                {modes.length > 1 && (
                  <button
                    className="btn small"
                    aria-label={t('colorvar.deleteMode')}
                    title={t('colorvar.deleteMode')}
                    data-testid={`cvar-mode-del-${m.id}`}
                    onClick={() => deleteMode(m.id)}
                  >
                    ×
                  </button>
                )}
              </span>
            ))}
            <span />
          </div>
          {items.map((v) => (
            <div key={v.id} className="cvars-row" style={cols} data-testid={`cvar-${v.id}`}>
              <input
                className="field"
                value={v.name}
                aria-label={t('colorvar.name')}
                data-testid={`cvar-name-${v.id}`}
                onChange={(e) => renameVar(v.id, e.target.value)}
              />
              {modes.map((m) => (
                <ColorCell
                  key={m.id}
                  value={v.values[m.id] ?? '#000000'}
                  label={`${v.name} · ${m.name}`}
                  testId={`cvar-color-${v.id}-${m.id}`}
                  onCommit={(c) => setVariable(v.id, m.id, c)}
                />
              ))}
              <span className="cvars-end">
                <span className="note" title={t('colorvar.usage')}>
                  {variableUsage(doc, v.id)}
                </span>
                <button
                  className="btn small"
                  aria-label={t('colorvar.delete')}
                  title={t('colorvar.delete')}
                  data-testid={`cvar-del-${v.id}`}
                  onClick={() => deleteVar(v.id)}
                >
                  ×
                </button>
              </span>
            </div>
          ))}
        </div>
      )}
      <footer>
        <button className="btn" data-testid="cvar-add" onClick={() => createVariable('#808080')}>
          {t('colorvar.add')}
        </button>
        <button
          className="btn"
          data-testid="cvar-add-mode"
          onClick={createMode}
          disabled={items.length === 0 && modes.length === 0}
        >
          {t('colorvar.addMode')}
        </button>
        <span className="spacer" />
        <button className="btn primary" onClick={close}>
          {t('colorvar.done')}
        </button>
      </footer>
    </Modal>
  );
}

import { useState } from 'react';
import { useT } from '../i18n';
import { closeTab, openTab, switchTab, tabInfo, useTabs } from '../docTabs';
import { editor, ui, useEditor, useUi } from '../store';
import { Icon } from './Icon';

/** Onglets des documents ouverts, avec « + » pour en ouvrir un nouveau. */
export function DocTabs() {
  const t = useT();
  const { tabs, activeId } = useTabs();
  // Relit l'onglet actif quand son nom, son fichier ou son état « modifié » changent.
  useEditor();
  useUi((s) => s.filePath);
  // Onglet dont le nom est en cours de modification (toujours l'onglet actif).
  const [renaming, setRenaming] = useState<string | null>(null);
  const finish = (value: string | null) => {
    setRenaming(null);
    const name = value?.trim().replace(/\s+/g, ' ').slice(0, 120);
    if (name && name !== editor.doc.name)
      editor.apply('history.renameDoc', (d) => {
        d.name = name;
        return [];
      });
  };
  return (
    <div className="doc-tabs" role="tablist">
      {tabs.map((tab) => {
        const info = tabInfo(tab);
        const name = info.name;
        const active = tab.id === activeId;
        return (
          <span
            key={tab.id}
            className="doc-tab"
            role="tab"
            aria-selected={active}
            tabIndex={0}
            data-testid="doc-tab"
            onClick={() => switchTab(tab.id)}
            onAuxClick={(e) => e.button === 1 && closeTab(tab.id)}
            onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && switchTab(tab.id)}
          >
            {info.dirty && <span className="dot" aria-hidden="true" />}
            {renaming === tab.id && active ? (
              <input
                className="doc-tab-input"
                data-testid="doc-tab-input"
                defaultValue={name}
                maxLength={120}
                autoFocus
                aria-label={t('tabs.rename')}
                size={Math.max(8, Math.min(40, name.length + 2))}
                onFocus={(e) => e.currentTarget.select()}
                onClick={(e) => e.stopPropagation()}
                onKeyDown={(e) => {
                  e.stopPropagation();
                  if (e.key === 'Enter') finish(e.currentTarget.value);
                  else if (e.key === 'Escape') finish(null);
                }}
                onBlur={(e) => finish(e.currentTarget.value)}
              />
            ) : (
              <span
                className="doc-tab-name"
                title={t('tabs.rename')}
                onDoubleClick={() => {
                  switchTab(tab.id);
                  setRenaming(tab.id);
                }}
              >
                {name}
              </span>
            )}
            <button
              className="doc-tab-close"
              aria-label={t('tabs.close')}
              title={t('tabs.close')}
              onClick={(e) => {
                e.stopPropagation();
                closeTab(tab.id);
              }}
            >
              <Icon name="close" size={10} />
            </button>
          </span>
        );
      })}
      <button
        className="doc-tab-new"
        aria-label={t('tabs.new')}
        title={t('tabs.new')}
        data-testid="doc-tab-new"
        onClick={() => {
          openTab();
          // Comme dans Affinity : le nouvel onglet propose tout de suite la taille du document.
          ui.set({ dialog: 'new' });
        }}
      >
        <Icon name="plus" size={12} />
      </button>
    </div>
  );
}

import { useT } from '../../i18n';
import { useStore } from '../../store';
import { Slider } from '../../components/PhotoContext';
import { Select } from '../../components/fields';
import { clearGrid, gridStore, setGridMode, type GridMode } from './store';

/* Barre contextuelle de la Grille de perspective. */

export function PerspectiveGridContext() {
  const t = useT();
  const g = useStore(gridStore, (s) => s);
  return (
    <>
      <Select<GridMode>
        label={t('grid.mode')}
        testId="grid-mode"
        value={g.mode}
        options={(['one', 'two'] as const).map((m) => ({ value: m, label: t(`grid.${m}`) }))}
        onChange={(mode) => setGridMode(mode)}
      />
      <Slider
        label={t('grid.density')}
        value={g.density}
        min={6}
        max={72}
        testId="grid-density"
        onChange={(density) => gridStore.set({ density })}
      />
      <button className="btn small" data-testid="grid-clear" disabled={!g.on} onClick={clearGrid}>
        {t('grid.remove')}
      </button>
    </>
  );
}

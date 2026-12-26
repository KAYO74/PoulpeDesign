import { useT } from '../../i18n';
import { useStore } from '../../store';
import { clearCounter, counterStore } from './store';

/* Barre contextuelle du Compteur. */

export function CounterContext() {
  const t = useT();
  const n = useStore(counterStore, (s) => s.marks.length);
  return (
    <>
      <span className="measure-chip" data-testid="counter-total">
        {t('counter.total', { n })}
      </span>
      <button className="btn small" data-testid="counter-clear" disabled={!n} onClick={clearCounter}>
        {t('measure.clear')}
      </button>
    </>
  );
}

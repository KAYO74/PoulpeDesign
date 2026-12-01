import { NumberField } from '../../components/fields';
import { useT } from '../../i18n';
import { useUi } from '../../store';
import { rotateViewBy, setViewRotation } from './index';

/* Barre contextuelle de l'outil Rotation de la vue. */

export function RotateContext() {
  const t = useT();
  const rot = useUi((s) => s.viewRotation);
  return (
    <>
      <NumberField
        label={t('rotate.angle')}
        value={rot}
        min={-180}
        max={180}
        step={1}
        decimals={1}
        unit="°"
        testId="view-angle"
        onChange={(v) => v !== null && setViewRotation(v)}
      />
      <button className="btn small" data-testid="view-rotate-left" onClick={() => rotateViewBy(-90)}>
        {t('rotate.left90')}
      </button>
      <button className="btn small" data-testid="view-rotate-right" onClick={() => rotateViewBy(90)}>
        {t('rotate.right90')}
      </button>
      <button
        className="btn small"
        data-testid="view-rotate-reset"
        disabled={rot === 0}
        onClick={() => setViewRotation(0)}
      >
        {t('rotate.reset')}
      </button>
      <span className="ctx-dim">{t('rotate.hint')}</span>
    </>
  );
}

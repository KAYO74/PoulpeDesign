import { formatMeasure, measureLine } from '@poulpe/core';
import { useT } from '../../i18n';
import { useStore } from '../../store';
import { clearRuler, clearSamples, measureStore } from './store';

/* Barres contextuelles de l'Échantillonneur de couleur et de la Règle. */

export function SamplerContext() {
  const t = useT();
  const samples = useStore(measureStore, (s) => s.samples);
  return (
    <>
      {samples.length === 0 ? (
        <span className="ctx-dim">{t('measure.empty')}</span>
      ) : (
        samples.map((p, i) => (
          <span
            key={i}
            className="measure-chip"
            data-testid={`sample-${i + 1}`}
            title={t('measure.point', { n: i + 1 })}
          >
            <i className="measure-dot" style={{ background: p.hex ?? 'transparent' }} />
            {i + 1} {p.hex ?? '—'}
          </span>
        ))
      )}
      <button
        className="btn small"
        data-testid="measure-clear"
        disabled={!samples.length}
        onClick={clearSamples}
      >
        {t('measure.clear')}
      </button>
    </>
  );
}

export function RulerContext() {
  const t = useT();
  const ruler = useStore(measureStore, (s) => s.ruler);
  const m = ruler ? measureLine(ruler.a, ruler.b) : null;
  return (
    <>
      {m ? (
        <span className="measure-chip" data-testid="ruler-readout">
          {t('measure.length')} {formatMeasure(m.length)} px · {t('measure.angle')} {formatMeasure(m.angle)}°
          · Δx {formatMeasure(m.dx)} · Δy {formatMeasure(m.dy)}
        </span>
      ) : (
        <span className="ctx-dim">{t('measure.rulerEmpty')}</span>
      )}
      <button className="btn small" data-testid="measure-clear" disabled={!ruler} onClick={clearRuler}>
        {t('measure.clear')}
      </button>
    </>
  );
}

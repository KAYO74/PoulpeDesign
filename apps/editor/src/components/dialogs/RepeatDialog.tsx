import { useEffect, useState } from 'react';
import { MAX_REPEAT, type RepeatMode, type RepeatParams } from '@poulpe/core';
import { useT } from '../../i18n';
import { closeGesture, previewRepeat, repeatCount, repeatDefaults } from '../../envelopeActions';
import { Select } from '../fields';
import { Slider } from '../PhotoContext';
import { Modal } from './Modal';

const MODES: RepeatMode[] = ['grid', 'radial', 'mirror'];

/** Répétition : copies en grille, en cercle ou en miroir, avec aperçu dans le document. */
export function RepeatDialog() {
  const t = useT();
  const [p, setP] = useState<RepeatParams>(() => repeatDefaults('grid'));
  useEffect(() => {
    const id = setTimeout(() => previewRepeat(p), 40);
    return () => clearTimeout(id);
  }, [p]);
  const cancel = () => closeGesture(false, '');
  const n = repeatCount(p);
  return (
    <Modal title={t('repeat.title')} onClose={cancel}>
      <p className="note">{t('repeat.hint')}</p>
      <span className="seg" role="group" aria-label={t('repeat.mode')}>
        {MODES.map((m) => (
          <button
            key={m}
            className="btn small"
            data-testid={`repeat-mode-${m}`}
            aria-pressed={p.mode === m}
            onClick={() => p.mode !== m && setP(repeatDefaults(m))}
          >
            {t(`repeat.${m}`)}
          </button>
        ))}
      </span>
      {p.mode === 'grid' && (
        <>
          <Slider
            label={t('repeat.cols')}
            value={p.cols}
            min={1}
            max={20}
            testId="repeat-cols"
            onChange={(cols) => setP({ ...p, cols })}
          />
          <Slider
            label={t('repeat.rows')}
            value={p.rows}
            min={1}
            max={20}
            testId="repeat-rows"
            onChange={(rows) => setP({ ...p, rows })}
          />
          <Slider
            label={t('repeat.gapX')}
            value={p.gapX}
            min={-200}
            max={400}
            unit="px"
            testId="repeat-gapx"
            onChange={(gapX) => setP({ ...p, gapX })}
          />
          <Slider
            label={t('repeat.gapY')}
            value={p.gapY}
            min={-200}
            max={400}
            unit="px"
            testId="repeat-gapy"
            onChange={(gapY) => setP({ ...p, gapY })}
          />
        </>
      )}
      {p.mode === 'radial' && (
        <>
          <Slider
            label={t('repeat.count')}
            value={p.count}
            min={2}
            max={60}
            testId="repeat-count"
            onChange={(count) => setP({ ...p, count })}
          />
          <Slider
            label={t('repeat.radius')}
            value={p.radius}
            min={0}
            max={1000}
            unit="px"
            testId="repeat-radius"
            onChange={(radius) => setP({ ...p, radius })}
          />
          <Slider
            label={t('repeat.angle')}
            value={p.angle}
            min={10}
            max={360}
            unit="°"
            testId="repeat-angle"
            onChange={(angle) => setP({ ...p, angle })}
          />
          <label className="check">
            <input
              type="checkbox"
              data-testid="repeat-rotate"
              checked={p.rotate}
              onChange={(e) => setP({ ...p, rotate: e.target.checked })}
            />
            {t('repeat.rotate')}
          </label>
        </>
      )}
      {p.mode === 'mirror' && (
        <>
          <Select
            label={t('repeat.axis')}
            value={p.axis}
            testId="repeat-axis"
            options={(['h', 'v', 'both'] as const).map((a) => ({ value: a, label: t(`repeat.axis.${a}`) }))}
            onChange={(axis) => setP({ ...p, axis })}
          />
          <Slider
            label={t('repeat.gap')}
            value={p.gap}
            min={-200}
            max={400}
            unit="px"
            testId="repeat-gap"
            onChange={(gap) => setP({ ...p, gap })}
          />
        </>
      )}
      <p className="note" data-testid="repeat-info">
        {t('repeat.info', { n: String(n) })}
        {n >= MAX_REPEAT ? ` ${t('repeat.max', { n: String(MAX_REPEAT) })}` : ''}
      </p>
      <footer>
        <span className="spacer" />
        <button className="btn" onClick={cancel}>
          {t('new.cancel')}
        </button>
        <button
          className="btn primary"
          data-testid="repeat-apply"
          onClick={() => {
            previewRepeat(p);
            closeGesture(true, 'history.repeat');
          }}
        >
          {t('filter.apply')}
        </button>
      </footer>
    </Modal>
  );
}

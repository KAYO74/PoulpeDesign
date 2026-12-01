import { useEffect, useState } from 'react';
import { ENVELOPE_STYLES, defaultEnvelope, type EnvelopeParams } from '@poulpe/core';
import { useT } from '../../i18n';
import { closeGesture, previewEnvelope } from '../../envelopeActions';
import { Select } from '../fields';
import { Slider } from '../PhotoContext';
import { Modal } from './Modal';

/** Déformation d'enveloppe : les formes suivent un arc, une vague, un drapeau… avec aperçu. */
export function EnvelopeDialog() {
  const t = useT();
  const [p, setP] = useState<EnvelopeParams>(defaultEnvelope);
  useEffect(() => {
    const id = setTimeout(() => previewEnvelope(p), 40);
    return () => clearTimeout(id);
  }, [p]);
  const cancel = () => closeGesture(false, '');
  const noAxis = p.style === 'bulge' || p.style === 'twist';
  return (
    <Modal title={t('envelope.title')} onClose={cancel}>
      <p className="note">{t('envelope.hint')}</p>
      <Select
        label={t('envelope.style')}
        value={p.style}
        testId="envelope-style"
        options={ENVELOPE_STYLES.map((s) => ({ value: s, label: t(`envelope.${s}`) }))}
        onChange={(style) => setP({ ...p, style })}
      />
      <Slider
        label={t('envelope.bend')}
        value={p.bend}
        min={-100}
        max={100}
        unit="%"
        testId="envelope-bend"
        onChange={(bend) => setP({ ...p, bend })}
      />
      {!noAxis && (
        <label className="check">
          <input
            type="checkbox"
            data-testid="envelope-vertical"
            checked={p.vertical}
            onChange={(e) => setP({ ...p, vertical: e.target.checked })}
          />
          {t('envelope.vertical')}
        </label>
      )}
      <footer>
        <span className="spacer" />
        <button className="btn" onClick={cancel}>
          {t('new.cancel')}
        </button>
        <button
          className="btn primary"
          data-testid="envelope-apply"
          onClick={() => {
            previewEnvelope(p);
            closeGesture(true, 'history.envelope');
          }}
        >
          {t('filter.apply')}
        </button>
      </footer>
    </Modal>
  );
}

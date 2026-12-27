import { useRef, useState } from 'react';
import { useT } from '../../i18n';

/**
 * Test de tablette : on dessine avec le stylet dans un petit cadre, et on lit ce que l'appli reçoit
 * (type de pointeur, pression, inclinaison). Sert à vérifier une tablette sous Windows, macOS et
 * Linux sans ouvrir de document.
 */
export function TabletTest() {
  const t = useT();
  const pad = useRef<HTMLCanvasElement>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [verdict, setVerdict] = useState<'ok' | 'flat' | null>(null);
  // Pressions vues pendant le trait : variées = la tablette en envoie vraiment.
  const seen = useRef<number[]>([]);
  const last = useRef<{ x: number; y: number } | null>(null);

  const read = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (e.pointerType === 'pen') {
      setInfo(
        t('brushEditor.padPen', {
          p: Math.round(e.pressure * 100),
          x: Math.round(e.tiltX),
          y: Math.round(e.tiltY),
        }),
      );
    } else setInfo(t(e.pointerType === 'touch' ? 'brushEditor.padTouch' : 'brushEditor.padMouse'));
  };

  const draw = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const c = pad.current;
    if (!c) return;
    const r = c.getBoundingClientRect();
    const p = {
      x: ((e.clientX - r.left) / r.width) * c.width,
      y: ((e.clientY - r.top) / r.height) * c.height,
    };
    const ctx = c.getContext('2d')!;
    const pressure = e.pointerType === 'pen' ? e.pressure : 0.5;
    const from = last.current ?? p;
    ctx.strokeStyle = '#3b82f6';
    ctx.lineCap = 'round';
    ctx.lineWidth = 1 + pressure * 11;
    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
    last.current = p;
    if (e.pointerType === 'pen') seen.current.push(pressure);
  };

  return (
    <div className="tablet-test" data-testid="tablet-test">
      <h4 className="sub">{t('brushEditor.pad')}</h4>
      <canvas
        ref={pad}
        className="brush-preview tablet-pad"
        width={260}
        height={90}
        aria-label={t('brushEditor.pad')}
        data-testid="tablet-pad"
        onPointerEnter={read}
        onPointerMove={(e) => {
          read(e);
          if (e.buttons) draw(e);
        }}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          seen.current = [];
          setVerdict(null);
          last.current = null;
          read(e);
          draw(e);
        }}
        onPointerUp={() => {
          last.current = null;
          const v = seen.current;
          if (v.length > 3) setVerdict(Math.max(...v) - Math.min(...v) > 0.05 ? 'ok' : 'flat');
        }}
      />
      <p className="note" data-testid="tablet-info">
        {info ?? t('brushEditor.padHint')}
      </p>
      {verdict && (
        <p className="note" data-testid="tablet-verdict" data-verdict={verdict}>
          {t(verdict === 'ok' ? 'brushEditor.padOk' : 'brushEditor.padFlat')}
        </p>
      )}
    </div>
  );
}

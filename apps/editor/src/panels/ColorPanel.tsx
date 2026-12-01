import { useState } from 'react';
import {
  colorToCmyk,
  defaultHatch,
  findNode,
  HATCH_STYLES,
  isGradient,
  isStyled,
  isValidMesh,
  lerpColor,
  newMesh,
  opaque,
  outOfGamut,
  rgbaToCss,
  sampleStops,
  variableColor,
  type GradientStop,
  type Paint,
} from '@poulpe/core';
import { addSwatch, removeSwatch, setPaint, withCmyk } from '../actions';
import { bindToVariable, createVariable, openColorVariables, switchMode } from '../colorVarActions';
import { pickPatternImage } from '../vectorActions';
import { NumberField, Select, paintPreview } from '../components/fields';
import { Icon } from '../components/Icon';
import { useT } from '../i18n';
import { editingStyle, isEditingText } from '../canvas/textEdit';
import {
  editor,
  pushRecentColor,
  setSettings,
  ui,
  useEditor,
  useStore,
  useTextSelection,
  useUi,
  type ColorShape,
} from '../store';
import { paintStore } from '../tools/paint/state';
import { ColorPicker, type Phase } from './ColorPicker';

const DEFAULT_STOPS = (c: string): GradientStop[] => [
  { offset: 0, color: c },
  { offset: 1, color: '#ffffff' },
];

/** Peinture courante de la cible (remplissage ou contour) : sélection, ou réglage des nouveaux objets. */
export function useCurrentPaint(only?: 'fill' | 'stroke'): {
  paint: Paint;
  target: 'fill' | 'stroke';
  hasSelection: boolean;
} {
  const { doc, selection } = useEditor();
  const chosen = useUi((s) => s.colorTarget);
  const target = only ?? chosen;
  const defaults = useUi((s) => s.defaults);
  const persona = useUi((s) => s.persona);
  const brushColor = useUi((s) => s.brushColor);
  useTextSelection();
  // Persona Photo : le panneau règle la couleur du pinceau.
  if (persona === 'photo')
    return { paint: { type: 'solid', color: brushColor }, target: 'fill', hasSelection: false };
  const editing = editingStyle();
  if (editing?.color && target === 'fill')
    return { paint: { type: 'solid', color: editing.color }, target, hasSelection: true };
  let node = selection.length ? findNode(doc, selection[0])?.node : null;
  while (node?.type === 'group') node = node.children[node.children.length - 1];
  if (node && isStyled(node)) {
    return { paint: target === 'fill' ? node.fill : node.stroke.paint, target, hasSelection: true };
  }
  return { paint: target === 'fill' ? defaults.fill : defaults.stroke.paint, target, hasSelection: false };
}

/**
 * Un autre geste était ouvert au début du glissement (tracé en cours à la Plume) : la couleur n'en
 * prend pas la base (l'historique mêlerait les deux) ; elle s'applique d'un coup au relâchement.
 */
let foreign = false;

/** Applique une peinture ; pendant un glissement, un seul pas d'historique pour tout le geste. */
export function applyPaint(target: 'fill' | 'stroke', paint: Paint, phase: Phase): void {
  if (ui.get().persona === 'photo') {
    if (paint.type === 'solid')
      ui.set({ brushColor: paint.color, defaults: { ...ui.get().defaults, fill: paint } });
    if (paint.type === 'solid' && (phase === 'end' || phase === 'set')) pushRecentColor(paint.color);
    return;
  }
  // Pendant l'édition d'un texte, la session d'édition forme déjà un seul pas d'historique.
  const live = editor.selection.length > 0 && !isEditingText();
  if (phase === 'start') foreign = live && editor.inGesture;
  if (foreign) {
    if (phase === 'end') foreign = false;
    if (phase === 'start' || phase === 'move') return;
    setPaint(target, paint);
  } else {
    if (live && phase === 'start') editor.begin();
    setPaint(target, paint, live && (phase === 'start' || phase === 'move' || phase === 'end'));
    if (live && phase === 'end') editor.commit('history.style');
  }
  if (phase === 'end' || phase === 'set') {
    const c = paint.type === 'solid' ? paint.color : null;
    if (c) pushRecentColor(c);
  }
}

function firstColor(p: Paint): string {
  if (p.type === 'solid') return p.color;
  if (isGradient(p)) return p.stops[0]?.color ?? '#000000';
  if (p.type === 'hatch') return p.color;
  if (p.type === 'mesh') return isValidMesh(p) ? p.colors[0] : '#2ba59a';
  return '#2ba59a';
}

/** Change le type de peinture (uni, dégradé, motif, aucune) en gardant sa première couleur. */
export function switchPaintType(target: 'fill' | 'stroke', paint: Paint, type: Paint['type']): void {
  const base = firstColor(paint);
  const stops = isGradient(paint) ? paint.stops : DEFAULT_STOPS(base);
  if (type === 'pattern') {
    // Un motif a besoin d'une image : on la demande tout de suite.
    void pickPatternImage();
    return;
  }
  if (type === 'mesh') {
    // Filet prêt à l'emploi : 2 × 2 cases, le point du milieu plus clair.
    const m = newMesh(base, 2, 2);
    m.colors[4] = lerpColor(base, '#ffffff', 0.6);
    paintStore.set({ meshPoint: 4 });
    applyPaint(target, m, 'set');
    return;
  }
  const next: Paint =
    type === 'hatch'
      ? defaultHatch(base)
      : type === 'none'
        ? { type: 'none' }
        : type === 'solid'
          ? { type: 'solid', color: base }
          : type === 'linear'
            ? { type: 'linear', angle: paint.type === 'linear' ? paint.angle : 90, stops }
            : type === 'conic'
              ? { type: 'conic', angle: 0, cx: 0.5, cy: 0.5, stops }
              : { type: 'radial', cx: 0.5, cy: 0.5, r: 0.5, stops };
  applyPaint(target, next, 'set');
}

export function ColorPanel() {
  const t = useT();
  const { paint, target, hasSelection } = useCurrentPaint();
  const recent = useUi((s) => s.recentColors);
  const { doc } = useEditor();
  // Arrêt choisi, partagé avec les outils Remplissage et Transparence (sur le canevas).
  const stopIndex = useStore(paintStore, (s) => s.stop);
  const setStopIndex = (stop: number) => paintStore.set({ stop });
  const photo = useUi((s) => s.persona) === 'photo';
  // Document d'impression : le sélecteur s'ouvre en CMJN et signale les couleurs hors gamut.
  const print = doc.layout?.colorMode === 'cmyk';
  const shape = useUi((s) => s.settings.colorShape) ?? 'box';

  const switchType = (type: Paint['type']) => switchPaintType(target, paint, type);

  const gradient = isGradient(paint) ? paint : null;
  const pattern = paint.type === 'pattern' ? paint : null;
  const hatch = paint.type === 'hatch' ? paint : null;
  const mesh = paint.type === 'mesh' && isValidMesh(paint) ? paint : null;
  // Filet : le sélecteur règle la couleur du point choisi (outil Filet).
  const meshPoint = useStore(paintStore, (s) => s.meshPoint);
  const mi = mesh && meshPoint !== null && meshPoint < mesh.colors.length ? meshPoint : 0;
  // Hachures : le sélecteur règle la couleur des traits ou celle du fond.
  const [hatchPart, setHatchPart] = useState<'ink' | 'bg'>('ink');
  const stops = gradient?.stops ?? [];
  const si = Math.min(stopIndex, Math.max(0, stops.length - 1));
  const editColor = gradient
    ? (stops[si]?.color ?? '#000000')
    : paint.type === 'solid'
      ? paint.color
      : hatch
        ? hatchPart === 'bg'
          ? (hatch.background ?? '#ffffff00')
          : hatch.color
        : mesh
          ? (mesh.colors[mi] ?? '#000000')
          : null;

  const onColor = (c: string, phase: Phase) => {
    if (mesh) applyPaint(target, { ...mesh, colors: mesh.colors.map((x, i) => (i === mi ? c : x)) }, phase);
    else if (hatch)
      applyPaint(target, hatchPart === 'bg' ? { ...hatch, background: c } : { ...hatch, color: c }, phase);
    else if (paint.type === 'solid' || paint.type === 'none')
      applyPaint(target, { type: 'solid', color: c }, phase);
    else if (gradient) {
      const next = stops.map((s, i) => (i === si ? { ...s, color: c } : s));
      applyPaint(target, { ...gradient, stops: next }, phase);
    }
  };

  const applySwatch = (c: string) => {
    if (gradient || hatch || mesh) onColor(c, 'set');
    else applyPaint(target, { type: 'solid', color: c }, 'set');
  };

  return (
    <div className="panel-body color-panel">
      <div className="picker-row">
        <div className="seg" role="group" aria-label={t('studio.color')}>
          <button aria-pressed={target === 'fill'} onClick={() => ui.set({ colorTarget: 'fill' })}>
            {t('color.fill')}
          </button>
          <button aria-pressed={target === 'stroke'} onClick={() => ui.set({ colorTarget: 'stroke' })}>
            {t('color.stroke')}
          </button>
        </div>
        <span className="chip big" style={{ background: paintPreview(paint) }} aria-hidden="true" />
      </div>
      <div className="picker-row color-selects">
        <Select
          label={t('color.type')}
          value={paint.type}
          testId="color-paint-type"
          options={(['solid', 'linear', 'radial', 'conic', 'mesh', 'pattern', 'hatch', 'none'] as const).map(
            (type) => ({
              value: type,
              label: t(`color.${type}`),
            }),
          )}
          onChange={switchType}
        />
        {editColor !== null && (
          <Select
            label={t('color.shape')}
            value={shape}
            testId="color-shape"
            options={[
              { value: 'box' as ColorShape, label: t('color.shapeBox') },
              { value: 'wheel' as ColorShape, label: t('color.shapeWheel') },
              { value: 'triangle' as ColorShape, label: t('color.shapeTriangle') },
            ]}
            onChange={(v) => setSettings({ colorShape: v })}
          />
        )}
      </div>
      {gradient && (
        <GradientBar
          paint={gradient}
          selected={si}
          onSelect={setStopIndex}
          onChange={(stops2, phase) => applyPaint(target, { ...gradient, stops: stops2 }, phase)}
        />
      )}
      {gradient?.type === 'linear' && (
        <div className="picker-row">
          <NumberField
            label={t('color.angle')}
            value={gradient.angle}
            min={-360}
            max={360}
            unit="°"
            width={90}
            onChange={(v) => {
              // L'angle saisi remplace le début et la fin posés avec l'outil Remplissage.
              const { x1: _a, y1: _b, x2: _c, y2: _d, ...rest } = gradient;
              applyPaint(target, { ...rest, angle: v }, 'set');
            }}
          />
        </div>
      )}
      {gradient?.type === 'conic' && (
        <div className="picker-row">
          <NumberField
            label={t('color.angle')}
            value={gradient.angle}
            min={-360}
            max={360}
            unit="°"
            width={84}
            onChange={(v) => applyPaint(target, { ...gradient, angle: v }, 'set')}
          />
          <NumberField
            label={t('color.centerX')}
            value={Math.round(gradient.cx * 100)}
            unit="%"
            width={84}
            onChange={(v) => applyPaint(target, { ...gradient, cx: v / 100 }, 'set')}
          />
          <NumberField
            label={t('color.centerY')}
            value={Math.round(gradient.cy * 100)}
            unit="%"
            width={84}
            onChange={(v) => applyPaint(target, { ...gradient, cy: v / 100 }, 'set')}
          />
        </div>
      )}
      {pattern && (
        <div className="picker-row">
          <NumberField
            label={t('color.patternScale')}
            value={Math.round(pattern.scale * 100)}
            min={1}
            max={2000}
            unit="%"
            width={84}
            onChange={(v) => applyPaint(target, { ...pattern, scale: v / 100 }, 'set')}
          />
          <NumberField
            label={t('color.angle')}
            value={pattern.angle}
            min={-360}
            max={360}
            unit="°"
            width={84}
            onChange={(v) => applyPaint(target, { ...pattern, angle: v }, 'set')}
          />
          <button className="chip-btn" onClick={() => void pickPatternImage()}>
            {t('color.patternImage')}
          </button>
        </div>
      )}
      {hatch && (
        <>
          <div className="picker-row">
            <Select
              label={t('color.hatchStyle')}
              value={hatch.style}
              testId="hatch-style"
              options={HATCH_STYLES.map((style) => ({
                value: style,
                label: t(`color.hatch${style[0].toUpperCase()}${style.slice(1)}`),
              }))}
              onChange={(style) => applyPaint(target, { ...hatch, style }, 'set')}
            />
            <NumberField
              label={t('color.angle')}
              value={hatch.angle}
              min={-360}
              max={360}
              unit="°"
              width={84}
              onChange={(v) => applyPaint(target, { ...hatch, angle: v }, 'set')}
            />
          </div>
          <div className="picker-row">
            <NumberField
              label={t('color.hatchSpacing')}
              value={hatch.spacing}
              min={2}
              max={500}
              unit="px"
              width={84}
              testId="hatch-spacing"
              onChange={(v) => applyPaint(target, { ...hatch, spacing: v }, 'set')}
            />
            <NumberField
              label={t('color.hatchWidth')}
              value={hatch.width}
              min={0.1}
              max={500}
              step={0.5}
              unit="px"
              width={84}
              testId="hatch-width"
              onChange={(v) => applyPaint(target, { ...hatch, width: v }, 'set')}
            />
          </div>
          <div className="seg" role="group" aria-label={t('color.hatch')}>
            <button aria-pressed={hatchPart === 'ink'} onClick={() => setHatchPart('ink')}>
              {t('color.hatchInk')}
            </button>
            <button
              aria-pressed={hatchPart === 'bg'}
              data-testid="hatch-bg"
              onClick={() => setHatchPart('bg')}
            >
              {t('color.hatchBackground')}
            </button>
          </div>
        </>
      )}
      {gradient?.type === 'radial' && (
        <div className="picker-row">
          <NumberField
            label={t('color.centerX')}
            value={Math.round(gradient.cx * 100)}
            unit="%"
            width={84}
            onChange={(v) => applyPaint(target, { ...gradient, cx: v / 100 }, 'set')}
          />
          <NumberField
            label={t('color.centerY')}
            value={Math.round(gradient.cy * 100)}
            unit="%"
            width={84}
            onChange={(v) => applyPaint(target, { ...gradient, cy: v / 100 }, 'set')}
          />
          <NumberField
            label={t('color.radius')}
            value={Math.round(gradient.r * 100)}
            min={1}
            unit="%"
            width={84}
            onChange={(v) => applyPaint(target, { ...gradient, r: v / 100 }, 'set')}
          />
        </div>
      )}
      {editColor !== null ? (
        <ColorPicker
          color={editColor}
          shape={shape}
          onChange={onColor}
          cmyk={photo ? undefined : colorToCmyk(editColor, doc)}
          onCmyk={(c, cmyk) => withCmyk(opaque(c), cmyk, () => onColor(c, 'set'))}
          preferCmyk={print}
          outOfGamut={print && !doc.layout?.cmyk?.[opaque(editColor).toLowerCase()] && outOfGamut(editColor)}
        />
      ) : (
        <p className="empty">{hasSelection ? '' : t('color.nothing')}</p>
      )}
      {recent.length > 0 && (
        <>
          <h4 className="sub">{t('color.recent')}</h4>
          <div className="swatches">
            {recent.map((c) => (
              <button
                key={c}
                className="swatch"
                style={{ background: rgbaToCss(c) }}
                title={c}
                aria-label={c}
                onClick={() => applySwatch(c)}
              />
            ))}
          </div>
        </>
      )}
      <h4 className="sub">{t('color.document')}</h4>
      <div className="swatches">
        {!photo && (
          <button
            className={`swatch none-swatch${paint.type === 'none' ? ' on' : ''}`}
            title={t('color.noColor')}
            aria-label={t('color.noColor')}
            data-testid="swatch-none"
            onClick={() => applyPaint(target, { type: 'none' }, 'set')}
          />
        )}
        {doc.swatches.map((c) => (
          <button
            key={c}
            className="swatch"
            style={{ background: rgbaToCss(c) }}
            title={`${c} · ${t('color.removeSwatch')}`}
            aria-label={c}
            onClick={() => applySwatch(c)}
            onContextMenu={(e) => {
              e.preventDefault();
              removeSwatch(c);
            }}
          />
        ))}
        {editColor && (
          <button
            className="swatch add"
            title={t('color.addSwatch')}
            aria-label={t('color.addSwatch')}
            onClick={() => addSwatch(editColor)}
          >
            <Icon name="plus" size={12} />
          </button>
        )}
      </div>
      {!photo && (
        <>
          <div className="cvars-title">
            <h4 className="sub">{t('colorvar.section')}</h4>
            {(doc.colorVars?.modes.length ?? 0) > 1 && (
              <Select
                label={t('colorvar.mode')}
                value={doc.colorVars!.active}
                testId="color-mode"
                options={doc.colorVars!.modes.map((m) => ({ value: m.id, label: m.name }))}
                onChange={switchMode}
              />
            )}
            <button className="btn small" data-testid="color-vars-manage" onClick={openColorVariables}>
              {t('colorvar.manage')}
            </button>
          </div>
          <div className="swatches" data-testid="color-vars">
            {(doc.colorVars?.items ?? []).map((v) => (
              <button
                key={v.id}
                className={`swatch${paint.type === 'solid' && paint.variable === v.id ? ' on' : ''}`}
                style={{ background: rgbaToCss(variableColor(doc.colorVars, v.id) ?? '#000000') }}
                title={t('colorvar.bind', { name: v.name })}
                aria-label={t('colorvar.bind', { name: v.name })}
                data-testid={`color-var-${v.id}`}
                disabled={!hasSelection}
                onClick={() => bindToVariable(target, v.id)}
              />
            ))}
            {editColor && (
              <button
                className="swatch add"
                title={t('colorvar.new')}
                aria-label={t('colorvar.new')}
                data-testid="color-var-new"
                onClick={() => bindToVariable(target, createVariable(editColor))}
              >
                <Icon name="plus" size={12} />
              </button>
            )}
          </div>
        </>
      )}
    </div>
  );
}

/** Barre d'arrêts d'un dégradé. */
export function GradientBar({
  paint,
  selected,
  onSelect,
  onChange,
}: {
  paint: Extract<Paint, { stops: GradientStop[] }>;
  selected: number;
  onSelect: (i: number) => void;
  onChange: (stops: GradientStop[], phase: Phase) => void;
}) {
  const t = useT();
  const stops = paint.stops;
  const preview = `linear-gradient(90deg, ${[...stops]
    .sort((a, b) => a.offset - b.offset)
    .map((s) => `${rgbaToCss(s.color)} ${s.offset * 100}%`)
    .join(', ')}), var(--checker)`;

  const onBarDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('.stop')) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const offset = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    const next = [...stops, { offset, color: sampleStops(stops, offset) }];
    onChange(next, 'set');
    onSelect(next.length - 1);
  };

  const onStopDown = (i: number, e: React.PointerEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    onSelect(i);
    const bar = e.currentTarget.parentElement!;
    const rect = bar.getBoundingClientRect();
    const el = e.currentTarget;
    el.setPointerCapture(e.pointerId);
    let started = false;
    const move = (ev: PointerEvent) => {
      const offset =
        Math.round(Math.min(1, Math.max(0, (ev.clientX - rect.left) / rect.width)) * 1000) / 1000;
      onChange(
        stops.map((s, j) => (j === i ? { ...s, offset } : s)),
        started ? 'move' : 'start',
      );
      started = true;
    };
    const up = (ev: PointerEvent) => {
      if (started) {
        const offset =
          Math.round(Math.min(1, Math.max(0, (ev.clientX - rect.left) / rect.width)) * 1000) / 1000;
        onChange(
          stops.map((s, j) => (j === i ? { ...s, offset } : s)),
          'end',
        );
      }
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerup', up);
    };
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerup', up);
  };

  const remove = (i: number) => {
    if (stops.length <= 2) return;
    onChange(
      stops.filter((_, j) => j !== i),
      'set',
    );
    onSelect(Math.max(0, i - 1));
  };

  return (
    <div className="gradient-editor">
      <div
        className="gradient-bar"
        style={{ background: preview }}
        onPointerDown={onBarDown}
        title={t('color.stopHint')}
      >
        {stops.map((s, i) => (
          <button
            key={i}
            className={`stop${i === selected ? ' on' : ''}`}
            style={{ left: `${s.offset * 100}%`, background: rgbaToCss(s.color) }}
            aria-label={`${Math.round(s.offset * 100)} %`}
            onPointerDown={(e) => onStopDown(i, e)}
            onKeyDown={(e) => {
              if (e.key === 'Delete' || e.key === 'Backspace') remove(i);
              if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
                const d = (e.key === 'ArrowLeft' ? -1 : 1) * (e.shiftKey ? 0.1 : 0.01);
                onChange(
                  stops.map((st, j) =>
                    j === i ? { ...st, offset: Math.min(1, Math.max(0, st.offset + d)) } : st,
                  ),
                  'set',
                );
              }
            }}
          />
        ))}
      </div>
      <button
        className="ib"
        disabled={stops.length <= 2}
        title={t('color.removeStop')}
        aria-label={t('color.removeStop')}
        onClick={() => remove(selected)}
      >
        <Icon name="trash" />
      </button>
    </div>
  );
}

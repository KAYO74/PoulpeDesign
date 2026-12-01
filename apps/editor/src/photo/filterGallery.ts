import { ART_FILTERS, applyAdjustment, defaultAdjustment, type AdjustmentKind } from '@poulpe/core';
import { ui } from '../store';
import { canFilter } from './photoActions';
import { docToPixels, makeCanvas, pixelsOf, selectedImage } from './pixels';

/** Les filtres montrés dans la galerie : les filtres dynamiques de base, puis les artistiques. */
export const GALLERY_FILTERS: AdjustmentKind[] = [
  'gaussianBlur',
  'unsharpMask',
  'clarity',
  'denoise',
  'noise',
  'vignette',
  'pixelate',
  ...ART_FILTERS,
];

export const canOpenGallery = canFilter;

export function openFilterGallery(): void {
  if (canFilter()) ui.set({ dialog: 'filterGallery' });
}

/** Choisit un filtre de la galerie : ouvre ses réglages, avec aperçu dans le document. */
export function pickGalleryFilter(kind: AdjustmentKind): void {
  ui.set({ dialog: 'filter', filterKind: kind });
}

const BOX_W = 132;
const BOX_H = 96;

/** Une vignette par filtre, calculée sur une réduction de l'image choisie (réglages par défaut). */
export function galleryThumbs(): { kind: AdjustmentKind; canvas: HTMLCanvasElement }[] | null {
  const node = selectedImage();
  if (!node) return null;
  const base = pixelsOf(node);
  if (!base) return null;
  const k = Math.min(BOX_W / base.width, BOX_H / base.height, 1);
  const tw = Math.max(1, Math.round(base.width * k)),
    th = Math.max(1, Math.round(base.height * k));
  const small = makeCanvas(tw, th);
  small.getContext('2d')!.drawImage(base, 0, 0, tw, th);
  const src = small.getContext('2d', { willReadFrequently: true })!.getImageData(0, 0, tw, th);
  const toPx = docToPixels(node, base.width, base.height);
  // Pixels de la vignette par pixel du document : les tailles des filtres suivent la réduction.
  const scale = (Math.sqrt(Math.abs(toPx.a * toPx.d - toPx.b * toPx.c)) || 1) * k;
  return GALLERY_FILTERS.map((kind) => {
    const data = new Uint8ClampedArray(src.data);
    applyAdjustment({ data, width: tw, height: th }, defaultAdjustment(kind), {
      scale,
      origin: { x: 0, y: 0 },
      frame: { x: 0, y: 0, width: tw, height: th },
    });
    const canvas = makeCanvas(tw, th);
    const out = canvas.getContext('2d')!.createImageData(tw, th);
    out.data.set(data);
    canvas.getContext('2d')!.putImageData(out, 0, 0);
    return { kind, canvas };
  });
}

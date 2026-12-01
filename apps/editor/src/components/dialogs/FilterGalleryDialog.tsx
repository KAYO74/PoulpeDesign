import { useEffect, useRef, useState } from 'react';
import { useT } from '../../i18n';
import { galleryThumbs, pickGalleryFilter } from '../../photo/filterGallery';
import { Modal } from './Modal';
import { close } from './close';

type Thumbs = NonNullable<ReturnType<typeof galleryThumbs>>;

function Thumb({ canvas }: { canvas: HTMLCanvasElement }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    c.width = canvas.width;
    c.height = canvas.height;
    c.getContext('2d')!.drawImage(canvas, 0, 0);
  }, [canvas]);
  return <canvas ref={ref} className="fgal-canvas" />;
}

/** Galerie de filtres : un aperçu de chaque filtre sur la photo, un clic ouvre ses réglages. */
export function FilterGalleryDialog() {
  const t = useT();
  const [thumbs, setThumbs] = useState<Thumbs | null>(null);
  useEffect(() => {
    // Calcul après l'ouverture de la fenêtre, pour qu'elle s'affiche tout de suite.
    const id = setTimeout(() => setThumbs(galleryThumbs() ?? []), 30);
    return () => clearTimeout(id);
  }, []);
  return (
    <Modal title={t('fgal.title')} onClose={close}>
      <p className="note">{t('fgal.hint')}</p>
      {thumbs === null && <p className="note">{t('fgal.loading')}</p>}
      <div className="fgal" data-testid="filter-gallery">
        {(thumbs ?? []).map(({ kind, canvas }) => (
          <button
            key={kind}
            className="fgal-item"
            data-testid={`fgal-${kind}`}
            onClick={() => pickGalleryFilter(kind)}
          >
            <Thumb canvas={canvas} />
            <span>{t(`adjust.${kind}`)}</span>
          </button>
        ))}
      </div>
      <footer>
        <span className="spacer" />
        <button className="btn" onClick={close}>
          {t('new.cancel')}
        </button>
      </footer>
    </Modal>
  );
}

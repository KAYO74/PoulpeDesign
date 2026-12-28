import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { getController } from './components/Viewport';
import { startDrafts } from './drafts';
import { chooseStartLanguage } from './startLanguage';
import { startRustEngine } from './engine';
import { loadSystemFonts } from './fonts';
import { getLang, loadLang, setLang, t } from './i18n';
import { isMac } from './commands';
import { isDesktop, openPath, openPhotoBytes } from './io';
import * as library from './libraryActions';
import * as vector from './vectorActions';
import * as symbols from './symbolActions';
import * as layout from './layoutActions';
import * as photo from './photo/photoActions';
import * as pixelSelection from './photo/selection';
import * as retouch from './photo/retouchActions';
import { normalizeTexts } from './normalize';
import { normalizeTables } from './tools/frames/tableActions';
import * as frames from './tools/frames/actions';
import * as textFlow from './tools/textFlow/actions';
import * as prefs from './preferences';
import * as linked from './photo/linkedImages';
import { inpaintAsync } from './photo/inpaintClient';
import { traceAsync } from './smart/vectorize';
import { artboardToSvg, healBlend, healBlendTs, softProofPixels, softProofPixelsTs } from '@poulpe/core';
import { getPerformanceSettings, renderStats, setPerformanceSettings } from './perf';
import { editor, ui, watchNarrowLibrary } from './store';
import './styles.css';

document.documentElement.lang = getLang();
void loadLang(getLang());
watchNarrowLibrary();

// La taille des textes dépend des polices : elle est recalculée après chaque modification.
// Les lignes des tableaux suivent ensuite la hauteur de leur texte.
editor.setNormalizer((d) => {
  normalizeTexts(d);
  normalizeTables(d);
});

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

prefs.startPreferences();
void startRustEngine();
void loadSystemFonts();
// La langue d'abord (installeur ou premier lancement), puis le brouillon ou l'écran d'accueil.
void chooseStartLanguage().then(startDrafts);
void import('./updater').then((u) => u.startUpdateChecks());
void import('./whatsNew').then((w) => w.startWhatsNew());
void import('./extensions/host').then((x) => x.startExtensions());
if (isDesktop() || location.search.includes('bench'))
  void import('./bench').then((b) => b.maybeRunBenchmark(isDesktop()));

if (isDesktop()) {
  linked.watchLinkedImages();
  // Sur Mac, les menus passent dans la barre du haut de l'écran, à côté de la pomme.
  if (isMac) void import('./nativeMenu').then((m) => m.installMacMenu());
  // Fichier passé au lancement (double-clic sur un .poulpe ou un .psd) ou ouvert pendant que l'appli tourne.
  import('@tauri-apps/api/core').then(async ({ invoke }) => {
    const path = await invoke<string | null>('opened_file').catch(() => null);
    if (path) await openPath(path);
  });
  import('@tauri-apps/api/event').then(({ listen }) => {
    void listen<string>('open-file', (e) => void openPath(e.payload));
  });
}

// Accès pour les tests de bout en bout.
(window as unknown as { poulpe: unknown }).poulpe = {
  editor,
  ui,
  i18n: { t, setLang },
  library,
  vector,
  symbols,
  layout,
  frames,
  textFlow,
  // Calculs lourds, pour les budgets de temps des tests (moteur Rust s'il est chargé, sinon TS).
  core: {
    artboardToSvg,
    healBlend,
    healBlendTs,
    inpaintAsync,
    softProofPixels,
    softProofPixelsTs,
    traceAsync,
  },
  controller: getController,
  perf: { setPerformanceSettings, getPerformanceSettings, renderStats },
  engine: { start: startRustEngine },
  loadBenchDocument: (count: number) => import('./bench').then((b) => editor.load(b.benchDocument(count))),
  photo: { ...photo, ...pixelSelection, ...retouch, openPhotoBytes },
  links: linked,
  prefs,
  offerUpdate: (found: { version: string; current: string; notes?: string }) =>
    import('./updater').then((u) => u.offerUpdate(found)),
};

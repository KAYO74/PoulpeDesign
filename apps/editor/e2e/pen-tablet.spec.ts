import { expect, test, type Page } from '@playwright/test';

/* Pinceau et stylet : la pression règle taille et flux, le bout gomme efface, le test de tablette lit le stylet. */

async function openTestPhoto(page: Page) {
  await page.evaluate(() => {
    const c = document.createElement('canvas');
    c.width = 400;
    c.height = 300;
    const g = c.getContext('2d')!;
    g.fillStyle = '#3366cc';
    g.fillRect(0, 0, 400, 300);
    (window as any).poulpe.photo.openPhotoDocument(c.toDataURL('image/png'), 'image/png', 400, 300, 'Test');
  });
  await page.waitForTimeout(300);
}

async function screen(page: Page, x: number, y: number): Promise<[number, number]> {
  const box = (await page.getByTestId('canvas').boundingBox())!;
  const p = await page.evaluate(([x, y]) => (window as any).poulpe.controller().toScreen({ x, y }), [x, y]);
  return [box.x + p.x, box.y + p.y];
}

/** Opacité (alpha) du calque de pixels peint, colonne `x`, de haut en bas : nombre de pixels opaques. */
async function column(page: Page, x: number): Promise<number> {
  return page.evaluate(async (x) => {
    const { editor, controller } = (window as any).poulpe;
    const n = editor.doc.artboards[0].children.at(-1);
    const imgs = controller().images;
    await imgs.ready?.(editor.doc);
    const img = imgs.get(editor.doc, n.assetId);
    const c = document.createElement('canvas');
    c.width = img.width;
    c.height = img.height;
    const g = c.getContext('2d')!;
    g.drawImage(img, 0, 0);
    const d = g.getImageData(x, 0, 1, c.height).data;
    let n2 = 0;
    for (let i = 3; i < d.length; i += 4) if (d[i] > 128) n2++;
    return n2;
  }, x);
}

/** Un trait de stylet horizontal à y = 150 avec la pression donnée (événements de pointeur réels). */
async function penStroke(page: Page, x0: number, x1: number, pressure: number, buttons = 1) {
  const [sx0, sy] = await screen(page, x0, 150);
  const [sx1] = await screen(page, x1, 150);
  await page.evaluate(
    ([sx0, sx1, sy, pressure, buttons]) => {
      const canvas = document.querySelector('[data-testid=canvas]') as HTMLCanvasElement;
      const box = canvas.getBoundingClientRect();
      const ev = (type: string, x: number) =>
        new PointerEvent(type, {
          bubbles: true,
          cancelable: true,
          pointerId: 41,
          pointerType: 'pen',
          isPrimary: true,
          pressure,
          buttons: type === 'pointerup' ? 0 : buttons,
          button: type === 'pointermove' ? -1 : 0,
          clientX: x,
          clientY: sy,
          tiltX: 0,
          tiltY: 0,
        });
      void box;
      canvas.dispatchEvent(ev('pointerdown', sx0));
      for (let i = 1; i <= 20; i++) canvas.dispatchEvent(ev('pointermove', sx0 + ((sx1 - sx0) * i) / 20));
      canvas.dispatchEvent(ev('pointerup', sx1));
    },
    [sx0, sx1, sy, pressure, buttons] as const,
  );
}

const setBrush = (page: Page, patch: Record<string, unknown>) =>
  page.evaluate(
    (patch) =>
      (window as any).poulpe.ui.set((s: any) => ({
        brushes: { ...s.brushes, brush: { ...s.brushes.brush, ...patch } },
      })),
    patch,
  );

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    // Les événements de stylet de ces tests sont fabriqués : il n'y a pas de vrai pointeur à capturer.
    Element.prototype.setPointerCapture = () => {};
    Element.prototype.releasePointerCapture = () => {};
    if (!localStorage.getItem('poulpe.settings'))
      localStorage.setItem('poulpe.settings', JSON.stringify({ showWelcome: false }));
  });
  await page.goto('/');
  await expect(page.getByTestId('canvas')).toBeVisible();
  await openTestPhoto(page);
  await page.keyboard.press('b');
});

test('la pression du stylet règle la taille du trait', async ({ page }) => {
  await setBrush(page, { size: 40, hardness: 100, opacity: 100, flow: 100 });
  await penStroke(page, 60, 140, 1);
  const full = await column(page, 100);
  expect(full).toBeGreaterThan(25);
  await page.keyboard.press('Control+z');
  await penStroke(page, 60, 140, 0.4);
  const light = await column(page, 100);
  expect(light).toBeLessThan(full * 0.7);
  expect(light).toBeGreaterThan(5);
  await page.keyboard.press('Control+z');
  // « Pression → taille » à zéro : la taille ne dépend plus de la pression.
  await setBrush(page, { pressureSize: 0 });
  await penStroke(page, 60, 140, 0.4);
  expect(await column(page, 100)).toBeGreaterThan(full * 0.9);
});

test('le bout gomme du stylet efface avec le pinceau', async ({ page }) => {
  await setBrush(page, { size: 40, hardness: 100, opacity: 100, flow: 100 });
  await penStroke(page, 60, 140, 1);
  expect(await column(page, 100)).toBeGreaterThan(25);
  await penStroke(page, 60, 140, 1, 32);
  expect(await column(page, 100)).toBe(0);
});

test('fenêtre de création : réglages du stylet et test de tablette', async ({ page }) => {
  await page.getByTestId('studio').getByTestId('tab-brush').click();
  await page.getByTestId('brush-create').click();
  await expect(page.getByTestId('float-brush-editor')).toBeVisible();
  await page.getByTestId('brush-pressure-flow').fill('60');
  await page.getByTestId('brush-angle-direction').click();
  await page.getByTestId('brush-tilt-flatten').fill('50');
  const b = await page.evaluate(() => (window as any).poulpe.ui.get().brushes.brush);
  expect(b).toMatchObject({ pressureFlow: 60, angleMode: 'direction', tiltFlatten: 50 });
  // Enregistré dans le préréglage avec ses réglages de stylet.
  await page.getByTestId('brush-editor-name').fill('Stylet');
  await page.getByTestId('brush-editor-save').click();
  const presets = await page.evaluate(() => JSON.parse(localStorage.getItem('poulpe.brushPresets') ?? '[]'));
  expect(presets.at(-1)).toMatchObject({ name: 'Stylet', pressureFlow: 60, angleMode: 'direction' });

  const pad = page.getByTestId('tablet-pad');
  const box = (await pad.boundingBox())!;
  const send = (type: string, i: number, pressure: number) =>
    pad.evaluate(
      (el, a) => {
        const r = el.getBoundingClientRect();
        el.dispatchEvent(
          new PointerEvent(a.type, {
            bubbles: true,
            pointerId: 77,
            pointerType: 'pen',
            isPrimary: true,
            pressure: a.pressure,
            tiltX: 20,
            tiltY: -10,
            buttons: a.type === 'pointerup' ? 0 : 1,
            clientX: r.left + 20 + a.i * 6,
            clientY: r.top + 40,
          }),
        );
      },
      { type, i, pressure },
    );
  void box;
  await send('pointerdown', 0, 0.1);
  for (let i = 1; i <= 12; i++) await send('pointermove', i, 0.1 + i * 0.07);
  await send('pointerup', 12, 0);
  await expect(page.getByTestId('tablet-info')).toContainText('inclinaison 20° / -10°');
  await expect(page.getByTestId('tablet-verdict')).toHaveAttribute('data-verdict', 'ok');
});

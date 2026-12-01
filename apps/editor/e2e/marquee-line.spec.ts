import { expect, test, type Page } from '@playwright/test';

/* Sélection d'une ligne ou d'une colonne de pixels (Persona Photo). */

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

/** Lignes et colonnes du masque de sélection qui ont des pixels, avec le nombre de pixels. */
const mask = (page: Page) =>
  page.evaluate(() => {
    const s = (window as any).poulpe.photo.getSelection();
    if (!s) return null;
    const w = s.canvas.width,
      h = s.canvas.height;
    const d = s.canvas.getContext('2d').getImageData(0, 0, w, h).data;
    const rows = new Set<number>(),
      cols = new Set<number>();
    let n = 0;
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++)
        if (d[(y * w + x) * 4 + 3] > 127) {
          rows.add(y);
          cols.add(x);
          n++;
        }
    return { w, h, rows: [...rows], cols: [...cols], n };
  });

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() =>
    localStorage.setItem('poulpe.settings', JSON.stringify({ showWelcome: false })),
  );
  await page.goto('/');
  await expect(page.getByTestId('canvas')).toBeVisible();
  await page.getByTestId('persona-photo').click();
  await openTestPhoto(page);
});

test('une ligne, une colonne, puis Maj ajoute', async ({ page }) => {
  await page.evaluate(() => (window as any).poulpe.ui.set({ tool: 'marqueeRow' }));
  await page.mouse.click(...(await screen(page, 200, 100.4)));
  let m = (await mask(page))!;
  expect(m.rows).toEqual([100]);
  expect(m.cols.length).toBe(m.w);

  await page.evaluate(() => (window as any).poulpe.ui.set({ tool: 'marqueeCol' }));
  await page.keyboard.down('Shift');
  await page.mouse.click(...(await screen(page, 50.4, 200)));
  await page.keyboard.up('Shift');
  m = (await mask(page))!;
  // Croix : la ligne 100 et la colonne 50.
  expect(m.n).toBe(m.w + m.h - 1);
  expect(m.cols).toContain(50);

  // Sans Maj, une nouvelle colonne remplace la sélection.
  await page.mouse.click(...(await screen(page, 120.4, 200)));
  m = (await mask(page))!;
  expect(m.cols).toEqual([120]);
  expect(m.rows.length).toBe(m.h);
});

test('un indicateur montre la ligne visée au survol', async ({ page }) => {
  const canvas = page.getByTestId('canvas');
  await page.evaluate(() => (window as any).poulpe.ui.set({ tool: 'hand' }));
  const [x, y] = await screen(page, 200, 150);
  await page.mouse.move(x - 4, y - 4);
  await page.mouse.move(x, y);
  await page.waitForTimeout(200);
  const without = await canvas.screenshot();
  await page.evaluate(() => (window as any).poulpe.ui.set({ tool: 'marqueeRow' }));
  await page.mouse.move(x - 4, y - 4);
  await page.mouse.move(x, y);
  await page.waitForTimeout(200);
  expect((await canvas.screenshot()).equals(without)).toBe(false);
});

import { expect, test, type Page } from '@playwright/test';

/* Réflexes de Photoshop et d'Affinity : Tab, X, D, Ctrl+Maj+V, Ctrl+Alt+I, Ctrl+W. */

async function open(page: Page) {
  await page.addInitScript(() =>
    localStorage.setItem('poulpe.settings', JSON.stringify({ showWelcome: false, library: false })),
  );
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/');
  await expect(page.getByTestId('canvas')).toBeVisible();
  await page.mouse.click(640, 400);
}

test('Tab masque puis rend les panneaux', async ({ page }) => {
  await open(page);
  await expect(page.locator('.toolcol')).toBeVisible();
  await page.keyboard.press('Tab');
  await expect(page.locator('.toolcol')).toBeHidden();
  await expect(page.locator('.studio')).toBeHidden();
  await page.keyboard.press('Tab');
  await expect(page.locator('.toolcol')).toBeVisible();
  await expect(page.locator('.studio')).toBeVisible();
});

test('Tab garde la navigation au clavier dans un panneau', async ({ page }) => {
  await open(page);
  await page.getByTestId('tool-fill').focus();
  await page.keyboard.press('Tab');
  await expect(page.locator('.toolcol')).toBeVisible();
});

test('X échange remplissage et contour, D remet blanc et noir', async ({ page }) => {
  await open(page);
  const paints = () =>
    page.evaluate(() => {
      const d = (window as any).poulpe.ui.get().defaults;
      return [d.fill.type, d.stroke.paint.type];
    });
  expect(await paints()).toEqual(['solid', 'none']);
  await page.keyboard.press('x');
  expect(await paints()).toEqual(['none', 'solid']);
  await page.keyboard.press('d');
  const d = await page.evaluate(() => {
    const u = (window as any).poulpe.ui.get().defaults;
    return [u.fill.color, u.stroke.paint.color];
  });
  expect(d).toEqual(['#ffffff', '#000000']);
});

test('Ctrl+Maj+V colle au même endroit, Ctrl+V décale', async ({ page }) => {
  await open(page);
  const box = (await page.getByTestId('canvas').boundingBox())!;
  await page.evaluate(() => (window as any).poulpe.ui.set({ tool: 'rect' }));
  await page.mouse.move(box.x + 300, box.y + 250);
  await page.mouse.down();
  await page.mouse.move(box.x + 420, box.y + 340, { steps: 4 });
  await page.mouse.up();
  const xs = () =>
    page.evaluate(() => {
      const e = (window as any).poulpe.editor;
      return e.doc.artboards[0].children.map((n: any) => Math.round(n.x ?? n.transform?.x ?? 0));
    });
  await page.keyboard.press('Control+c');
  await page.keyboard.press('Control+Shift+v');
  const inPlace = await xs();
  expect(inPlace.length).toBe(2);
  expect(inPlace[1]).toBe(inPlace[0]);
  await page.keyboard.press('Control+v');
  const all = await xs();
  expect(all.length).toBe(3);
  expect(all[2]).not.toBe(all[0]);
});

test('Ctrl+Alt+I ouvre la taille de l’image', async ({ page }) => {
  await open(page);
  await page.keyboard.press('Control+Alt+i');
  await expect(page.getByRole('dialog')).toBeVisible();
});

test('X sur une forme sélectionnée : un seul Ctrl+Z le défait', async ({ page }) => {
  await open(page);
  const box = (await page.getByTestId('canvas').boundingBox())!;
  await page.evaluate(() => (window as any).poulpe.ui.set({ tool: 'rect' }));
  await page.mouse.move(box.x + 300, box.y + 250);
  await page.mouse.down();
  await page.mouse.move(box.x + 420, box.y + 340, { steps: 4 });
  await page.mouse.up();
  const paints = () =>
    page.evaluate(() => {
      const e = (window as any).poulpe.editor;
      const n = e.doc.artboards[0].children[0];
      return [n.fill.type, n.stroke.paint.type];
    });
  const before = await paints();
  await page.keyboard.press('x');
  expect(await paints()).toEqual([before[1], before[0]]);
  await page.keyboard.press('Control+z');
  expect(await paints()).toEqual(before);
  await page.keyboard.press('d');
  await page.keyboard.press('Control+z');
  expect(await paints()).toEqual(before);
});

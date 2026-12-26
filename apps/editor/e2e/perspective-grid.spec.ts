import { expect, test, type Page } from '@playwright/test';
import { choose } from './choose';

/* Grille de perspective : points de fuite et horizon, à l'écran seulement. */

async function screen(page: Page, x: number, y: number): Promise<[number, number]> {
  const box = (await page.getByTestId('canvas').boundingBox())!;
  const p = await page.evaluate(([x, y]) => (window as any).poulpe.controller().toScreen({ x, y }), [x, y]);
  return [box.x + p.x, box.y + p.y];
}

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() =>
    localStorage.setItem('poulpe.settings', JSON.stringify({ showWelcome: false })),
  );
  await page.goto('/');
  await expect(page.getByTestId('canvas')).toBeVisible();
  await page.evaluate(() => (window as any).poulpe.ui.set({ tool: 'perspectiveGrid' }));
});

test('Grille de perspective : pose, déplace, change de mode, retire', async ({ page }) => {
  const canvas = page.getByTestId('canvas');
  const empty = await canvas.screenshot();
  await expect(page.getByTestId('grid-clear')).toBeDisabled();
  await page.mouse.click(...(await screen(page, 540, 500)));
  await expect(page.getByTestId('grid-clear')).toBeEnabled();
  const one = await canvas.screenshot();
  expect(one.equals(empty)).toBe(false);
  // Tirer l'horizon vers le bas change le dessin.
  await page.mouse.move(...(await screen(page, 100, 500)));
  await page.mouse.down();
  await page.mouse.move(...(await screen(page, 100, 700)), { steps: 6 });
  await page.mouse.up();
  const moved = await canvas.screenshot();
  expect(moved.equals(one)).toBe(false);
  // Deux points de fuite.
  await choose(page.getByTestId('grid-mode'), 'two');
  const two = await canvas.screenshot();
  expect(two.equals(moved)).toBe(false);
  // Passer à un autre document retire la grille.
  await page.evaluate(() => (window as any).poulpe.ui.set({ tool: 'hand' }));
  await page.evaluate(() => {
    const c = document.createElement('canvas');
    c.width = c.height = 200;
    (window as any).poulpe.photo.openPhotoDocument(c.toDataURL('image/png'), 'image/png', 200, 200, 'B');
  });
  await page.waitForTimeout(300);
  await page.evaluate(() => (window as any).poulpe.ui.set({ tool: 'perspectiveGrid' }));
  await expect(page.getByTestId('grid-clear')).toBeDisabled();
  // Choisir le mode sans grille ne la pose pas.
  await choose(page.getByTestId('grid-mode'), 'one');
  await expect(page.getByTestId('grid-clear')).toBeDisabled();
  await page.mouse.click(...(await screen(page, 100, 100)));
  await expect(page.getByTestId('grid-clear')).toBeEnabled();
  // La grille reste visible avec la main, et Alt + clic la retire.
  await page.evaluate(() => (window as any).poulpe.ui.set({ tool: 'hand' }));
  expect((await canvas.screenshot()).equals(empty)).toBe(false);
  await page.evaluate(() => (window as any).poulpe.ui.set({ tool: 'perspectiveGrid' }));
  await page.keyboard.down('Alt');
  await page.mouse.click(...(await screen(page, 100, 190)));
  await page.keyboard.up('Alt');
  await expect(page.getByTestId('grid-clear')).toBeDisabled();
});

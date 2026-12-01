import { expect, test, type Page } from '@playwright/test';

/* Curseurs simples du système (Préférences) : le clic part toujours sous la pointe du curseur. */

async function open(page: Page, settings: object) {
  await page.addInitScript(
    (s) => localStorage.setItem('poulpe.settings', JSON.stringify({ showWelcome: false, ...s })),
    settings,
  );
  await page.goto('/');
  await expect(page.getByTestId('canvas')).toBeVisible();
}
const cursor = (page: Page, tool: string) =>
  page.evaluate((t) => {
    (window as any).poulpe.ui.set({ tool: t });
    return (window as any).poulpe.controller().canvas.style.cursor as string;
  }, tool);

test('curseurs simples : flèche et croix du système', async ({ page }) => {
  await open(page, { simpleCursors: true });
  expect(await cursor(page, 'select')).toBe('default');
  expect(await cursor(page, 'rect')).toBe('crosshair');
  expect(await cursor(page, 'hand')).toBe('grab');
  expect(await cursor(page, 'eyedropper')).toBe('crosshair');
});

test('curseurs dessinés dans le navigateur par défaut', async ({ page }) => {
  await open(page, {});
  expect(await cursor(page, 'select')).toContain('url(');
  expect(await cursor(page, 'rect')).toContain('url(');
});

test('la préférence change les curseurs tout de suite', async ({ page }) => {
  await open(page, {});
  expect(await cursor(page, 'select')).toContain('url(');
  await page.evaluate(() => (window as any).poulpe.ui.set({ dialog: 'preferences', prefsTab: 'display' }));
  await page.getByRole('checkbox', { name: /Curseurs simples/ }).check();
  await expect.poll(() => cursor(page, 'select')).toBe('default');
});

test('curseurs simples : une petite icône d’outil suit le pointeur', async ({ page }) => {
  await open(page, { simpleCursors: true });
  const shot = async (tool: string) => {
    await page.evaluate((t) => (window as any).poulpe.ui.set({ tool: t }), tool);
    const box = (await page.getByTestId('canvas').boundingBox())!;
    await page.mouse.move(box.x + 297, box.y + 247);
    await page.mouse.move(box.x + 300, box.y + 250);
    await page.waitForTimeout(150);
    return page.getByTestId('canvas').screenshot();
  };
  const hand = await shot('hand');
  expect((await shot('rect')).equals(hand)).toBe(false);
  expect((await shot('pen')).equals(await shot('rect'))).toBe(false);
});

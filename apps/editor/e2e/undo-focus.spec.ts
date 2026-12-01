import { expect, test } from '@playwright/test';

/* Ctrl+Z reste valable quand le focus est sur une case ou un curseur, mais pas dans un champ de texte. */

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() =>
    localStorage.setItem('poulpe.settings', JSON.stringify({ showWelcome: false })),
  );
  await page.goto('/');
  await expect(page.getByTestId('canvas')).toBeVisible();
  const box = (await page.getByTestId('canvas').boundingBox())!;
  await page.keyboard.press('u');
  await page.mouse.move(box.x + 300, box.y + 300);
  await page.mouse.down();
  await page.mouse.move(box.x + 500, box.y + 450, { steps: 6 });
  await page.mouse.up();
  await page.getByTestId('tab-effects').click();
});

const effects = (page: import('@playwright/test').Page) =>
  page.evaluate(() => (window as any).poulpe.editor.doc.artboards[0].children[0].effects?.length ?? 0);

test('Ctrl+Z annule une case cochée dans le panneau Effets, Ctrl+Maj+Z la rétablit', async ({ page }) => {
  const box = page.getByRole('checkbox', { name: 'Ombre portée' });
  await box.check();
  await expect.poll(() => effects(page)).toBe(1);
  await expect(box).toBeFocused();
  await page.keyboard.press('Control+z');
  await expect.poll(() => effects(page)).toBe(0);
  await page.keyboard.press('Control+Shift+z');
  await expect.poll(() => effects(page)).toBe(1);
});

test('dans un champ de nombre, Ctrl+Z reste au champ', async ({ page }) => {
  await page.getByRole('checkbox', { name: 'Ombre portée' }).check();
  const blur = page.getByTestId('effect-dropShadow-blur');
  await blur.focus();
  await blur.press('Control+z');
  await expect.poll(() => effects(page)).toBe(1);
});

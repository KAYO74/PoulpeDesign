import { expect, test } from '@playwright/test';

/* Une photo qui vient de s'ouvrir (aucun calque sélectionné) : les filtres agissent sur son unique calque image. */

test('après l’ouverture d’une photo, le menu Filtres est actif', async ({ page }) => {
  await page.addInitScript(() => {
    if (!localStorage.getItem('poulpe.settings'))
      localStorage.setItem('poulpe.settings', JSON.stringify({ showWelcome: false }));
  });
  await page.goto('/');
  await expect(page.getByTestId('canvas')).toBeVisible();
  await page.evaluate(() => {
    const c = document.createElement('canvas');
    c.width = 40;
    c.height = 30;
    const g = c.getContext('2d')!;
    g.fillStyle = '#3366aa';
    g.fillRect(0, 0, 40, 30);
    (window as any).poulpe.photo.openPhotoDocument(c.toDataURL('image/png'), 'image/png', 40, 30, 'Test');
  });
  await page.getByRole('button', { name: 'Filtres' }).click();
  await expect(page.getByRole('menuitem', { name: /Flou gaussien/ })).toBeEnabled();
  expect(await page.evaluate(() => (window as any).poulpe.editor.selection.length)).toBe(0);
});

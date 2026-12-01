import { expect, test } from '@playwright/test';

/* Galerie de filtres : vignettes sur la photo, un clic ouvre les réglages, le filtre s'applique. */

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    if (!localStorage.getItem('poulpe.settings'))
      localStorage.setItem('poulpe.settings', JSON.stringify({ showWelcome: false }));
  });
  await page.goto('/');
  await expect(page.getByTestId('canvas')).toBeVisible();
  await page.getByTestId('persona-photo').click();
  await page.evaluate(() => {
    const c = document.createElement('canvas');
    c.width = 240;
    c.height = 160;
    const g = c.getContext('2d')!;
    const grad = g.createLinearGradient(0, 0, 240, 160);
    grad.addColorStop(0, '#d33');
    grad.addColorStop(1, '#36c');
    g.fillStyle = grad;
    g.fillRect(0, 0, 240, 160);
    g.fillStyle = '#fd3';
    g.fillRect(90, 50, 60, 60);
    (window as any).poulpe.photo.openPhotoDocument(c.toDataURL('image/png'), 'image/png', 240, 160, 'Test');
  });
  await page.waitForTimeout(300);
});

test('la galerie montre les filtres avec un aperçu, et applique celui qu’on choisit', async ({ page }) => {
  await page.getByRole('button', { name: 'Filtres' }).click();
  await page.getByRole('menuitem', { name: 'Galerie de filtres…' }).click();
  const gallery = page.getByTestId('filter-gallery');
  await expect(gallery).toBeVisible();
  await expect(gallery.locator('.fgal-item')).toHaveCount(17);
  // Chaque vignette a un aperçu dessiné (pas vide).
  const painted = await gallery.locator('canvas').evaluateAll((cs) =>
    cs.every((c) => {
      const cv = c as HTMLCanvasElement;
      const d = cv.getContext('2d')!.getImageData(0, 0, cv.width, cv.height).data;
      return d.some((v, i) => i % 4 === 3 && v > 0);
    }),
  );
  expect(painted).toBe(true);

  const before = await page.evaluate(
    () => (window as any).poulpe.editor.doc.artboards[0].children[0].assetId,
  );
  await page.getByTestId('fgal-twirl').click();
  await expect(page.getByTestId('filter-apply')).toBeVisible();
  await page.getByTestId('filter-apply').click();
  await expect(page.getByTestId('filter-apply')).toBeHidden();
  const after = await page.evaluate(() => (window as any).poulpe.editor.doc.artboards[0].children[0].assetId);
  expect(after).not.toBe(before);
  // Une seule étape d'historique : Annuler revient à l'image d'origine.
  await page.keyboard.press('Control+z');
  expect(await page.evaluate(() => (window as any).poulpe.editor.doc.artboards[0].children[0].assetId)).toBe(
    before,
  );
});

test('les filtres artistiques sont aussi dans le sous-menu et en filtre en direct', async ({ page }) => {
  await page.getByRole('button', { name: 'Filtres' }).click();
  await page.getByRole('menuitem', { name: 'Filtres artistiques' }).hover();
  await page
    .getByRole('menu', { name: 'Filtres artistiques' })
    .getByRole('menuitem', { name: 'Vague' })
    .click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  await dialog.getByRole('button', { name: 'Annuler' }).click();
  await expect(dialog).toBeHidden();
});

test('Annuler dans la fenêtre du filtre retire aussi l’aperçu de la photo', async ({ page }) => {
  const canvas = page.getByTestId('canvas');
  const before = await canvas.screenshot();
  await page.getByRole('button', { name: 'Filtres' }).click();
  await page.getByRole('menuitem', { name: 'Galerie de filtres…' }).click();
  await page.getByTestId('fgal-wave').click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  // Aperçu en direct : le canevas change (la fenêtre assombrit pareil dans les deux captures).
  await expect.poll(async () => !(await canvas.screenshot()).equals(before)).toBe(true);
  await dialog.getByRole('button', { name: 'Annuler' }).click();
  await expect(dialog).toBeHidden();
  await expect.poll(async () => (await canvas.screenshot()).equals(before)).toBe(true);
});

import { expect, test, type Page } from '@playwright/test';

/* Déformation d'enveloppe et répétition : depuis le menu Disposition, avec aperçu, Appliquer et Annuler. */

const kids = (page: Page) =>
  page.evaluate(() => {
    const ed = (window as any).poulpe.editor;
    return ed.doc.artboards[0].children.map((n: any) => ({
      type: n.type,
      name: n.name,
      n: n.children?.length,
    }));
  });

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
  await page.mouse.move(box.x + 360, box.y + 340, { steps: 4 });
  await page.mouse.up();
});

test('répète en grille : aperçu, Appliquer en une étape, Annuler', async ({ page }) => {
  await page.getByRole('button', { name: 'Disposition' }).click();
  await page.getByRole('menuitem', { name: 'Répéter…' }).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  // Aperçu : le groupe de copies existe déjà (3 × 3 − 1 = 8 copies).
  await expect.poll(async () => (await kids(page)).length).toBe(2);
  await expect(page.getByTestId('repeat-info')).toContainText('8');
  await page.getByTestId('repeat-apply').click();
  await expect(dialog).toBeHidden();
  let k = await kids(page);
  expect(k[1]).toMatchObject({ type: 'group', n: 8 });
  await page.keyboard.press('Control+z');
  expect(await kids(page)).toHaveLength(1);
  await page.keyboard.press('Control+Shift+z');
  expect(await kids(page)).toHaveLength(2);
  // Annuler dans la fenêtre : rien de plus.
  await page.getByRole('button', { name: 'Disposition' }).click();
  await page.getByRole('menuitem', { name: 'Répéter…' }).click();
  await page.getByTestId('repeat-mode-radial').click();
  await expect(page.getByTestId('repeat-count')).toBeVisible();
  await dialog.getByRole('button', { name: 'Annuler' }).click();
  await expect(dialog).toBeHidden();
  k = await kids(page);
  expect(k).toHaveLength(2);
});

test('répétition en cercle et en miroir', async ({ page }) => {
  await page.getByRole('button', { name: 'Disposition' }).click();
  await page.getByRole('menuitem', { name: 'Répéter…' }).click();
  await page.getByTestId('repeat-mode-radial').click();
  await expect(page.getByTestId('repeat-info')).toContainText('7');
  await page.getByTestId('repeat-mode-mirror').click();
  await expect(page.getByTestId('repeat-info')).toContainText('1');
  await page.getByTestId('repeat-apply').click();
  expect((await kids(page))[1]).toMatchObject({ type: 'group', n: 1 });
});

test('déformation d’enveloppe : la forme devient un tracé, annulable', async ({ page }) => {
  await page.getByRole('button', { name: 'Disposition' }).click();
  await page.getByRole('menuitem', { name: /Déformation d.enveloppe/ }).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  await expect.poll(async () => (await kids(page))[0].type).toBe('path');
  await page.getByTestId('envelope-apply').click();
  await expect(dialog).toBeHidden();
  expect((await kids(page))[0].type).toBe('path');
  await page.keyboard.press('Control+z');
  expect((await kids(page))[0].type).toBe('rect');
});

test('les commandes sont grisées sans sélection', async ({ page }) => {
  await page.keyboard.press('Escape');
  await page.keyboard.press('Control+d');
  await page.getByRole('button', { name: 'Disposition' }).click();
  await expect(page.getByRole('menuitem', { name: 'Répéter…' })).toHaveAttribute('aria-disabled', 'true');
});

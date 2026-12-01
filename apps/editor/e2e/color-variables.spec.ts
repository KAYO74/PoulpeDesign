import { expect, test, type Page } from '@playwright/test';

/* Variables de couleur et modes : liées depuis le panneau Couleur, recolorées en changeant de mode. */

const fill = (page: Page) =>
  page.evaluate(() => (window as any).poulpe.editor.doc.artboards[0].children[0].fill);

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
  await page.mouse.move(box.x + 380, box.y + 360, { steps: 4 });
  await page.mouse.up();
});

test('crée une variable, la lie à la forme, ajoute un mode et bascule', async ({ page }) => {
  const colorTab = page.getByTestId('studio').getByTestId('tab-color');
  if (await colorTab.count()) await colorTab.click();
  // Nouvelle variable à partir de la couleur de la forme : elle y est liée tout de suite.
  await page.getByTestId('color-var-new').click();
  const f = await fill(page);
  expect(f.variable).toBeTruthy();
  const original = f.color;

  // Fenêtre des variables : ajouter un mode, donner une autre couleur dans ce mode.
  await page.getByTestId('color-vars-manage').click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  await dialog.getByTestId('cvar-add-mode').click();
  const modes = await page.evaluate(() => (window as any).poulpe.editor.doc.colorVars.modes);
  expect(modes).toHaveLength(2);
  const varId = f.variable as string;
  const dark = modes[1].id as string;
  await page.getByTestId(`cvar-color-${varId}-${dark}`).evaluate((el: HTMLInputElement) => {
    el.value = '#112233';
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
  });
  await expect.poll(async () => (await fill(page)).color).toBe(original); // mode clair toujours actif
  await page.getByTestId(`cvar-mode-use-${dark}`).click();
  await expect.poll(async () => (await fill(page)).color).toBe('#112233');
  await dialog.getByRole('button', { name: 'Terminé' }).click();
  await expect(dialog).toBeHidden();

  // Sélecteur de mode du panneau Couleur : retour au clair, puis annuler.
  await page.getByTestId('color-mode').click();
  await page.getByRole('menuitemradio', { name: 'Clair' }).click();
  await expect.poll(async () => (await fill(page)).color).toBe(original);
  await page.keyboard.press('Control+z');
  await expect.poll(async () => (await fill(page)).color).toBe('#112233');
});

test('modifier la couleur à la main détache la forme de la variable', async ({ page }) => {
  await page.getByTestId('color-var-new').click();
  expect((await fill(page)).variable).toBeTruthy();
  await page.getByTestId('swatch-none').click();
  expect((await fill(page)).variable).toBeUndefined();
});

test('avec quatre modes, toutes les colonnes restent atteignables dans la fenêtre', async ({ page }) => {
  const colorTab = page.getByTestId('studio').getByTestId('tab-color');
  if (await colorTab.count()) await colorTab.click();
  await page.getByTestId('color-var-new').click();
  await page.getByTestId('color-vars-manage').click();
  const dialog = page.getByRole('dialog');
  for (let i = 0; i < 3; i++) await dialog.getByTestId('cvar-add-mode').click();
  const modes = await page.evaluate(() => (window as any).poulpe.editor.doc.colorVars.modes);
  expect(modes).toHaveLength(4);
  const last = page.getByTestId(`cvar-mode-use-${modes[3].id}`);
  await last.scrollIntoViewIfNeeded();
  const d = (await dialog.boundingBox())!;
  const b = (await last.boundingBox())!;
  expect(b.x + b.width).toBeLessThanOrEqual(d.x + d.width + 1);
});

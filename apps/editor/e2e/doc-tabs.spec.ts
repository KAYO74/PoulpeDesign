import { expect, test } from '@playwright/test';

/* Onglets de documents : « + » ouvre un nouveau document, chaque onglet garde son contenu. */

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() =>
    localStorage.setItem('poulpe.settings', JSON.stringify({ showWelcome: false })),
  );
  await page.goto('/');
  await expect(page.getByTestId('canvas')).toBeVisible();
});

const nodes = (page: import('@playwright/test').Page) =>
  page.evaluate(() => {
    const d = (window as any).poulpe.editor.doc;
    return d.artboards.reduce((n: number, a: any) => n + a.children.length, 0);
  });

test('le « + » ouvre un nouvel onglet, chaque document garde son contenu', async ({ page }) => {
  await expect(page.getByTestId('doc-tab')).toHaveCount(1);
  // Dessine un rectangle dans le premier document.
  await page.keyboard.press('u');
  const box = (await page.getByTestId('canvas').boundingBox())!;
  await page.mouse.move(box.x + 200, box.y + 200);
  await page.mouse.down();
  await page.mouse.move(box.x + 320, box.y + 300, { steps: 6 });
  await page.mouse.up();
  expect(await nodes(page)).toBe(1);

  await page.getByTestId('doc-tab-new').click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.getByTestId('new-create').click();
  await expect(page.getByTestId('doc-tab')).toHaveCount(2);
  expect(await nodes(page)).toBe(0);

  await page.getByTestId('doc-tab').first().click();
  expect(await nodes(page)).toBe(1);
  await page.getByTestId('doc-tab').nth(1).click();
  expect(await nodes(page)).toBe(0);

  // Fermer l'onglet actif revient à l'autre document.
  await page.getByTestId('doc-tab').nth(1).getByRole('button').click();
  await expect(page.getByTestId('doc-tab')).toHaveCount(1);
  expect(await nodes(page)).toBe(1);
});

test('double-clic sur un onglet : renomme le document, partout, tout de suite', async ({ page }) => {
  const tab = page.getByTestId('doc-tab').first();
  await tab.locator('.doc-tab-name').dblclick();
  const input = page.getByTestId('doc-tab-input');
  await expect(input).toBeFocused();
  await input.fill('Mon affiche');
  await input.press('Enter');
  await expect(tab).toContainText('Mon affiche');
  expect(await page.title()).toContain('Mon affiche');
  expect(await page.evaluate(() => (window as any).poulpe.editor.doc.name)).toBe('Mon affiche');
  // Annulable, et Échap ne change rien.
  await page.keyboard.press('Control+z');
  await expect(tab).not.toContainText('Mon affiche');
  await tab.locator('.doc-tab-name').dblclick();
  await page.getByTestId('doc-tab-input').fill('Autre');
  await page.getByTestId('doc-tab-input').press('Escape');
  await expect(page.getByTestId('doc-tab-input')).toHaveCount(0);
  await expect(tab).not.toContainText('Autre');
  // Un nom vide est ignoré.
  await tab.locator('.doc-tab-name').dblclick();
  await page.getByTestId('doc-tab-input').fill('   ');
  await page.getByTestId('doc-tab-input').press('Enter');
  await expect(tab.locator('.doc-tab-name')).not.toHaveText('');
});

test('le nom d’un onglet se change aussi quand plusieurs documents sont ouverts', async ({ page }) => {
  await page.getByTestId('doc-tab-new').click();
  await page.keyboard.press('Escape');
  const tabs = page.getByTestId('doc-tab');
  await expect(tabs).toHaveCount(2);
  await tabs.nth(1).locator('.doc-tab-name').dblclick();
  await page.getByTestId('doc-tab-input').fill('Second');
  await page.getByTestId('doc-tab-input').press('Enter');
  await expect(tabs.nth(1)).toContainText('Second');
  await tabs.nth(0).click();
  await expect(tabs.nth(0)).not.toContainText('Second');
  await tabs.nth(1).click();
  await expect(tabs.nth(1)).toContainText('Second');
});

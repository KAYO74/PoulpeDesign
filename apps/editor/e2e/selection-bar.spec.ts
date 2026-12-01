import { expect, test, type Page } from '@playwright/test';

/* Barre d'actions rapides sous la sélection. */

const children = (page: Page): Promise<any[]> =>
  page.evaluate(() => (window as any).poulpe.editor.doc.artboards[0].children);

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    if (!localStorage.getItem('poulpe.settings'))
      localStorage.setItem('poulpe.settings', JSON.stringify({ showWelcome: false }));
  });
  await page.goto('/');
  await expect(page.getByTestId('canvas')).toBeVisible();
});

async function drawRect(page: Page, from: [number, number], to: [number, number]) {
  const box = (await page.getByTestId('canvas').boundingBox())!;
  await page.keyboard.press('u');
  await page.mouse.move(box.x + from[0], box.y + from[1]);
  await page.mouse.down();
  await page.mouse.move(box.x + to[0], box.y + to[1], { steps: 6 });
  await page.mouse.up();
  await page.keyboard.press('v');
}

test('la barre suit la sélection, duplique, groupe et se cache pendant un geste', async ({ page }) => {
  await expect(page.getByTestId('selbar')).toHaveCount(0);
  await drawRect(page, [300, 200], [450, 300]);
  const bar = page.getByTestId('selbar');
  await expect(bar).toBeVisible();
  // Sous la sélection, dans la fenêtre.
  const b = (await bar.boundingBox())!;
  const area = (await page.getByTestId('canvas').boundingBox())!;
  expect(b.x).toBeGreaterThanOrEqual(area.x);
  expect(b.y + b.height).toBeLessThanOrEqual(area.y + area.height);

  await page.getByTestId('selbar-edit.duplicate').click();
  expect(await children(page)).toHaveLength(2);

  // Deux objets sélectionnés : alignement et groupe.
  await page.keyboard.press('Control+a');
  await page.getByTestId('selbar-layer.group').click();
  const list = await children(page);
  expect(list).toHaveLength(1);
  expect(list[0].type).toBe('group');
  await expect(page.getByTestId('selbar-layer.ungroup')).toBeVisible();

  // Un geste sur le canevas efface la barre, elle revient au relâchement.
  await page.mouse.move(area.x + 380, area.y + 250);
  await page.mouse.down();
  await expect(bar).toHaveCount(0);
  await page.mouse.up();
  await expect(page.getByTestId('selbar')).toBeVisible();

  await page.getByTestId('selbar-edit.delete').click();
  expect(await children(page)).toHaveLength(0);
  await expect(page.getByTestId('selbar')).toHaveCount(0);
});

test('se désactive dans les Préférences', async ({ page }) => {
  await drawRect(page, [300, 200], [450, 300]);
  await expect(page.getByTestId('selbar')).toBeVisible();
  await page.evaluate(() =>
    (window as any).poulpe.ui.set({
      settings: { ...(window as any).poulpe.ui.get().settings, selectionBar: false },
    }),
  );
  await expect(page.getByTestId('selbar')).toHaveCount(0);
});

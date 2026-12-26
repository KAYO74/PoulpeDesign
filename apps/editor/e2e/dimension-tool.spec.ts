import { expect, test, type Page } from '@playwright/test';

/* Outil Cote : un trait avec ses barres et la longueur écrite. */

async function screen(page: Page, x: number, y: number): Promise<[number, number]> {
  const box = (await page.getByTestId('canvas').boundingBox())!;
  const p = await page.evaluate(([x, y]) => (window as any).poulpe.controller().toScreen({ x, y }), [x, y]);
  return [box.x + p.x, box.y + p.y];
}

const nodes = (page: Page) =>
  page.evaluate(() => JSON.parse(JSON.stringify((window as any).poulpe.editor.doc.artboards[0].children)));

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() =>
    localStorage.setItem('poulpe.settings', JSON.stringify({ showWelcome: false })),
  );
  await page.goto('/');
  await expect(page.getByTestId('canvas')).toBeVisible();
  await page.evaluate(() => (window as any).poulpe.ui.set({ tool: 'dimension' }));
});

test('Cote : un glissement pose un groupe avec la longueur écrite', async ({ page }) => {
  await page.mouse.move(...(await screen(page, 100, 100)));
  await page.mouse.down();
  await page.mouse.move(...(await screen(page, 400, 100)), { steps: 8 });
  await page.mouse.up();
  const list = await nodes(page);
  expect(list).toHaveLength(1);
  expect(list[0].type).toBe('group');
  expect(list[0].children.map((n: any) => n.type)).toEqual(['path', 'text']);
  expect(list[0].children[1].text).toBe('300 px');
  // Le texte est au-dessus du trait (y plus petit) et à l'endroit.
  expect(list[0].children[1].y + list[0].children[1].height).toBeLessThan(100);
  expect(list[0].children[1].rotation).toBe(0);
});

test('Cote : Maj aimante l’angle, un simple clic ne pose rien', async ({ page }) => {
  await page.mouse.click(...(await screen(page, 150, 150)));
  expect(await nodes(page)).toHaveLength(0);
  await page.mouse.move(...(await screen(page, 100, 100)));
  await page.mouse.down();
  await page.keyboard.down('Shift');
  await page.mouse.move(...(await screen(page, 300, 105)), { steps: 8 });
  await page.mouse.up();
  await page.keyboard.up('Shift');
  const list = await nodes(page);
  expect(list).toHaveLength(1);
  // 5 px d'écart sur 200 : l'angle est ramené à 0°, la longueur reste celle du glissement.
  expect(list[0].children[1].rotation).toBe(0);
  expect(Number.parseInt(list[0].children[1].text)).toBeGreaterThan(190);
});

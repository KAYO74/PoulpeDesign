import { expect, test, type Page } from '@playwright/test';

/* Échantillonneur de couleur et Règle (Persona Photo). */

async function openTestPhoto(page: Page) {
  await page.evaluate(() => {
    const c = document.createElement('canvas');
    c.width = 400;
    c.height = 300;
    const g = c.getContext('2d')!;
    g.fillStyle = '#ff0000';
    g.fillRect(0, 0, 200, 300);
    g.fillStyle = '#00ff00';
    g.fillRect(200, 0, 200, 300);
    (window as any).poulpe.photo.openPhotoDocument(c.toDataURL('image/png'), 'image/png', 400, 300, 'Test');
  });
  await page.waitForTimeout(300);
}

async function screen(page: Page, x: number, y: number): Promise<[number, number]> {
  const box = (await page.getByTestId('canvas').boundingBox())!;
  const p = await page.evaluate(([x, y]) => (window as any).poulpe.controller().toScreen({ x, y }), [x, y]);
  return [box.x + p.x, box.y + p.y];
}

const tool = (page: Page, t: string) => page.evaluate((x) => (window as any).poulpe.ui.set({ tool: x }), t);

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() =>
    localStorage.setItem('poulpe.settings', JSON.stringify({ showWelcome: false })),
  );
  await page.goto('/');
  await expect(page.getByTestId('canvas')).toBeVisible();
  await page.getByTestId('persona-photo').click();
  await openTestPhoto(page);
});

test('Échantillonneur : pose, lit la couleur, déplace, retire, limite à 4, efface', async ({ page }) => {
  await tool(page, 'colorSampler');
  await expect(page.getByTestId('measure-clear')).toBeVisible();
  await page.mouse.click(...(await screen(page, 100, 100)));
  await page.mouse.click(...(await screen(page, 300, 100)));
  // Un clic hors de l'image ne pose aucun point.
  await page.mouse.click(...(await screen(page, -40, 150)));
  await expect(page.getByTestId('sample-3')).toHaveCount(0);
  await expect(page.getByTestId('sample-1')).toContainText('#ff0000');
  await expect(page.getByTestId('sample-2')).toContainText('#00ff00');

  // Glisser le point 1 de l'autre côté : il prend la couleur de là-bas.
  const from = await screen(page, 100, 100);
  const to = await screen(page, 250, 200);
  await page.mouse.move(...from);
  await page.mouse.down();
  await page.mouse.move(...to, { steps: 4 });
  await page.mouse.up();
  await expect(page.getByTestId('sample-1')).toContainText('#00ff00');

  // Alt+clic retire un point.
  await page.keyboard.down('Alt');
  await page.mouse.click(...(await screen(page, 300, 100)));
  await page.keyboard.up('Alt');
  await expect(page.getByTestId('sample-2')).toHaveCount(0);
  await expect(page.getByTestId('sample-1')).toHaveCount(1);

  // Au plus quatre points : le cinquième remplace le plus ancien.
  for (const [x, y] of [
    [50, 50],
    [60, 150],
    [70, 250],
    [80, 20],
  ])
    await page.mouse.click(...(await screen(page, x, y)));
  await expect(page.getByTestId('sample-4')).toBeVisible();
  await expect(page.getByTestId('sample-5')).toHaveCount(0);
  await expect(page.getByTestId('sample-1')).toContainText('#ff0000');

  await page.getByTestId('measure-clear').click();
  await expect(page.getByTestId('sample-1')).toHaveCount(0);
});

test('Règle : mesure la distance et l’angle, Maj aimante, un clic efface', async ({ page }) => {
  await tool(page, 'ruler');
  const a = await screen(page, 50, 150);
  await page.mouse.move(...a);
  await page.mouse.down();
  await page.mouse.move(...(await screen(page, 150, 150)), { steps: 4 });
  await page.mouse.up();
  const read = page.getByTestId('ruler-readout');
  await expect(read).toContainText('L 100 px');
  await expect(read).toContainText('A 0°');
  await expect(read).toContainText('Δx 100');

  // Déplacer l'extrémité : la mesure suit (vers le haut = angle positif).
  await page.mouse.move(...(await screen(page, 150, 150)));
  await page.mouse.down();
  await page.mouse.move(...(await screen(page, 50, 50)), { steps: 4 });
  await page.mouse.up();
  await expect(read).toContainText('L 100 px');
  await expect(read).toContainText('A 90°');

  // Maj : angle aimanté par pas de 15°.
  await page.mouse.move(...(await screen(page, 200, 250)));
  await page.keyboard.down('Shift');
  await page.mouse.down();
  await page.mouse.move(...(await screen(page, 300, 220)), { steps: 4 });
  await page.mouse.up();
  await page.keyboard.up('Shift');
  await expect(read).toContainText('A 15°');

  // Un simple clic efface.
  await page.mouse.click(...(await screen(page, 120, 220)));
  await expect(page.getByTestId('ruler-readout')).toHaveCount(0);
  await expect(page.getByTestId('measure-clear')).toBeDisabled();
});

test('Indicateurs : une mire suit le pointeur, les points restent visibles', async ({ page }) => {
  const shot = async (t: string) => {
    await tool(page, t);
    const p = await screen(page, 300, 200);
    await page.mouse.move(p[0] - 3, p[1] - 3);
    await page.mouse.move(...p);
    await page.waitForTimeout(150);
    return page.getByTestId('canvas').screenshot();
  };
  const hand = await shot('hand');
  expect((await shot('colorSampler')).equals(hand)).toBe(false);
  expect((await shot('ruler')).equals(hand)).toBe(false);
  // Un point posé reste dessiné quand le pointeur s'éloigne.
  await tool(page, 'colorSampler');
  await page.mouse.click(...(await screen(page, 100, 100)));
  await page.mouse.move(...(await screen(page, 350, 280)));
  const withPoint = await page.getByTestId('canvas').screenshot();
  await page.getByTestId('measure-clear').click();
  await page.mouse.move(...(await screen(page, 350, 280)));
  await page.waitForTimeout(100);
  expect((await page.getByTestId('canvas').screenshot()).equals(withPoint)).toBe(false);
});

test('Compteur : pose, déplace, retire, limite à l’image, efface', async ({ page }) => {
  await tool(page, 'counter');
  await expect(page.getByTestId('counter-total')).toContainText('0');
  for (const [x, y] of [
    [50, 50],
    [150, 100],
    [300, 200],
  ])
    await page.mouse.click(...(await screen(page, x, y)));
  // Un clic hors de l'image ne pose rien.
  await page.mouse.click(...(await screen(page, -40, 150)));
  await expect(page.getByTestId('counter-total')).toContainText('3');
  // Glisser une marque ne change pas le total.
  await page.mouse.move(...(await screen(page, 150, 100)));
  await page.mouse.down();
  await page.mouse.move(...(await screen(page, 250, 120)), { steps: 6 });
  await page.mouse.up();
  await expect(page.getByTestId('counter-total')).toContainText('3');
  // Alt + clic retire la marque sous le pointeur.
  await page.keyboard.down('Alt');
  await page.mouse.click(...(await screen(page, 250, 120)));
  await page.keyboard.up('Alt');
  await expect(page.getByTestId('counter-total')).toContainText('2');
  // Les marques restent visibles avec la main et repartent de zéro dans un autre document.
  await tool(page, 'hand');
  await tool(page, 'counter');
  await expect(page.getByTestId('counter-total')).toContainText('2');
  await openTestPhoto(page);
  await tool(page, 'counter');
  await expect(page.getByTestId('counter-total')).toContainText('0');
  await page.mouse.click(...(await screen(page, 60, 60)));
  await expect(page.getByTestId('counter-total')).toContainText('1');
  await page.getByTestId('counter-clear').click();
  await expect(page.getByTestId('counter-total')).toContainText('0');
});

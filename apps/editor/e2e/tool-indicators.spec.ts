import { expect, test, type Page } from '@playwright/test';

/* Chaque outil montre un indicateur pendant le survol : on compare le canevas avec l'outil et sans (Main). */

async function setup(page: Page) {
  await page.addInitScript(() =>
    localStorage.setItem('poulpe.settings', JSON.stringify({ showWelcome: false, library: false })),
  );
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/');
  await expect(page.getByTestId('canvas')).toBeVisible();
  const box = (await page.getByTestId('canvas').boundingBox())!;
  const tool = (t: string) => page.evaluate((x) => (window as any).poulpe.ui.set({ tool: x }), t);
  const drag = async (t: string, x1: number, y1: number, x2: number, y2: number) => {
    await tool(t);
    await page.mouse.move(box.x + x1, box.y + y1);
    await page.mouse.down();
    await page.mouse.move(box.x + x2, box.y + y2, { steps: 5 });
    await page.mouse.up();
  };
  await drag('rect', 300, 250, 520, 420);
  await drag('ellipse', 480, 330, 700, 500);
  const clip = { x: box.x + 200, y: box.y + 150, width: 640, height: 420 };
  /** Capture du canevas avec `t` actif, le pointeur en (x, y). */
  const shot = async (t: string, x: number, y: number) => {
    await tool(t);
    await page.mouse.move(box.x + x - 3, box.y + y - 3);
    await page.mouse.move(box.x + x, box.y + y);
    await page.waitForTimeout(200);
    return page.screenshot({ clip });
  };
  return { shot, tool, box };
}

test('Remplissage vectoriel : la zone qui sera remplie est surlignée au survol', async ({ page }) => {
  const { shot } = await setup(page);
  const withTool = await shot('vectorFill', 500, 400);
  const without = await shot('hand', 500, 400);
  expect(withTool.equals(without)).toBe(false);
});

test('Ciseaux : le point de coupe est repéré sur le contour survolé', async ({ page }) => {
  const { shot } = await setup(page);
  const withTool = await shot('scissors', 302, 330);
  const without = await shot('hand', 302, 330);
  expect(withTool.equals(without)).toBe(false);
  // Loin de tout contour : rien à montrer.
  const far = await shot('scissors', 360, 330);
  const farHand = await shot('hand', 360, 330);
  expect(far.equals(farHand)).toBe(true);
});

test('Pipette : une pastille montre la couleur visée', async ({ page }) => {
  const { shot } = await setup(page);
  const withTool = await shot('eyedropper', 350, 300);
  const without = await shot('hand', 350, 300);
  expect(withTool.equals(without)).toBe(false);
});

test('Récupérer un style : une pastille montre le style pris', async ({ page }) => {
  const { shot, tool, box } = await setup(page);
  await tool('stylePicker');
  await page.mouse.click(box.x + 350, box.y + 300);
  const withTool = await shot('stylePicker', 600, 280);
  const without = await shot('hand', 600, 280);
  expect(withTool.equals(without)).toBe(false);
});

import { expect, test, type Page } from '@playwright/test';

/* Rotation de la vue : la zone de travail tourne, les clics visent toujours le bon point du document. */

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() =>
    localStorage.setItem('poulpe.settings', JSON.stringify({ showWelcome: false })),
  );
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/');
  await expect(page.getByTestId('canvas')).toBeVisible();
});

const rotation = (page: Page) => page.evaluate(() => (window as any).poulpe.ui.get().viewRotation as number);

/** Position à l'écran d'un point du document, vue éventuellement tournée. */
async function clientOf(page: Page, x: number, y: number): Promise<[number, number]> {
  return page.evaluate(
    ([x, y]) => {
      const c = (window as any).poulpe.controller();
      const r = c.canvas.getBoundingClientRect();
      const local = c.toScreen({ x, y });
      const a = (c.rotation * Math.PI) / 180;
      const dx = local.x - c.width / 2;
      const dy = local.y - c.height / 2;
      return [
        r.left + r.width / 2 + dx * Math.cos(a) - dy * Math.sin(a),
        r.top + r.height / 2 + dx * Math.sin(a) + dy * Math.cos(a),
      ] as [number, number];
    },
    [x, y],
  );
}

async function drawRect(page: Page) {
  await page.keyboard.press('u');
  const box = (await page.getByTestId('canvas').boundingBox())!;
  await page.mouse.move(box.x + 300, box.y + 250);
  await page.mouse.down();
  await page.mouse.move(box.x + 450, box.y + 330, { steps: 5 });
  await page.mouse.up();
  await page.keyboard.press('v');
  await page.mouse.click(box.x + 20, box.y + 20);
  await expect.poll(() => page.evaluate(() => (window as any).poulpe.editor.selection.length)).toBe(0);
  return page.evaluate(() => {
    const n = (window as any).poulpe.editor.doc.artboards[0].children[0];
    return { id: n.id as string, cx: n.x + n.width / 2, cy: n.y + n.height / 2 };
  });
}

test('vue tournée : le cadre tourne et un clic sélectionne bien l’objet visé', async ({ page }) => {
  const r = await drawRect(page);
  for (const deg of [90, 30, -45]) {
    await page.evaluate((d) => (window as any).poulpe.ui.set({ viewRotation: d }), deg);
    await expect(page.locator('.canvas-frame')).toHaveClass(/rot/);
    await page.evaluate(() => (window as any).poulpe.editor.select([]));
    const [x, y] = await clientOf(page, r.cx, r.cy);
    await page.mouse.click(x, y);
    await expect.poll(() => page.evaluate(() => (window as any).poulpe.editor.selection[0])).toBe(r.id);
    // À côté de l'objet (hors de lui), le clic ne le sélectionne pas.
    const [ox, oy] = await clientOf(page, r.cx + 400, r.cy + 400);
    await page.mouse.click(ox, oy);
    await expect.poll(() => page.evaluate(() => (window as any).poulpe.editor.selection.length)).toBe(0);
  }
  await page.evaluate(() => (window as any).poulpe.ui.set({ viewRotation: 0 }));
  await expect(page.locator('.canvas-frame')).not.toHaveClass(/rot/);
});

test('vue tournée : glisser un objet le déplace du bon vecteur du document', async ({ page }) => {
  const r = await drawRect(page);
  await page.evaluate(() => (window as any).poulpe.ui.set({ viewRotation: 90 }));
  const [x, y] = await clientOf(page, r.cx, r.cy);
  const zoom = await page.evaluate(() => (window as any).poulpe.ui.get().view.zoom as number);
  await page.mouse.move(x, y);
  await page.mouse.down();
  // Vers le bas de l'écran : à 90° (sens horaire), c'est vers la droite du document (+x).
  await page.mouse.move(x, y + 100 * zoom, { steps: 6 });
  await page.mouse.up();
  const n = await page.evaluate(() => {
    const k = (window as any).poulpe.editor.doc.artboards[0].children[0];
    return { x: k.x + k.width / 2, y: k.y + k.height / 2 };
  });
  expect(n.x - r.cx).toBeCloseTo(100, -1);
  expect(Math.abs(n.y - r.cy)).toBeLessThan(5);
});

test('vue tournée à 30° : un rectangle tracé d’un coin à l’autre du document a la taille attendue', async ({
  page,
}) => {
  await page.evaluate(() => (window as any).poulpe.ui.set({ viewRotation: 30 }));
  await page.keyboard.press('u');
  // Les coins sont visés dans les axes du document (le rectangle suit la page, pas l'écran).
  const a = await clientOf(page, 300, 250);
  const b = await clientOf(page, 420, 330);
  await page.mouse.move(...a);
  await page.mouse.down();
  await page.mouse.move(...b, { steps: 6 });
  await page.mouse.up();
  const n = await page.evaluate(() => {
    const k = (window as any).poulpe.editor.doc.artboards[0].children[0];
    return { w: k.width, h: k.height };
  });
  expect(n.w).toBeCloseTo(120, -1);
  expect(n.h).toBeCloseTo(80, -1);
});

test('outil Rotation de la vue : glisser tourne, Maj aimante, double-clic remet droit', async ({ page }) => {
  await page.evaluate(() => (window as any).poulpe.ui.set({ tool: 'rotateView' }));
  const box = (await page.getByTestId('canvas').boundingBox())!;
  const cx = box.x + box.width / 2;
  const cy = box.y + box.height / 2;
  // Du côté droit au-dessous du centre : un quart de tour dans le sens des aiguilles d'une montre.
  await page.mouse.move(cx + 200, cy);
  await page.mouse.down();
  await page.mouse.move(cx + 141, cy + 141, { steps: 6 });
  await page.mouse.move(cx, cy + 200, { steps: 6 });
  await page.mouse.up();
  expect(Math.abs((await rotation(page)) - 90)).toBeLessThan(2);
  await expect(page.getByTestId('view-angle')).toBeVisible();

  // Maj : 50° environ → 45°.
  const box2 = (await page.getByTestId('canvas').boundingBox())!;
  const c2x = box2.x + box2.width / 2;
  const c2y = box2.y + box2.height / 2;
  await page.getByTestId('view-rotate-reset').click();
  expect(await rotation(page)).toBe(0);
  await page.evaluate(() => (window as any).poulpe.ui.set({ tool: 'rotateView' }));
  await page.mouse.move(c2x + 200, c2y);
  await page.keyboard.down('Shift');
  await page.mouse.down();
  await page.mouse.move(c2x + 200 * Math.cos(0.87), c2y + 200 * Math.sin(0.87), { steps: 6 });
  await page.mouse.up();
  await page.keyboard.up('Shift');
  expect(await rotation(page)).toBe(45);

  await page.mouse.dblclick(c2x + 100, c2y + 100);
  expect(await rotation(page)).toBe(0);
});

test('menu Affichage : tourner la vue de 15° et la remettre droite', async ({ page }) => {
  await page.getByRole('button', { name: 'Affichage' }).click();
  await page.getByRole('menuitem', { name: /Tourner la vue à droite/ }).click();
  expect(await rotation(page)).toBe(15);
  await page.getByRole('button', { name: 'Affichage' }).click();
  await page.getByRole('menuitem', { name: /Tourner la vue à gauche/ }).click();
  await page.getByRole('button', { name: 'Affichage' }).click();
  await page.getByRole('menuitem', { name: /Tourner la vue à gauche/ }).click();
  expect(await rotation(page)).toBe(-15);
  await page.getByRole('button', { name: 'Affichage' }).click();
  await page.getByRole('menuitem', { name: /Remettre la vue droite/ }).click();
  expect(await rotation(page)).toBe(0);
});

test('indicateur : l’outil dessine une boussole au centre de la zone', async ({ page }) => {
  await page.evaluate(() => (window as any).poulpe.ui.set({ tool: 'hand' }));
  await page.mouse.move(100, 100);
  await page.waitForTimeout(150);
  const hand = await page.getByTestId('canvas').screenshot();
  await page.evaluate(() => (window as any).poulpe.ui.set({ tool: 'rotateView' }));
  await page.waitForTimeout(150);
  expect((await page.getByTestId('canvas').screenshot()).equals(hand)).toBe(false);
});

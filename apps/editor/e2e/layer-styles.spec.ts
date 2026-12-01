import { expect, test, type Page } from '@playwright/test';

/* Styles de calque : contour, superposition de couleur et de dégradé, satin. */

const first = (page: Page) => page.evaluate(() => (window as any).poulpe.editor.doc.artboards[0].children[0]);

/** Couleur [r, g, b, a] du pixel de la toile à ce point (en pixels de la page). */
const pixel = (page: Page, x: number, y: number) =>
  page.evaluate(
    ([px, py]) => {
      const c = document.querySelector('[data-testid=canvas]') as HTMLCanvasElement;
      const k = c.width / c.getBoundingClientRect().width;
      const d = c.getContext('2d')!.getImageData(Math.round(px * k), Math.round(py * k), 1, 1).data;
      return [d[0], d[1], d[2], d[3]];
    },
    [x, y],
  );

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
  await page.mouse.move(box.x + 500, box.y + 450, { steps: 6 });
  await page.mouse.up();
  await page.getByTestId('tab-effects').click();
});

test('les nouveaux styles se règlent depuis le panneau Effets', async ({ page }) => {
  await page.getByRole('checkbox', { name: 'Contour', exact: true }).check();
  await page.getByTestId('effect-outline-width').fill('10');
  await page.getByTestId('effect-outline-width').press('Enter');
  await page.getByRole('checkbox', { name: 'Superposition de dégradé' }).check();
  await page.getByRole('checkbox', { name: 'Satin' }).check();
  await page.getByRole('checkbox', { name: 'Superposition de couleur' }).check();
  const fx = (await first(page)).effects as { type: string; enabled: boolean; width?: number }[];
  expect(fx.map((e) => e.type).sort()).toEqual(['colorOverlay', 'gradientOverlay', 'outline', 'satin']);
  expect(fx.find((e) => e.type === 'outline')!.width).toBe(10);
  // Le SVG exporté porte contour, satin et couleur (le dégradé n'y est pas).
  const svg = await page.evaluate(() => {
    const p = (window as any).poulpe;
    return p.core.artboardToSvg(p.editor.doc, p.editor.doc.artboards[0]);
  });
  expect(svg).toContain('feMorphology');
  expect(svg).toContain('operator="xor"');
  await page.evaluate(() => (window as any).poulpe.editor.undo());
  const left = (await first(page)).effects as { enabled: boolean }[];
  expect(left.filter((e) => e.enabled)).toHaveLength(3);
});

test('à l’écran : la superposition recolore la forme et le contour déborde', async ({ page }) => {
  await page.evaluate(() => {
    const ed = (window as any).poulpe.editor;
    ed.apply('test', (d: any) => {
      const n = d.artboards[0].children[0];
      n.fill = { type: 'solid', color: '#0000ff' };
      n.stroke = { ...n.stroke, paint: { type: 'none' } };
      n.effects = [
        { type: 'colorOverlay', enabled: true, color: '#ff0000' },
        { type: 'outline', enabled: true, color: '#00ff00', width: 12, position: 'outside' },
      ];
    });
  });
  await page.mouse.move(5, 5);
  // Centre de la forme : rouge (la superposition masque le bleu).
  await expect.poll(async () => (await pixel(page, 400, 375))[0], { timeout: 5000 }).toBeGreaterThan(200);
  const centre = await pixel(page, 400, 375);
  expect(centre[2]).toBeLessThan(60);
  // À 5 px hors du bord gauche : le contour vert (le zoom peut décaler d'un ou deux pixels).
  const ring = await pixel(page, 300 - 4, 375);
  expect(ring[1]).toBeGreaterThan(150);
});

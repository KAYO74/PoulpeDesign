import { expect, test } from '@playwright/test';

/* Fenêtre étroite : la Bibliothèque se range seule et le document reste centré. */

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() =>
    localStorage.setItem('poulpe.settings', JSON.stringify({ showWelcome: false })),
  );
});

test('à 1024 px la Bibliothèque est rangée et le plan de travail tient dans la zone', async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 700 });
  await page.goto('/');
  await expect(page.getByTestId('canvas')).toBeVisible();
  await expect(page.locator('.library-dock')).toHaveCount(0);
  const fit = await page.evaluate(() => {
    const area = document.querySelector('canvas')!.parentElement!.getBoundingClientRect();
    const { view } = (window as any).poulpe.ui.get();
    const ab = (window as any).poulpe.editor.doc.artboards[0];
    return {
      area: area.width,
      left: view.panX + ab.x * view.zoom,
      right: view.panX + (ab.x + ab.width) * view.zoom,
    };
  });
  expect(fit.area).toBeGreaterThan(400);
  expect(fit.left).toBeGreaterThanOrEqual(0);
  expect(fit.right).toBeLessThanOrEqual(fit.area);
});

test('la Bibliothèque revient quand la fenêtre s’élargit, et le réglage enregistré reste intact', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1024, height: 700 });
  await page.goto('/');
  await expect(page.locator('.library-dock')).toHaveCount(0);
  expect(
    await page.evaluate(() => JSON.parse(localStorage.getItem('poulpe.settings') ?? '{}').library),
  ).not.toBe(false);
  await page.setViewportSize({ width: 1440, height: 800 });
  await expect(page.locator('.library-dock')).toBeVisible();
});

test('rouverte à la main en fenêtre étroite, elle y reste', async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 700 });
  await page.goto('/');
  await expect(page.locator('.library-dock')).toHaveCount(0);
  await page.evaluate(() => {
    const { ui } = (window as any).poulpe;
    ui.set({ settings: { ...ui.get().settings, library: true } });
  });
  await expect(page.locator('.library-dock')).toBeVisible();
  await page.setViewportSize({ width: 1000, height: 700 });
  await expect(page.locator('.library-dock')).toBeVisible();
});

test('nouveau document puis ouverture de la Bibliothèque à 1024 px : le plan de travail se recentre', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1024, height: 700 });
  await page.goto('/');
  await expect(page.getByTestId('canvas')).toBeVisible();
  await page.evaluate(() => (window as any).poulpe.ui.set({ dialog: 'new' }));
  await page.getByTestId('new-create').click();
  await page.evaluate(() => {
    const { ui } = (window as any).poulpe;
    ui.set({ settings: { ...ui.get().settings, library: true } });
  });
  await expect(page.locator('.library-dock')).toBeVisible();
  const fit = await page.evaluate(() => {
    const area = document.querySelector('canvas')!.parentElement!.getBoundingClientRect();
    const { view } = (window as any).poulpe.ui.get();
    const ab = (window as any).poulpe.editor.doc.artboards[0];
    return { area: area.width, right: view.panX + (ab.x + ab.width) * view.zoom };
  });
  expect(fit.right).toBeLessThanOrEqual(fit.area);
});

test('changer d’espace de travail en fenêtre étroite garde la Bibliothèque rangée sans perdre le choix', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1024, height: 700 });
  await page.goto('/');
  await expect(page.locator('.library-dock')).toHaveCount(0);
  await page.evaluate(async () => {
    const path = '/src/workspaces.ts';
    const ws = await import(/* @vite-ignore */ path);
    const id = ws.createWorkspace({
      name: 'Étroit',
      base: 'draw',
      tools: null,
      tabs: null,
      toolsColumns: 'auto',
    });
    ws.applyWorkspace(id);
  });
  await expect(page.locator('.library-dock')).toHaveCount(0);
  expect(
    await page.evaluate(() => JSON.parse(localStorage.getItem('poulpe.settings') ?? '{}').library),
  ).not.toBe(false);
  await page.setViewportSize({ width: 1440, height: 800 });
  await expect(page.locator('.library-dock')).toBeVisible();
});

test('à 800 px (navigateur) la page ne déborde pas : Exporter et les outils restent visibles', async ({
  page,
}) => {
  await page.setViewportSize({ width: 800, height: 700 });
  await page.goto('/');
  await expect(page.getByTestId('canvas')).toBeVisible();
  const sw = await page.evaluate(() => document.documentElement.scrollWidth);
  expect(sw).toBeLessThanOrEqual(800);
  await expect(page.getByRole('button', { name: 'Exporter', exact: true })).toBeInViewport({ ratio: 1 });
  await expect(page.getByTestId('toolcol')).toBeInViewport({ ratio: 1 });
});

test('l’espace Photo ne montre pas la Bibliothèque, le dessin la retrouve', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 800 });
  await page.goto('/');
  await expect(page.locator('.library-dock')).toBeVisible();
  await page.getByTestId('persona-photo').click();
  await expect(page.locator('.library-dock')).toHaveCount(0);
  await page.getByTestId('persona-draw').click();
  await expect(page.locator('.library-dock')).toBeVisible();
});

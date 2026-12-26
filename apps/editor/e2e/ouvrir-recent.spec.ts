import { expect, test } from '@playwright/test';

/* Fichier > Ouvrir un fichier récent (appli de bureau) : la liste vient du stockage local. */

test('le menu Fichier propose les fichiers récents (bureau)', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('poulpe.settings', JSON.stringify({ showWelcome: false, library: false }));
    localStorage.setItem(
      'poulpe.recent',
      JSON.stringify(['/home/fred/Affiches/Soldes.poulpe', 'C:\\Docs\\Logo.psd']),
    );
    // Fait croire à l'éditeur qu'il tourne dans l'appli de bureau, sans moteur Tauri derrière.
    (window as any).__TAURI_INTERNALS__ = {};
  });
  await page.goto('/');
  await expect(page.getByTestId('canvas')).toBeVisible();
  await page.getByRole('button', { name: 'Fichier' }).first().click();
  await page.getByRole('menuitem', { name: /Ouvrir un fichier récent/ }).click();
  await expect(page.getByRole('menuitem', { name: /Soldes\.poulpe/ })).toBeVisible();
  await expect(page.getByRole('menuitem', { name: /Logo\.psd/ })).toBeVisible();
  await page.getByRole('menuitem', { name: 'Vider la liste' }).click();
  expect(await page.evaluate(() => localStorage.getItem('poulpe.recent'))).toBe('[]');
});

test("l'écran d'accueil s'ouvre sur les fichiers récents (bureau)", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('poulpe.recent', JSON.stringify(['/home/fred/Affiches/Soldes.poulpe']));
    (window as any).__TAURI_INTERNALS__ = {};
  });
  await page.goto('/');
  await expect(page.getByTestId('recent-list')).toBeVisible();
  await expect(page.getByRole('button', { name: /Soldes\.poulpe/ })).toBeVisible();
  await page.getByRole('button', { name: 'Vider la liste' }).click();
  await expect(page.getByTestId('recent-list')).toBeHidden();
  await expect(page.getByRole('button', { name: 'Modèles', exact: true })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
});

test("sans fichier récent (navigateur), l'accueil reste sur les modèles", async ({ page }) => {
  await page.goto('/');
  await expect(page.getByTestId('new-recent')).toHaveCount(0);
});

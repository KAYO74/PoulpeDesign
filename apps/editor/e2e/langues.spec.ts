import { expect, test } from '@playwright/test';

/* Langues de l'interface : chargées à la demande, l'anglais s'affiche quand une traduction manque. */

const FILE: Record<string, string> = {
  fr: 'Fichier',
  en: 'File',
  es: 'Archivo',
  de: 'Datei',
  it: 'File',
  pt: 'Arquivo',
};

for (const lang of ['es', 'de', 'it', 'pt']) {
  test(`l'interface s'affiche en ${lang} dès le lancement`, async ({ page }) => {
    await page.addInitScript((l) => {
      localStorage.setItem('poulpe.lang', l);
      localStorage.setItem('poulpe.settings', JSON.stringify({ showWelcome: false, library: false }));
    }, lang);
    await page.goto('/');
    await expect(page.getByTestId('canvas')).toBeVisible();
    await expect(page.getByRole('button', { name: FILE[lang], exact: true }).first()).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.lang)).toBe(lang);
  });
}

test('une traduction manquante retombe sur l’anglais, puis le français', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('poulpe.lang', 'de');
    localStorage.setItem('poulpe.settings', JSON.stringify({ showWelcome: false, library: false }));
  });
  await page.goto('/');
  await expect(page.getByTestId('canvas')).toBeVisible();
  const r = await page.evaluate(async () => {
    const { t, setLang } = (window as any).poulpe.i18n;
    await setLang('de');
    const out = {
      known: t('menu.file'),
      unknownKey: t('cle.inexistante.xyz'),
      placeholders: t('name.artboard', { n: 3 }),
    };
    await setLang('fr');
    return out;
  });
  expect(r.known).toBe('Datei');
  expect(r.unknownKey).toBe('cle.inexistante.xyz');
  expect(r.placeholders).toBe('Zeichenfläche 3');
});

test('changer de langue dans les Préférences met à jour les menus', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('poulpe.settings', JSON.stringify({ showWelcome: false, library: false }));
  });
  await page.goto('/');
  await expect(page.getByTestId('canvas')).toBeVisible();
  await page.evaluate(() => (window as any).poulpe.i18n.setLang('it'));
  await expect(page.getByRole('button', { name: 'Modifica', exact: true }).first()).toBeVisible();
  await page.evaluate(() => (window as any).poulpe.i18n.setLang('fr'));
  await expect(page.getByRole('button', { name: 'Édition', exact: true }).first()).toBeVisible();
});

test('le premier lancement (bureau) propose les six langues', async ({ page }) => {
  await page.addInitScript(() => {
    (window as any).__TAURI_INTERNALS__ = {
      invoke: async (cmd: string) => (cmd === 'installer_language' ? null : []),
      transformCallback: () => 0,
    };
  });
  await page.goto('/');
  await expect(page.getByTestId('start-lang-es')).toBeVisible({ timeout: 10000 });
  for (const l of ['fr', 'en', 'de', 'it', 'pt'])
    await expect(page.getByTestId(`start-lang-${l}`)).toBeVisible();
  await page.getByTestId('start-lang-de').click();
  await expect.poll(() => page.evaluate(() => localStorage.getItem('poulpe.lang'))).toBe('de');
});

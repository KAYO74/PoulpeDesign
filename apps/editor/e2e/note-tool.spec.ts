import { expect, test, type Page } from '@playwright/test';

/* Outil Note : commentaires posés sur le document, gardés dans le fichier, jamais exportés. */

async function screen(page: Page, x: number, y: number): Promise<[number, number]> {
  const box = (await page.getByTestId('canvas').boundingBox())!;
  const p = await page.evaluate(([x, y]) => (window as any).poulpe.controller().toScreen({ x, y }), [x, y]);
  return [box.x + p.x, box.y + p.y];
}

const notes = (page: Page) => page.evaluate(() => (window as any).poulpe.editor.doc.notes ?? []);

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() =>
    localStorage.setItem('poulpe.settings', JSON.stringify({ showWelcome: false })),
  );
  await page.goto('/');
  await expect(page.getByTestId('canvas')).toBeVisible();
  await page.evaluate(() => (window as any).poulpe.ui.set({ tool: 'note' }));
});

test('Note : pose, écrit, déplace, annule, retire', async ({ page }) => {
  await page.mouse.click(...(await screen(page, 200, 300)));
  expect(await notes(page)).toHaveLength(1);
  await page.getByTestId('note-text').fill('À revoir : le titre');
  await page.getByTestId('note-text').press('Enter');
  expect((await notes(page))[0].text).toBe('À revoir : le titre');
  await expect(page.getByTestId('note-count')).toContainText('1');

  // Glisser la note la déplace d'un seul pas d'historique.
  await page.mouse.move(...(await screen(page, 206, 306)));
  await page.mouse.down();
  await page.mouse.move(...(await screen(page, 406, 506)), { steps: 6 });
  await page.mouse.up();
  const moved = (await notes(page))[0];
  expect(moved.x).toBeGreaterThan(350);
  await page.keyboard.press('Control+z');
  expect((await notes(page))[0].x).toBeLessThan(250);

  // Une deuxième note, puis Alt + clic la retire.
  await page.mouse.click(...(await screen(page, 600, 700)));
  expect(await notes(page)).toHaveLength(2);
  await page.keyboard.down('Alt');
  await page.mouse.click(...(await screen(page, 606, 706)));
  await page.keyboard.up('Alt');
  expect(await notes(page)).toHaveLength(1);
  // Un clic sur la note restante la choisit ; Supprimer la retire.
  await page.mouse.click(...(await screen(page, 206, 306)));
  await page.getByTestId('note-delete').click();
  expect(await notes(page)).toHaveLength(0);
});

test('Note : les notes sont gardées dans le document et visibles avec les autres outils', async ({
  page,
}) => {
  await page.mouse.click(...(await screen(page, 200, 300)));
  await page.getByTestId('note-text').fill('Garder');
  await page.getByTestId('note-text').press('Enter');
  const json = await page.evaluate(() => JSON.stringify((window as any).poulpe.editor.doc));
  expect(JSON.parse(json).notes[0].text).toBe('Garder');
  const canvas = page.getByTestId('canvas');
  const withNote = await canvas.screenshot();
  await page.evaluate(() => (window as any).poulpe.ui.set({ tool: 'hand' }));
  await page.keyboard.press('Control+z');
  await page.keyboard.press('Control+z');
  const without = await canvas.screenshot();
  expect(without.equals(withNote)).toBe(false);
});

test('Note : le texte est écrit tout de suite après le clic et reste dans sa note', async ({ page }) => {
  // Le focus passe au champ : on peut taper sans cliquer dedans (« e » ne change pas d'outil).
  await page.mouse.click(...(await screen(page, 200, 300)));
  await page.keyboard.type('Premiere');
  expect(await page.evaluate(() => (window as any).poulpe.ui.get().tool)).toBe('note');
  // Sans Entrée : un clic sur l'image pose une 2e note, la 1re garde son texte.
  await page.mouse.click(...(await screen(page, 500, 300)));
  await page.keyboard.type('Seconde');
  // Un clic sur la 1re note garde le texte de la 2e dans la 2e.
  await page.mouse.click(...(await screen(page, 206, 306)));
  const list = await notes(page);
  expect(list.map((n: any) => n.text)).toEqual(['Premiere', 'Seconde']);
  await expect(page.getByTestId('note-text')).toHaveValue('Premiere');
});

test('Note : Échap quitte le champ, Ctrl+Z dans un champ vide défait la pose', async ({ page }) => {
  await page.mouse.click(...(await screen(page, 200, 300)));
  await page.keyboard.press('Control+z');
  expect(await notes(page)).toHaveLength(0);
  await page.mouse.click(...(await screen(page, 200, 300)));
  // Le champ prend le focus juste après le clic : on l'attend (machine chargée) avant d'écrire.
  await expect.poll(() => page.evaluate(() => document.activeElement?.tagName)).toBe('INPUT');
  await page.keyboard.type('Texte');
  await page.keyboard.press('Escape');
  expect(await page.evaluate(() => document.activeElement?.tagName)).not.toBe('INPUT');
  expect((await notes(page))[0].text).toBe('Texte');
});

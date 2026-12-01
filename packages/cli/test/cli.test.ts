import { mkdtemp, readFile, readdir, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { createDocument, createRect, encodePoulpe } from '@poulpe/core';
import { collectFiles, run } from '../src/cli';

const io = () => {
  const out: string[] = [],
    err: string[] = [];
  return { out, err, io: { log: (m: string) => out.push(m), error: (m: string) => err.push(m) } };
};

async function sample(dir: string, name: string, pages = 1) {
  const doc = createDocument({ width: 120, height: 80 });
  doc.name = name;
  doc.artboards[0].children.push(createRect({ x: 10, y: 10, width: 60, height: 40 }));
  for (let i = 1; i < pages; i++) {
    const next = structuredClone(doc.artboards[0]);
    next.id = `ab${i}`;
    next.name = `Page ${i + 1}`;
    doc.artboards.push(next);
  }
  const path = join(dir, `${name}.poulpe`);
  await writeFile(path, encodePoulpe(doc));
  return path;
}

describe('poulpe-cli', () => {
  it('info : nom, pages, objets', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'poulpe-cli-'));
    const f = await sample(dir, 'affiche', 2);
    const { out, io: i } = io();
    expect(await run(['info', f], i)).toBe(0);
    expect(out.join('\n')).toContain('Pages : 2');
    expect(out.join('\n')).toContain('120 × 80 px');
  });

  it('export png : image de la bonne taille, mise à l’échelle', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'poulpe-cli-'));
    const f = await sample(dir, 'logo');
    const outDir = join(dir, 'sortie');
    const { out, io: i } = io();
    expect(await run(['export', f, '--format', 'png', '--scale', '2', '--out', outDir], i)).toBe(0);
    expect(out).toEqual([join(outDir, 'logo.png')]);
    const png = await readFile(join(outDir, 'logo.png'));
    expect([...png.subarray(0, 4)]).toEqual([0x89, 0x50, 0x4e, 0x47]);
    // Largeur et hauteur dans l'en-tête IHDR.
    expect(png.readUInt32BE(16)).toBe(240);
    expect(png.readUInt32BE(20)).toBe(160);
  });

  it('export svg d’une page choisie', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'poulpe-cli-'));
    const f = await sample(dir, 'livre', 3);
    const outDir = join(dir, 'o');
    expect(await run(['export', f, '--format', 'svg', '--page', '2', '--out', outDir], io().io)).toBe(0);
    expect(await readdir(outDir)).toEqual(['livre-2.svg']);
    expect(await readFile(join(outDir, 'livre-2.svg'), 'utf8')).toContain('<svg');
  });

  it('batch : tous les .poulpe d’un dossier, toutes les pages', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'poulpe-cli-'));
    await sample(dir, 'a', 2);
    await sample(dir, 'b');
    await writeFile(join(dir, 'notes.txt'), 'x');
    expect((await collectFiles([dir])).map((p) => p.split('/').pop())).toEqual(['a.poulpe', 'b.poulpe']);
    const outDir = join(dir, 'png');
    expect(await run(['batch', dir, '--out', outDir], io().io)).toBe(0);
    expect((await readdir(outDir)).sort()).toEqual(['a-1.png', 'a-2.png', 'b.png']);
  });

  it('erreurs claires : page absente, fichier illisible, option invalide', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'poulpe-cli-'));
    const f = await sample(dir, 'x');
    const bad = join(dir, 'casse.poulpe');
    await writeFile(bad, 'pas un zip');
    let r = io();
    expect(await run(['export', f, '--page', '5', '--out', dir], r.io)).toBe(1);
    expect(r.err.join('')).toContain("la page 5 n'existe pas");
    // Le chemin du fichier n'apparaît qu'une fois dans le message.
    expect(r.err.join('').split(f).length - 1).toBe(1);
    r = io();
    expect(await run(['export', bad, '--out', dir], r.io)).toBe(1);
    expect(r.err.length).toBe(1);
    r = io();
    expect(await run(['export', f, '--format', 'gif'], r.io)).toBe(2);
    expect(await run(['export', f, '--scale', '100'], io().io)).toBe(2);
    expect(await run(['nimporte'], io().io)).toBe(2);
    r = io();
    expect(await run(['frob'], r.io)).toBe(2);
    expect(r.err.join('')).toContain('Commande inconnue : frob');
    expect(await run(['--help'], io().io)).toBe(0);
  });
});

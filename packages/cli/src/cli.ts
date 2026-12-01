import { mkdir, readFile, readdir, stat, writeFile } from 'node:fs/promises';
import { basename, extname, join } from 'node:path';
import { parseArgs } from 'node:util';
import { Resvg } from '@resvg/resvg-js';
import {
  artboardToSvg,
  decodePoulpe,
  walkDocument,
  type Artboard,
  type PoulpeDocument,
  type TextFlow,
} from '@poulpe/core';

/*
 * Ligne de commande : lire des fichiers .poulpe et les exporter sans ouvrir l'appli.
 *   poulpe-cli info fichier.poulpe
 *   poulpe-cli export fichier.poulpe [--format svg|png] [--page 2|toutes] [--scale 2] [--out dossier]
 *   poulpe-cli batch dossier-ou-fichiers... [--format png] [--out dossier]
 * L'export passe par le SVG du document : les calques de réglage et les effets d'image ne sont
 * pas pris en compte (comme l'export SVG de l'appli).
 */

export const USAGE = `Poulpe Design en ligne de commande

  poulpe-cli info <fichier.poulpe>
  poulpe-cli export <fichier.poulpe> [options]
  poulpe-cli batch <dossier ou fichiers .poulpe...> [options]

Options d'export :
  --format svg|png   Format de sortie (png par défaut)
  --page N|all       Page à exporter, à partir de 1 (toutes par défaut)
  --scale X          Échelle du PNG, de 0.1 à 16 (1 par défaut)
  --out DOSSIER      Dossier de sortie (à côté du fichier par défaut)
  --help             Cette aide
`;

export interface Io {
  log: (msg: string) => void;
  error: (msg: string) => void;
}

const defaultIo: Io = { log: (m) => console.log(m), error: (m) => console.error(m) };

/** Pages du document (sans les pages maîtres), dans l'ordre. */
export function pagesOf(doc: PoulpeDocument): Artboard[] {
  return doc.artboards.filter((a) => !a.master);
}

export async function loadDocument(path: string): Promise<PoulpeDocument> {
  return decodePoulpe(new Uint8Array(await readFile(path)));
}

/** Rendu d'une page : SVG (texte) ou PNG (octets). */
export function renderPage(
  doc: PoulpeDocument,
  page: Artboard,
  format: 'svg' | 'png',
  scale: number,
  flows: Map<string, TextFlow>,
): string | Uint8Array {
  const svg = artboardToSvg(doc, page, { flows });
  if (format === 'svg') return svg;
  const png = new Resvg(svg, {
    fitTo: { mode: 'zoom', value: scale },
    font: { loadSystemFonts: true },
  })
    .render()
    .asPng();
  return new Uint8Array(png);
}

function describe(doc: PoulpeDocument): string {
  const pages = pagesOf(doc);
  let layers = 0;
  for (const _ of walkDocument(doc)) layers++;
  const lines = [
    `Nom : ${doc.name}`,
    `Version du format : ${doc.version}`,
    `Pages : ${pages.length}`,
    ...pages.map((p, i) => `  ${i + 1}. ${p.name} — ${Math.round(p.width)} × ${Math.round(p.height)} px`),
    `Objets : ${layers}`,
    `Images : ${Object.keys(doc.assets).length}`,
  ];
  return lines.join('\n');
}

interface ExportOptions {
  format: 'svg' | 'png';
  page: string;
  scale: number;
  out?: string;
}

/** Exporte les pages choisies d'un fichier ; renvoie les fichiers écrits. */
export async function exportFile(file: string, opts: ExportOptions): Promise<string[]> {
  const doc = await loadDocument(file);
  const pages = pagesOf(doc);
  if (!pages.length) throw new Error('aucune page à exporter.');
  let chosen: { page: Artboard; index: number }[];
  if (opts.page === 'all') chosen = pages.map((page, index) => ({ page, index }));
  else {
    const n = Number(opts.page);
    if (!Number.isInteger(n) || n < 1 || n > pages.length)
      throw new Error(`la page ${opts.page} n'existe pas (1 à ${pages.length}).`);
    chosen = [{ page: pages[n - 1], index: n - 1 }];
  }
  const dir = opts.out ?? file.replace(/[^/\\]*$/, '') ?? '.';
  await mkdir(dir || '.', { recursive: true });
  const base = basename(file, extname(file));
  const flows = new Map<string, TextFlow>();
  const written: string[] = [];
  for (const { page, index } of chosen) {
    const name = pages.length === 1 ? base : `${base}-${index + 1}`;
    const target = join(dir || '.', `${name}.${opts.format}`);
    const data = renderPage(doc, page, opts.format, opts.scale, flows);
    await writeFile(target, data);
    written.push(target);
  }
  return written;
}

/** Fichiers .poulpe d'une liste de dossiers et de fichiers (les dossiers sont parcourus, un seul niveau). */
export async function collectFiles(inputs: string[]): Promise<string[]> {
  const out: string[] = [];
  for (const input of inputs) {
    const s = await stat(input);
    if (s.isDirectory()) {
      for (const name of (await readdir(input)).sort())
        if (name.toLowerCase().endsWith('.poulpe')) out.push(join(input, name));
    } else out.push(input);
  }
  return out;
}

/** Point d'entrée : renvoie le code de sortie (0 = tout s'est bien passé). */
export async function run(argv: string[], io: Io = defaultIo): Promise<number> {
  let parsed;
  try {
    parsed = parseArgs({
      args: argv,
      allowPositionals: true,
      options: {
        format: { type: 'string', default: 'png' },
        page: { type: 'string', default: 'all' },
        scale: { type: 'string', default: '1' },
        out: { type: 'string' },
        help: { type: 'boolean', short: 'h' },
      },
    });
  } catch (e) {
    io.error(`${(e as Error).message}\n\n${USAGE}`);
    return 2;
  }
  const [command, ...inputs] = parsed.positionals;
  const v = parsed.values;
  if (v.help || !command) {
    io.log(USAGE);
    return command || v.help ? 0 : 2;
  }
  const format = v.format;
  const scale = Number(v.scale);
  if (format !== 'svg' && format !== 'png') {
    io.error(`Format inconnu : ${format} (svg ou png).`);
    return 2;
  }
  if (!(scale >= 0.1 && scale <= 16)) {
    io.error(`Échelle invalide : ${v.scale} (de 0.1 à 16).`);
    return 2;
  }
  if (!['info', 'export', 'batch'].includes(command)) {
    io.error(`Commande inconnue : ${command}\n\n${USAGE}`);
    return 2;
  }
  if (!inputs.length) {
    io.error(`La commande « ${command} » demande au moins un fichier.\n\n${USAGE}`);
    return 2;
  }
  const opts: ExportOptions = { format, page: v.page === 'toutes' ? 'all' : v.page, scale, out: v.out };
  let failed = 0;
  try {
    if (command === 'info') {
      for (const f of inputs) {
        io.log(`# ${f}\n${describe(await loadDocument(f))}`);
      }
    } else if (command === 'export' || command === 'batch') {
      const files = command === 'batch' ? await collectFiles(inputs) : inputs;
      if (!files.length) {
        io.error('Aucun fichier .poulpe trouvé.');
        return 1;
      }
      for (const f of files) {
        try {
          for (const w of await exportFile(f, opts)) io.log(w);
        } catch (e) {
          failed++;
          io.error(`${f} : ${(e as Error).message}`);
        }
      }
    } else {
      io.error(`Commande inconnue : ${command}\n\n${USAGE}`);
      return 2;
    }
  } catch (e) {
    io.error((e as Error).message);
    return 1;
  }
  return failed ? 1 : 0;
}

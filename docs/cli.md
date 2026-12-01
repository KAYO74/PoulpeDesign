# Command line

`packages/cli` exports `.poulpe` files without opening the app: handy for scripts, CI jobs and batch exports. It is a developer tool, run from a clone of the repository (Node 22+, `pnpm install` done once).

```sh
npx tsx packages/cli/src/main.ts info affiche.poulpe
npx tsx packages/cli/src/main.ts export affiche.poulpe --format png --scale 2 --out sortie
npx tsx packages/cli/src/main.ts batch mes-fichiers/ --format svg --out sortie
```

| Command                      | What it does                                                           |
| ---------------------------- | ---------------------------------------------------------------------- |
| `info <file>`                | Name, format version, pages (name and size), object and image counts   |
| `export <file...>`           | Exports the chosen pages of each file                                  |
| `batch <folder or files...>` | Same as `export`, on every `.poulpe` file of a folder (one level deep) |

Export options: `--format svg\|png` (png by default), `--page N\|all` (all by default, pages are numbered from 1), `--scale X` (PNG zoom, 0.1 to 16), `--out FOLDER` (next to the file by default). A single-page file gives `name.png`; several pages give `name-1.png`, `name-2.png`… Exit code 0 when everything worked, 1 when a file failed, 2 for a wrong command.

Limits: the export goes through the document's SVG, like "Export as SVG" in the app. Adjustment layers and image effects are not applied, and text uses the fonts installed on the computer.

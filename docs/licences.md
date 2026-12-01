# Licenses and origin of the content

Poulpe Design is built with artificial intelligence: the project's creator describes what he wants, and Claude (Anthropic) writes the code, the documentation and the images. This page says where each part comes from and under which license, so that anyone can check that nothing is taken from proprietary software such as Photoshop, Illustrator or Affinity.

Last checked: October 5, 2026, on version 1.0.

## Poulpe Design's code

All the code in the `packages/` and `apps/` folders was written for Poulpe Design and is distributed under the [MPL-2.0](../LICENSE). The check found no third-party license or copyright header, no comment flagging copied code, and no proprietary binary file (`.psd`, `.abr`, `.icc`, `.ttf` or `.otf` fonts).

- **File formats.** Opening and exporting Photoshop files (`.psd`) goes through the open-source library [ag-psd](https://github.com/Agamnentzar/ag-psd) (MIT), and opening PDF and Illustrator files goes through [pdf.js](https://github.com/mozilla/pdf.js) (Apache-2.0). Print PDFs follow the public PDF/X-4 and XMP standards.
- **RAW photos.** Camera RAW files are read by [rawloader](https://github.com/pedrocr/rawloader) (LGPL-2.1), compiled to WebAssembly in `crates/poulpe-raw-wasm`; demosaicing and development are written for Poulpe Design. The LGPL is met because the whole app is open source: anyone can rebuild it with a modified rawloader.
- **Free brushes.** The optional "Free brushes" pack (Brush panel) contains the settings of [MyPaint](https://github.com/mypaint/mypaint-brushes) brushes by David Revoy, Ramón Miranda, Tanda, Kaerhon and the MyPaint team, all released into the public domain (CC0 1.0, see the project's `Licenses.dep5`). Only settings are used (size, hardness, flow, spacing, randomness); the tip shapes are drawn for Poulpe Design. Photoshop `.abr` packs can be installed by users but none is bundled: popular `.abr` packs are almost never free for redistribution.
- **HEIC / HEIF photos.** Read by [heifer](https://crates.io/crates/heifer) (MIT or Apache-2.0, pure Rust, no C code, no `unsafe`), compiled to WebAssembly in `crates/poulpe-heic-wasm` and loaded only when a HEIC file is opened. The code licence does not cover patents: HEVC, the codec inside HEIC, is covered by patent pools, and the app does not grant any patent licence. Poulpe Design only reads HEIC (never writes it).
- **Print colors.** The CMYK profile is computed by Poulpe Design itself (`packages/core/src/cmyk.ts` and `icc.ts`); the official FOGRA39 profile, which cannot be redistributed, is not included, only named.
- **Magic eraser.** It rebuilds the image from the photo itself, with an algorithm written for Poulpe Design and without any AI model.
- **Image tracing.** The algorithm is written for Poulpe Design from published methods (k-means, edge following, Schneider curves). Potrace, whose GPL license is incompatible, is not used.
- **AI background removal.** The U²-Net "silueta" model (Apache-2.0 for U²-Net, MIT for the rembg project's version) is downloaded at build time, with its checksum verified, and run by ONNX Runtime (MIT) on the computer.
- **AI object selection.** The SlimSAM model (Apache-2.0, derived from Meta's Segment Anything, also Apache-2.0; quantized ONNX conversion by Xenova) is downloaded at build time, pinned to a Hugging Face commit with its checksum verified, and run by ONNX Runtime on the computer.
- **AI upscale.** The Real-ESRGAN `realesr-general-x4v3` model (BSD-3-Clause; ONNX conversion of the official weights) is downloaded at build time, pinned to a Hugging Face commit with its checksum verified, and run by ONNX Runtime on the computer.
- **Lens blur (depth).** The Depth Anything V2 _Small_ model (Apache-2.0; the larger variants are non-commercial and are not used; community ONNX int8 conversion) is downloaded at build time, pinned to a Hugging Face commit with its checksum verified, and run by ONNX Runtime on the computer.
- **Command line.** `packages/cli` (developer tool, not shipped in the app) draws PNG files from the SVG export with [resvg-js](https://github.com/yisibl/resvg-js) (MPL-2.0, binding of the resvg library) and runs through [tsx](https://github.com/privatenumber/tsx) (MIT).
- **Extensions.** They run in QuickJS (MIT).
- **LUT looks.** The six looks are computed by Poulpe Design; `.cube` files are a public format.

The notices for these components ship with the app in `LICENCES-TIERS.txt`.

## Libraries used

All are under open-source licenses compatible with the MPL-2.0.

| Part                                                   | Count | Licenses                                                                                                                                                             |
| ------------------------------------------------------ | ----- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Interface and engine (npm packages shipped in the app) | 116   | Mostly MIT, BSD-3-Clause, Apache-2.0 (pdf.js), MIT or Apache-2.0 (Tauri), MPL-2.0 or Apache-2.0 (DOMPurify), MIT and Zlib (pako), ISC, 0BSD (tslib), OFL-1.1 (fonts) |
| Desktop app (Rust libraries)                           | 533   | MIT, Apache-2.0, BSD, ISC, Zlib, Unicode-3.0, Unlicense, MPL-2.0, CDLA-Permissive-2.0, 0BSD, CC0                                                                     |

To run the check again: `pnpm licenses list --prod` and, in `apps/desktop/src-tauri`, `cargo metadata --format-version 1`.

## Fonts

The 7 fonts shipped with Poulpe Design are under the free [SIL Open Font License](https://openfontlicense.org) and come from [Fontsource](https://fontsource.org): Inter, Montserrat, Playfair Display, Lora, Oswald, Bricolage Grotesque and Pacifico. The templates use only these.

Arial, Georgia, Times New Roman, Courier New, Verdana and Trebuchet MS are only offered in the font list when they are already installed on the computer; they are not shipped with Poulpe Design.

## Icons, templates and illustrations

- **Tool and workspace icons** (tool column, workspace tabs): [Lucide](https://lucide.dev), ISC license (compatible with the MPL-2.0), copied into `apps/editor/src/components/lucideTools.ts`. Copyright (c) Lucide Icons and Contributors; some drawings derive from Feather (MIT, Cole Bemis). The ISC notice is kept in [`apps/editor/src/components/LICENSE-lucide.md`](../apps/editor/src/components/LICENSE-lucide.md).
- **Icons** in the library: [Phosphor Icons](https://phosphoricons.com), MIT license, see [`packages/library/LICENSE-icons.md`](../packages/library/LICENSE-icons.md).
- **Templates, shapes, frames, illustrations and palettes**: drawn for Poulpe Design, under the MPL-2.0.
- **Logo** of Poulpe Design: drawn for Poulpe Design.

## Home page images

The screenshots in `docs/images/` are taken in Poulpe Design itself, with demo documents made for the purpose. They use only free fonts: the OFL fonts above for the interface and the designs, and DejaVu Sans Mono (free Bitstream Vera license) for the interface's numbers.

## Trademarks

Poulpe Design is affiliated with neither Adobe nor Serif. Photoshop, Illustrator, Affinity and Canva are trademarks of their owners; they are mentioned only to compare features and to name the supported file formats.

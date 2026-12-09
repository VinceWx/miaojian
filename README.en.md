<div align="center">

<img src="docs/logo.png" width="96" alt="MiaoJian" />

# MiaoJian

**Turn your story into a resume people remember**

A front-end-only resume editor and A4 typesetting tool: true paginated preview, WYSIWYG editing, one-click export to a printable vector PDF.

**Live demo: <https://vincewx.github.io/miaojian/dist/#/>**

[简体中文](README.md) | [繁體中文](README.zh-TW.md) | [English](README.en.md) | [日本語](README.ja.md)

![Vue](https://img.shields.io/badge/Vue-3.5-42b883?logo=vue.js&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178c6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-6-646cff?logo=vite&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-111111)

</div>

---

## What it is

The slowest part of writing a resume is not the content, it is the layout: change one word and the whole page reflows, switch devices and the line width changes, and the exported PDF never matches what you saw on screen.

MiaoJian exists to fix exactly that — **every page you see in the preview is the page you get after export**.

- No sign-up, no backend; your data stays in your own browser
- Pagination is driven by real DOM measurement, so list items are never sliced in half and headings never dangle at the bottom of a page
- Export produces a vector PDF (selectable text, clickable links), or high-resolution PNGs
- The build output is a **single HTML file** — double-click to run offline, easy to hand to other people

## Screenshots

| Home | Editor |
| --- | --- |
| <img src="docs/screenshots/home.png" alt="Home" /> | <img src="docs/screenshots/editor.png" alt="Editor" /> |

| Dark theme | Templates |
| --- | --- |
| <img src="docs/screenshots/editor-dark.png" alt="Dark theme" /> | <img src="docs/screenshots/templates.png" alt="Templates" /> |

| About (3D lanyard) | Pricing |
| --- | --- |
| <img src="docs/screenshots/about.png" alt="About" /> | <img src="docs/screenshots/pricing.png" alt="Pricing" /> |

## Features

**Typesetting**

- True A4 pagination: an 850px design canvas is mapped onto A4, so print and preview are identical
- Three density presets: Compact (~7.5pt body, targets 2 pages) / Standard (~9pt) / Relaxed
- List items never break across pages, headings never dangle; per-section "keep together" and "page break before"
- 3 color themes + 10 suggested colors + custom colors, 5 system font stacks
- Page settings: margins, line height, spacing, header and footer toggles

**Editing**

- Module tree: module → child items; click a parent to see its content list, click a child to edit just that item
- TipTap rich text: bold / italic / underline / text color / font size / link / lists / alignment / image / clear formatting
- Icons: 177 bundled open-source SVGs (Lucide + Simple Icons) with search and pagination, plus custom SVG paste
- Modules support drag-and-drop reordering, show/hide toggles and delete confirmation
- All four panes can be collapsed and resized by dragging; sizes and collapsed state persist
- "Click to locate" switch: clicking anything in the preview jumps to the matching module and editor block and highlights it
- Undo / redo, autosave, multi-resume management (duplicate / rename / delete)

**Export**

- PDF via the browser print panel: vector text, clickable links, exact A4 paper size
- Images: per-page PNG (3x resolution) or one long image
- JSON: import / export resume data for backup and migration

**AI**

- OpenAI-compatible API with 6 built-in provider presets (OpenAI / DeepSeek / Qwen / Moonshot / SiliconFlow / OpenRouter)
- Four actions: generate / optimize / polish / refine, each with an editable and savable prompt
- Connection test; when AI is not configured, the AI buttons prompt you and open the settings dialog

**Site**

- Landing page, template gallery, pricing, changelog, about (draggable three.js 3D lanyard)
- Light and dark themes with a ripple transition
- Simplified Chinese / Traditional Chinese / English UI
- Liquid-glass navbar (collapses into a pill on scroll), dot-field background, text-pressure heading, side anchor nav, back-to-top

## Getting started

Don't want to set anything up? Just open the hosted version: **<https://vincewx.github.io/miaojian/dist/#/>**

Requirements: Node.js >= 18, pnpm >= 9

```bash
# install dependencies
pnpm install

# dev server (http://127.0.0.1:5173)
pnpm dev

# type check
pnpm typecheck

# build the single-file bundle dist/index.html
pnpm build
```

After building, `dist/index.html` is a self-contained HTML file (~3.8 MB, ~1.6 MB gzipped). Double-click it to use the app offline.

## Usage

### Two storage modes

| Mode | Where data lives | Notes |
| --- | --- | --- |
| Dev (`pnpm dev`) | `data/*.json` in the project | Read and written through the `/__resume` endpoints provided by a Vite plugin |
| Single-file build | Browser localStorage | `data/*.json` is embedded as seed data at build time; later edits stay on the local machine |

Both modes expose the same API (see `src/utils/storage.ts`). To plug in your own backend, replace the few functions in that file.

### Exporting PDF

Click "Download → Export PDF" in the toolbar. A short guide appears first, then the system print panel opens:

- Set the destination to "Save as PDF"
- Keep margins at default
- Uncheck "Headers and footers"
- Check "Background graphics"

### Configuring AI

Toolbar "AI Config" → fill in Base URL / API Key / model / temperature, or pick a provider preset → "Test connection", then save. The prompts for all four actions are editable in the same dialog.

Your API key is stored only in your own browser, and requests go straight from the browser to the endpoint you configured — no intermediate server.

### Adding a resume

- Toolbar "Manage → Duplicate current resume", then edit it in the left panel
- Or create a new JSON file under `data/` (visible after a refresh in dev mode)
- Or use "Download → Export JSON" to back up, and "Import" to restore

## Project structure

```
miaojian/
├── index.html                      # entry HTML
├── package.json                    # dependencies and scripts
├── vite.config.ts                  # Vite config: single-file build + dev data API
├── tsconfig.json
├── LICENSE                         # MIT
├── data/                           # resume data (read/written in dev; embedded as seed at build)
│   ├── lofisu.json                 # sample resume
│   └── 我的简历.json
├── public/
│   └── favicon.ico
├── docs/                           # README assets
│   ├── logo.png
│   └── screenshots/
├── scripts/
│   ├── gen-logo.mjs                # generate multi-size logo and favicon.ico from a source image
│   ├── gen-lanyard-assets.mjs      # generate 3D lanyard textures (front / back / strap)
│   ├── verify.mjs                  # rendering and export regression
│   ├── verify-print.mjs            # print layout regression
│   └── verify-editor.mjs           # editor interaction regression
└── src/
    ├── main.ts                     # app entry
    ├── App.vue                     # site shell: navbar / footer / splash / theme
    ├── router.ts                   # hash router (works under file://)
    ├── version.ts                  # version and changelog data (shared with the home badge)
    ├── assets/
    │   ├── avatar/                 # about-page avatar
    │   ├── icons/                  # 177 open-source SVGs (general / brand)
    │   ├── lanyard/                # lanyard textures
    │   └── logo/                   # logo in 8 sizes
    ├── components/
    │   ├── editor/                 # editor: module tree, block editors, rich text, icon picker, AI config
    │   ├── resume/                 # resume rendering: page, atoms, inline rich text, chips, icons, thumbnails
    │   └── site/                   # site: navbar, footer, motion components, 3D lanyard, profile card
    ├── composables/
    │   ├── usePagination.ts        # measurement + pagination
    │   ├── useResumeStore.ts       # resume state, autosave, undo/redo
    │   ├── useTheme.ts             # theme switching (ripple)
    │   └── useReveal.ts            # scroll reveal and parallax
    ├── i18n/index.ts               # Simplified Chinese / Traditional Chinese / English
    ├── pages/                      # home, templates, editor, pricing, changelog, about, AI config
    ├── styles/                     # site / editor / resume / print stylesheets
    ├── templates/index.ts          # template registry
    ├── theme/themes.ts             # themes, density presets, fonts, page geometry
    ├── types/resume.ts             # data model
    └── utils/
        ├── atoms.ts                # resume → atoms
        ├── paginate.ts             # streaming pagination algorithm
        ├── export.ts               # PDF / PNG export
        ├── storage.ts              # dual-mode storage (file / localStorage)
        ├── ai.ts                   # AI config and calls
        ├── icons.ts, iconAssets.ts # icon resolution and asset manifest
        └── inline.ts, factory.ts, bus.ts
```

## Tech stack

| Area | Choice |
| --- | --- |
| Framework | Vue 3.5 (`<script setup>`) + TypeScript |
| Build | Vite 6 + `vite-plugin-singlefile` (single-file output) |
| Router | Vue Router 4 (hash mode) |
| UI library | Naive UI (NSplit, NDrawer, NSkeleton, NDropdown, …) |
| Rich text | TipTap 3 |
| 3D | three.js (about-page lanyard with verlet strap physics) |
| Imaging | html2canvas (PNG export) |
| Icons | Lucide + Simple Icons (ISC / CC0) |

## Extending

- **New template**: add an entry to `TEMPLATES` in `src/templates/index.ts` (`style` defines the layout, `build` produces a blank resume with placeholder content)
- **New theme**: add an entry to `THEMES` in `src/theme/themes.ts`
- **New icon**: drop the SVG into `src/assets/icons/general/` or `brand/` and register it in `src/utils/iconAssets.ts`
- **New language**: add a message set in `src/i18n/index.ts` and include it in the language switcher

## Verification scripts

`scripts/verify*.mjs` run headless Chrome regressions (rendering, pagination, export, editor interaction):

```bash
pnpm dev                # start the dev server first
node scripts/verify.mjs
```

The Chrome path in these scripts is hard-coded to the default Windows install location; change `executablePath` for other environments.

## Known limitations

- Only one template ships today (the high-density technical resume); the template system is ready, adding one is a single config entry
- Localization covers the shell (navbar, landing page, toolbar, module tree, help panel, footer); field labels inside forms are still Chinese
- No AI key is bundled — you configure your own endpoint; unconfigured AI buttons guide you to the settings dialog
- PDF export relies on the browser print panel and cannot be fully silent
- The editor is designed for desktop; mobile offers three tabs: Modules / Edit / Preview
- The single-file bundle is ~3.8 MB, mostly three.js and TipTap

## License

[MIT](LICENSE) © 2026 VinceWx

Icon assets come from [Lucide](https://lucide.dev/) (ISC) and [Simple Icons](https://simpleicons.org/) (CC0), each under its own license.

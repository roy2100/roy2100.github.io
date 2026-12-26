# CLAUDE.md

This file provides guidance to coding agents working in `roy2100 studio` (`royl.uk`).

## Commands

```bash
npm install        # install devDependencies (vite, typescript)
npm run dev        # Vite dev server
npm run build      # runs `node build.js` -> outputs `dist/`
npm run typecheck  # tsc --noEmit
```

## Architecture

A zero-runtime-dependency showcase built with vendored [`underreact`](https://github.com/roy2100/underreact) (`src/vendor/underreact/`) + `x/icon` + `x/ui/{portal,dialog,tabs}`:

- **`projects.json`** — data source; each entry defines `id`, `name`, `label`, `category` (`frameworks` | `desktop` | `web` | `writing`), `tagline`, `description`, `stack`, `color`, `demo`, optional `demoLabel`, and `github`.
- **`src/App.tsx`** — Apple-style app grid with category `<Tabs>`, project detail `<Dialog>`, and `⌘K` / `/` quick-jump command palette.
- **`build.js`** — thin wrapper invoking `vite build` so Cloudflare Pages (`Build command: node build.js`, `Output directory: dist/`) works without dashboard changes.

## Adding a project

Edit `projects.json` — no component changes needed.

## Design principles

Keep the site quiet and minimal — a calm Apple-style app grid with purposeful, keyboard-accessible interactions (`Tabs`, `Dialog`, `⌘K`). Prefer removing over adding.

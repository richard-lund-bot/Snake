# CLAUDE.md

Conventions for AI coding assistants working in this repo: **Richard Lund Winther's
scroll-driven 3D résumé**, built on React Three Fiber + TypeScript. A fixed 3D
background (a procedural three.js island with a figure of the owner) sits behind
scrollable HTML content (About → résumé timeline → projects).

The app code started as a fork of [dayinji/sen-3d-resume](https://github.com/dayinji/sen-3d-resume)
(MIT, snapshot `c9a9fe3`), following NextWork's "Build a 3D Resume Site" guide. All
of Sen Zheng's personal content (model, résumé, works, logos, images) has been
removed. Keep `LICENSE` and `NOTICE`, and keep the footer credit "Original 3D résumé
code by Sen Zheng" linking to https://about.senbuzy.com.

## Repo layout

- **[`web/`](web)** — the front-end app. Every code path below is relative to `web/`,
  and npm commands run inside `web/`.
- **[`tutor/`](tutor)** — upstream's tutorials (Chinese), kept for reference.
- `web/public/arcade/` — the LO-FI Arcade this repo used to hold (one self-contained
  `index.html`), kept as a static page and linked from the projects section.

## Commands

```bash
cd web
npm install
npm run dev        # http://localhost:5173
npm run build      # type-check + bundle to dist/
npm run typecheck  # tsc -b
npm run lint       # ESLint (lightweight; `any` is allowed in scene code)
```

No tests. After editing, check `npm run typecheck` and look at the result in a real
browser — the 3D look can't be judged from code alone.

## Architecture

- `index.html` → `src/main.tsx` → `src/App.tsx`: one fixed `<Canvas>` plus the scrollable
  HTML overlay. No backend, no router.
- **3D scene** (`src/scene/`) — everything is procedural three.js; no model or texture files.
  - `Scene.tsx` — sky gradient, lights, the scroll-driven camera rig and post-processing
    (DepthOfField → Bloom → SMAA).
  - `World.tsx` — the island: pitch, ring road, the truck that follows the scroll, trees,
    clouds, and one "station" per résumé entry.
  - `Character.tsx` — the figure of the owner, built from primitives. Its appearance is the
    `look` object at the top (hair, glasses, sweater, …); head and eyes follow the cursor.
  - `layout.ts` — where the stations sit; `parts.tsx` — `Box`/`Cyl`/`Ball`/`Cone` helpers
    with cached flat-shaded materials.
- **Content** — `App.tsx` (`COPY`: About text and first-screen labels), `src/ui/Resume.tsx`
  (timeline), `src/data/works.ts` (projects; optional long-form details as
  `src/content/works/<slug>.md`, see `src/data/workDocs.ts`).
- **Languages** — Norwegian (`nb`, default) and English (`en`), see `src/i18n.ts`. Every
  piece of copy exists in both; change both when editing text.
- `LoadingScreen`, `NoiseOverlay` and the scrims / frosted rail in `App.tsx` are overlays.

## Camera stops (keep these in step)

Scroll position maps to a "frame": `0` = hero, `50·k` = résumé entry `k`, last frame =
projects. Each has a plain camera keyframe in `KEYS` at the top of `Scene.tsx`.

Adding or removing a résumé entry means changing **all three** together:
`FOCUS_POINTS` in `src/data/focusPoints.ts`, the entries in `src/ui/Resume.tsx` (both
languages), and `STATION_AZ` in `src/scene/layout.ts` + the `STATIONS` list in `World.tsx`.

## Conventions

- TypeScript `strict`. Data and UI are fully typed; imperative three.js code may use `any`.
- Tunables (lights, camera, blur, colours) are plain constants at the top of the component
  that uses them — edit those; there is no tweak panel or config file.
- `base: './'` in `vite.config.ts`: the build works from any sub-path; join public assets
  with `import.meta.env.BASE_URL`.
- The résumé text comes from the owner's CV (March 2024). Don't invent facts about the
  owner — ask. Don't publish phone number, address, birth date or references.
- Never commit the owner's photos, API tokens or `.env` files.

## Deploy

`.github/workflows/deploy.yml` builds `web/` and publishes to GitHub Pages on every push
to `main`. It needs the repo's Pages source set to **GitHub Actions** (Settings → Pages).
The old arcade publish branch (`claude/magical-dirac-f2c9f1`) is obsolete once that is
switched. The owner tests on the live site, so say clearly whether a change has reached
`main` or only the working branch.

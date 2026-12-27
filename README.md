# Rishik Rontala's portfolio

The portfolio opens with a drawing that follows your pointer. Click or tap anywhere in the drawing to open the page. It leads to an interactive preview of [Ledge Vale](https://ledgevale.xyz/), an index of 26 projects, a draggable Atlas, and a silent Earshot encoder.

## Run locally

Use Node 22.12 or newer and the checked-in npm lockfile.

```sh
npm ci
npm run dev
```

The development server prints its URL. You can also hold the drawing, press Enter or Space, or choose **Skip to work**. Open BLACKOUT to compare the two emulator captures. In the seating plan on that page, try 1.8 m, 1.2 m, then 0.6 m.

Select projects by title, step through previews or use the contact sheet. Atlas accepts pointer drags, horizontal touch gestures and direction buttons. Browser Back returns to the previous selection. The menu goes straight to the index, Atlas, About or Contact. The page respects reduced motion and the pause button stops the moving artwork.

Move over the homepage lettering or choose **Reveal projects**. On the Ledge Vale page, choose **Explore the island** and try the side buttons. **Enlarge** makes the app easier to inspect on a phone. In Earshot, type a few words and choose **Save print** to download a drawing based on the encoded tones. The artwork is generated on the device.

## Check the build

```sh
npm test
npm run lint
npm run build
npm run build:single
npx playwright install chromium
node scripts/journey.mjs
node scripts/cursor.mjs
node scripts/entrance.mjs
node scripts/local-demos.mjs
node scripts/island-cover.mjs
npm run preview
```

With the preview running, use a second terminal.

```sh
npm run verify
npm run shots
```

The browser scripts expect Chromium. Set `CHROMIUM_PATH` to use an existing executable and skip the browser install. The preview checks default to http://127.0.0.1:4173/. Set `BASE` to point at another build.

- Unit tests cover the project catalog, repository coverage, the Atlas layout, the curtain model and the Earshot message format.
- The journey script defaults to the single-file build with the network disabled. It opens each project, decodes its image, compares its links with the catalog and returns to the same entry. It also checks keyboard focus, the two small demos, direct links, narrow headings, a missing canvas and an image failure.
- The cursor script checks the pointer over the entry screen, modal menu, previews and Atlas. It also exercises native input, keyboard, touch, forced colors and reduced motion.
- The verification script checks contrast pairs, keyboard use, the held entry gesture, reduced motion, headings, filters, Atlas coverage and overflow. Screenshots go to `shots/`.

## Edit the site

Start with `src/data/site.js` for the introduction, project stories, credits, categories and links. The list sorts by date. Each slug gets a route such as `#/work/blackout`. Add a 1600 × 1000 JPEG under `src/assets/work/` and register it in `src/components/ProjectPlate.jsx`. The preview, contact sheet, Atlas and project page share the image. A generated plate covers failed loads.

The weekly workflow in `.github/workflows/github-sync.yml` updates the public repository snapshot in `sync/github.json`. Check the README, working build and evidence before listing a new project. Track exclusions in `sync/curation.json`. Link private projects through public demos only. Standalone builds with no public host can use an embedded preview in `ProjectDemo.jsx` and a `demo` label in the catalog. Keep prototype and submission status accurate.

See [DESIGN.md](DESIGN.md) for the motion and layout decisions and [LIMITATIONS.md](LIMITATIONS.md) for the boundaries of the two demonstrations. Archivo and JetBrains Mono ship locally with their licenses in `public/licenses/`.

## Build outputs

`npm run build` writes a static site to `dist/`. Relative assets and hash routes support a GitHub Pages subpath. The existing Pages workflow deploys a push to main after tests and a production build. Building locally leaves the published site unchanged.

`npm run build:single` writes `dist-single/index.html`. Open it directly in a browser to use the portfolio offline. Project links, GitHub and Devpost require a network connection.

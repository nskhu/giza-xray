# Great Pyramid X-Ray

[![CI](https://github.com/nskhu/giza-xray/actions/workflows/ci.yml/badge.svg)](https://github.com/nskhu/giza-xray/actions/workflows/ci.yml)

An interactive X-ray cutaway of the Great Pyramid of Giza. The whole structure is see-through, so the
passages, chambers and air shafts show up as glowing lines inside it. Zoom from the full pyramid down
to individual stone blocks. Two smaller models, the Step Pyramid of Djoser at Saqqara and the Bent
Pyramid at Dahshur, can be picked in the panel or opened with `?pyramid=djoser` or `?pyramid=bent`.

**[Live demo](https://nskhu.github.io/giza-xray/)**

![The whole pyramid, with passages, chambers and shafts glowing inside](docs/overview.png)

## Run it

```
npm install
npm run dev
```

Then open the address it prints. Node 20.19+ (or 22.12+). It runs entirely in the browser.

## Use it

- Drag to orbit, right-drag to pan, scroll to zoom towards the cursor.
- Switch layers on and off, or jump to a place, from the panel. Labels in the scene are clickable too.
- Add a place to the address, like `#kings` or `#queens`, to open it directly, or `?pyramid=djoser#burial` for the Step Pyramid. `Esc` or `Home` returns to the overview.

## How it works

Built with three.js and Vite. The model is generated from measured figures, not from a mesh file.

```
src/pyramids/ one folder per pyramid: its survey figures, each tagged with its source and
              confidence, and the code that turns them into geometry (khufu, djoser, bent)
src/session.js shows one pyramid on the shared stage, and removes it again on switching
src/geometry/ line primitives, faint faces, course levels, ground grid, corbelled rooms
src/render/   renderer, glow and level of detail
src/camera/   animated fly-to between places
src/ui/       control panel and labels
tests/        checks the model against survey figures and for internal consistency
```

`npm test` runs the tests, `npm run lint` checks the code, `npm run build` makes a static site.

## Accuracy

The layout is a schematic built from published surveys, so treat dimensions as approximate. Which
figures are measured and which are estimates is listed in [docs/accuracy.md](docs/accuracy.md).

## License

MIT, see [LICENSE](LICENSE).

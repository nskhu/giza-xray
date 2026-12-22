# Great Pyramid X-Ray

[![CI](https://github.com/nskhu/giza-xray/actions/workflows/ci.yml/badge.svg)](https://github.com/nskhu/giza-xray/actions/workflows/ci.yml)

An interactive X-ray cutaway of the Great Pyramid of Giza. The whole structure is see-through, so the
passages, chambers and air shafts show up as glowing lines inside it. Zoom from the full pyramid down
to individual stone blocks. Khufu opens by default. The selector also offers the Great Sphinx
(`?pyramid=sphinx`), the Bent Pyramid (`?pyramid=bent`), Djoser’s Step Pyramid (`?pyramid=djoser`),
the Red Pyramid (`?pyramid=red`), the Serapeum of Saqqara (`?pyramid=serapeum`),
the Osireion of Abydos (`?pyramid=osireion`) and Meidum (`?pyramid=meidum`).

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
- Select a label or a place in the panel to open its description, confidence and source. Nearby labels appear as you zoom, even while the card is open. Close the card to return to the overview.
- Add a place to the address, like `#kings` or `#queens`, to open it directly, or `?pyramid=djoser#burial` for the Step Pyramid. `Esc` or `Home` returns to the overview.

## Explore Meidum

Choose **Historical state** to compare the ruins with the seven-step, eight-step and smooth-sided
reconstructions from the same viewpoint. The address records the selected state, for example
`?pyramid=meidum&phase=e2`. A location on a specific exterior selects that state automatically.
See the [Meidum survey notes](docs/meidum.md) for the measurements and reconstruction limits.

## Explore the Osireion

Open `?pyramid=osireion#plan` for the full approach and transverse halls, or
`?pyramid=osireion#island` to explore the piers, stairs and perimeter cells. The
[survey notes](docs/osireion.md) explain the water plane, cuttings and optional roof reconstruction.

## Explore the Serapeum

Open `?pyramid=serapeum#plan` for a map of the underground galleries. Choose **Amasis II sarcophagus**
to inspect the chest, then **Amasis II lid** to see its separate location near the entrance.
The [site notes](docs/serapeum.md) explain where dimensions and positions are approximate.
Khufu and Djoser also have dedicated [sarcophagus close-ups](docs/sarcophagi.md).

## Explore the Red Pyramid

Open `?pyramid=red` and choose a north-south section to follow the descent. Compare the two lower
chambers with the higher east-west vault. Use a horizontal cut to inspect the floor plan.
See the [survey notes](docs/red.md) for the reconstructed floor level and differing measurements.

## Explore the Great Sphinx

Open `?pyramid=sphinx#rear-pit` to inspect the blind pit. Use **View source** on a location card to read the underlying study. Close the card to return to the overview.

- Use **Evidence view** to compare the recorded sections, inferred paths, geology, repair phases and historical water level. The seismic target is optional and its shape is unknown.
- Select a vertical or horizontal **Section plane** and drag the cut position in metres. Underground clips at the enclosure floor. Choose **Overview** in Evidence view to restore the initial layers.
- **Separate repairs** lifts three illustrative sets of masonry for comparison. The displacement is a display convention.

See [Sphinx research and accuracy](docs/sphinx.md) for measurements, primary sources and interpretation limits.

## How it works

Built with three.js and Vite. The model is generated from measured figures, not from a mesh file.

```
src/pyramids/ one folder per pyramid: its survey figures, each tagged with its source and
              confidence, and the code that turns them into geometry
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

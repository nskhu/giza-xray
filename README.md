# Great Pyramid X-Ray

An interactive X-ray cutaway of the interior of the Great Pyramid of Giza. The whole structure is
see-through: passages, chambers, shafts and masonry courses are drawn as glowing lines, and you can
zoom from the full pyramid down to individual block joints.

## Run

```
npm install
npm run dev      # http://127.0.0.1:5173
npm test         # unit tests
npm run lint
npm run build    # static site in dist/
```

Node 20.19 or later (or 22.12+). Everything runs in the browser; there is no backend.

## Using it

- Drag to orbit, right-drag to pan, scroll to zoom towards the cursor.
- The panel toggles layers and jumps to named places. Labels in the scene are clickable too.
- `#kings`, `#gallery`, `#queens` and the other place ids in the URL open the view at that place.
- `Esc` or `Home` returns to the overview. Settings are remembered between visits.

## Structure

```
src/
  data/survey.js     measured figures, each tagged with its source and confidence
  model/             builds the pyramid from the data (layout.js resolves every key point)
  geometry/          line primitives: Layer, tube, box, wall courses
  render/            renderer, post-processing and level of detail
  camera/            animated fly-to
  ui/                control panel and labels
tests/               layout, geometry, settings and level-of-detail tests
```

`layout.js` is a pure function from the survey data to coordinates, so the tests can check the model
against independent measurements (for example that the passage geometry reproduces Petrie's
Queen's Chamber and King's Chamber floor levels).

## Data and confidence

All figures are in `src/data/survey.js`. Each is tagged: `[M]` published measurement, `[D]` derived
from other figures, `[E]` estimate where sources disagree or only a range exists. Main sources:
Wikipedia "Great Pyramid of Giza"; Petrie, _The Pyramids and Temples of Gizeh_ (1883) via J. Alison's
tables; Gantenbrink and Djedi shaft reports; ScanPyramids publications.

Verified against Petrie's text (chapter 7, sections 39 to 55): the King's Chamber walls (north wall
8.40 m south of centre, east wall 7.75 m east, west wall 2.74 m west), the Grand Gallery lying on the
same line as the Ascending Passage (about 7.3 m east), the Great Step at the pyramid's mid-plane, the
Queen's passage step (33.2 m from the gallery doorway, floor dropping 0.6 m to the Queen's floor level
of 21.21 m), the Queen's Chamber niche, and the antechamber position. Only some of these are independent checks in the tests (the Queen's floor level and the gallery
slope are derived from the passage geometry and compared with Petrie); the rest of the figures are
inputs that the tests keep consistent with each other.

Known weak points, where the model is an interpretation rather than a survey:

| Item                                          | Status                                                                                                             |
| --------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| Queen's Chamber east-west position            | Centred on the pyramid axis, which sources state loosely; the short jog in its passage is schematic                |
| Relieving chambers                            | Footprints and mid-range heights from Vyse (1837); heights are irregular, Campbell's and beam thickness estimated  |
| King's shafts                                 | Angles and the first horizontal block are measured; jog sizes are estimates and exit heights are computed          |
| Queen's shafts                                | Angles, horizontal runs and the 18 m north bend from Gantenbrink; door at 59.4 m (a later figure is 63.4 m)        |
| Well shaft                                    | Start, grotto and join are published; the route between them is a simplified polyline                              |
| Grand Gallery wall slots and ramp height      | Counts are published; sizes are estimates                                                                          |
| Masonry courses                               | Count and thickness profile follow Petrie's records; individual course heights are generated                       |
| Robbers' tunnel                               | Height, length and turn are published; its east-west position is an estimate                                       |
| ScanPyramids Big Void and North Face Corridor | Detected by muon imaging and endoscopy (corridor 17 to 23 m up, 0.7 to 2 m behind the face); positions approximate |

Not modelled: the bedrock knoll, casing stones, the satellite pyramids and temples.

## License

MIT, see [LICENSE](LICENSE).

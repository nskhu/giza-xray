# Accuracy notes

The [Great Sphinx research notes](sphinx.md) cover historical repairs, drillings and geophysical uncertainty.
The [Red Pyramid research notes](red.md) compare survey dimensions and explain the upper chamber reconstruction.
See the [Serapeum plan and inventory](serapeum.md) and [Khufu and Djoser sarcophagus measurements](sarcophagi.md) for the individual stone chests.
The [Osireion survey notes](osireion.md) cover the central hall, platform cuttings and water channel.
The [Meidum survey notes](meidum.md) compare the three reconstructed envelopes with the surviving tower.

Every figure lives in [`src/pyramids/khufu/survey.js`](../src/pyramids/khufu/survey.js) and is tagged `[M]` published
measurement, `[D]` derived from other figures, or `[E]` estimate where sources disagree. Main sources:
Wikipedia "Great Pyramid of Giza"; Petrie, _The Pyramids and Temples of Gizeh_ (1883); Gantenbrink and
Djedi shaft reports; ScanPyramids publications.

Verified against Petrie's text (chapter 7, sections 39 to 55): the King's Chamber walls (north wall
8.40 m south of centre, east wall 7.75 m east, west wall about 2.7 m west), the Grand Gallery lying on the
same line as the Ascending Passage (about 7.3 m east), the Great Step at the pyramid's mid-plane, the
Queen's passage step (33.2 m from the gallery doorway, floor dropping 0.6 m to the Queen's floor level
of 21.21 m), the Queen's Chamber niche, and the antechamber position. Only some of these are independent checks in the tests (the Queen's floor level and the gallery
slope are derived from the passage geometry and compared with Petrie); the rest of the figures are
inputs that the tests keep consistent with each other.

## Small details

These are real features, but the sources give little or no size and position, so every dimension below
is an estimate (`[E]` in `survey.js`). Zoom in with the places "Gantenbrink's Door", "Behind the Door
(Djedi)" and "Khufu Cartouches".

| Detail                               | What is known                                                                                                                                                                                                        | What is estimated                                                                              |
| ------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| Gantenbrink's Door                   | Polished limestone slab, about 5 mm wider than the 20 cm shaft, with a 5 to 7 mm gap under it; two copper rods bent down about 90 degrees, the left one broken halfway (Gantenbrink 1993)                            | Rod size and height, slab thickness (sources say 6 to 8.3 cm; 7 cm used)                       |
| Drill hole                           | The 2002 Pyramid Rover drilled the door                                                                                                                                                                              | Its 19 mm size (the camera width) and its position (drawn low in the middle, between the rods) |
| Second stone                         | Found 21 cm behind the first, with a crack (Hawass 2002, Djedi 2011)                                                                                                                                                 | Where and how the crack runs (no source says)                                                  |
| Red marks behind the door            | Djedi report: a red line along the shaft beside the right-hand wall, a black mark where it meets the second stone, three figures between the line and the wall at about 45 degrees (masons' marks or hieratic signs) | Every size and spacing                                                                         |
| North door                           | Reported only: no robot has seen it, so it is drawn as a plain slab with no fittings                                                                                                                                 | Its position, and everything about it                                                          |
| Gang marks in the relieving chambers | Red paint on the side and end walls of the four upper chambers, in three crew names, different on the north and south walls (Roth, SAOC 48); none is reported in Davison's                                           | Count and position of each mark (19 blocks in all), and the shape of each sign                 |
| Friends of Khufu                     | A painted gang inscription on the south slope of the top chamber's gabled roof, towards its west end (a photo in a Curiosmos article; secondary sources)                                                             | Its size, exact spot and the shape of each sign                                                |

Left out because no size or position was found: the Dixon relics from 1872 (a dolerite ball, a copper
hook and a piece of cedar), and the narrowed block and niches in the King's south shaft (Upuaut, 1992).

Petrie's section 58 and nearby sections also fix the King's Chamber coffer position (about 1.23 m from the
north wall, 1.38 m from the west wall), the nine roof beams and the granite leaf thickness (about 0.40 m).
The antechamber shows the granite leaf in separate recesses north of the three portcullis slots.
The spacing and clearance are schematic. See [Petrie, §50](https://pdfs.petrieproject.com/cu31924012038927.pdf#page=117)
and [Wheeler’s section](https://gizamedia.rc.fas.harvard.edu/documents/wheeler_antiquity_9_2.pdf#page=10).
The 20 illustrative gang marks represent the distribution across four chambers. Roth’s count of 19 refers to inscribed blocks.
The Big Void's 2.5 m by 2.5 m section is a placeholder: the 2017 paper only says its cross-section is
similar to the Grand Gallery's.

Known weak points, where the model is an interpretation rather than a survey:

| Item                                          | Status                                                                                                                                                                                            |
| --------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Queen's Chamber east-west position | The level passage follows a straight line 7.29 m east of centre at both ends, following [Petrie §40](https://www.gizapyramids.org/pdf_library/petrie_gizeh.pdf#page=35). The chamber's east wall is provisionally aligned with the east door jamb. |
| Relieving chambers                            | Footprints and mid-range heights from Vyse (1837); heights are irregular, Campbell's and beam thickness estimated                                                                                 |
| King's shafts                                 | Angles and the first horizontal block are measured; jog sizes are estimates and exit heights are computed                                                                                         |
| Queen's shafts                                | Angles, horizontal runs and the 18 m north bend from Gantenbrink; door at 59.4 m (a later figure is 63.4 m)                                                                                       |
| Well shaft                                    | Start, grotto and join are published; the route between them is a simplified polyline                                                                                                             |
| Grand Gallery wall slots and ramp height      | Counts are published; sizes are estimates                                                                                                                                                         |
| Masonry courses                               | Count and thickness profile follow Petrie's records; individual course heights are generated                                                                                                      |
| Robbers' tunnel                               | Height, length and turn are published; its east-west position is an estimate                                                                                                                      |
| ScanPyramids Big Void and North Face Corridor | Detected by muon imaging and endoscopy (corridor 17 to 23 m up, 0.7 to 2 m behind the face); positions approximate                                                                                |

Not modelled: the bedrock knoll, casing stones, the satellite pyramids and temples.

## Step Pyramid of Djoser

The second model is much simpler, because far fewer interior dimensions are published online. Its figures are in
[`src/pyramids/djoser/survey.js`](../src/pyramids/djoser/survey.js), tagged the same way. Sources: English and
German Wikipedia (citing Lauer, Verner, Lehner and Edwards), the Egyptian Ministry of Tourism and Antiquities
(Southern Tomb page), odysseyadventures.ca and ancientegyptonline.co.uk. I could not reach Lauer, Firth and
Quibell, or Verner themselves, and no source I could read gives the height or set-back of each step.

| Detail          | What is known                                                                                         | What is estimated                                                                                                                  |
| --------------- | ----------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| The six steps   | Six steps, 62.5 m high (some say 60 m), 121 m east-west by 109 m north-south                          | The height and set-back of each step; the faces are drawn upright                                                                  |
| Masonry courses | The blocks of the final phase are 0.50 to 0.52 m high; their courses tilt about 17 degrees inward     | Only the horizontal course lines are drawn (one per 0.52 m, spaced evenly in each step); the inward tilt and block lengths are not |
| Earlier stages  | First mastaba 63 m square and 8.4 m high (8 m in one source); third stage 79.5 by 71.5 m and 8 m high | Where they stood: M1 is centred on the shaft, and M3 is M2 (71.5 m square) stretched eastward. The second stage has no height      |
| Central shaft   | About 7 m square and 28 m deep                                                                        | Its exact position, taken as the centre                                                                                            |
| Burial chamber  | A vault of four granite courses at the foot of the shaft, a ceiling hole about 1 m across             | Its size (about 3 by 1.7 by 1.7 m; no source gives it); the course joints are spaced evenly                                        |
| Roof plug       | One block of about 3.5 tonnes                                                                         | Its length (1.65 m) is derived from the mass, the 1 m hole and a typical granite density of 2.7 t/m3; it is drawn as a cylinder    |
| Entrance        | A stair from the north, then a tunnel                                                                 | How deep it goes (about 10 m) and how wide it is (about 1.2 m), from one non-academic source; its length, angle and exact join     |
| Eastern shafts  | Eleven shafts, 30 to 33 m deep (sources differ; 32 m is drawn), ending in galleries that run west     | Their section, position and spacing, and the gallery length                                                                        |

A note on the burial chamber: the figure of 1.6 m, which turns up for it online, is the crypt of the Southern Tomb
(1.6 m square, 1.3 m high), so it is not used here.

Left out because no position was found, although some sizes are published:

- **Southern Tomb:** shaft 7.5 m square and about 31 m deep (Ministry of Tourism and Antiquities), with a granite
  sarcophagus of 16 blocks. It lies at the south-west of the enclosure, but where the pyramid stands inside the
  enclosure is not given.
- **Enclosure wall:** about 544 by 277 m, 10.5 m high and about 1,645 m long, with 14 false doors and one real
  entrance, and 1,680 niches.
- **Great trench:** 750 m long and 40 m wide, excavated to only about 5 m.
- **Galleries and rooms:** the blue-tiled rooms (sizes not found), the Great Pit, the serdab (about 16 to 17 degrees
  inward tilt, no size) and the roughly 6 km of galleries (5.5 to 6 km depending on the source).
- **Earlier four-step stage (P1):** 85.5 by 77 m and 42 m high, but its step sizes are not known.

## Bent Pyramid

The third model is a small bonus, with far fewer published interior figures than the Great Pyramid. Its figures are
in [`src/pyramids/bent/survey.js`](../src/pyramids/bent/survey.js), tagged the same way. Sources: the French,
English and German Wikipedia. The French one cites Maragioglio and Rinaldi (1964) and Dormion and Verd'hurt (2016)
page by page, and its figures agree with each other, so they are used where sources differ. Fakhry, Stadelmann,
Perring and Petrie could not be read online, and no plan with coordinates was found.

| Detail             | What is known                                                                                                                        | What is estimated                                                                                                                                                                                                                                                         |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Outer form         | Base 188.6 m, height 105.07 m, bend at 49.07 m, lower slope 54 degrees 34 minutes, upper slope 43 degrees 21 minutes                 | Nothing: the upper slope is derived from the bend and the apex, and the test checks it against the quoted one                                                                                                                                                             |
| Casing courses     | Fine limestone casing, largely intact; its blocks lean inward 6 to 13 degrees                                                        | The block height (0.7 m) is a drawing choice; the lean is not drawn                                                                                                                                                                                                       |
| North entrance     | 11.80 m up the north face, centred; passage 1.10 m wide and 1.05 m high; 12.6 m at 28 degrees 22 minutes, then 26 degrees 20 minutes | Its length: the second leg ends where the floor reaches the published 22.40 m depth, giving about 76 m (sources say 74 to 78.6 m)                                                                                                                                         |
| Vestibule, chamber | Vestibule 5.4 m long and 12.6 m high. Chamber 4.96 by 6.30 m, 17.3 m high, 15 corbels. Floor 6.75 m above passage. | The plan position and the 6.3 m vertical wall below the approximately 11 m vault are estimates. Another source gives 4.30 m for the longer dimension. |
| West entrance      | 33.22 m up the west face; descending passage 67.66 m (30 degrees 09 minutes, then 24 degrees 17 minutes), then about 20 m level      | Its section (taken as the north one), that it is centred on the face, and where the two portcullis slabs stand and how big they are                                                                                                                                       |
| Portcullis blocks  | Two slabs slid down ramps; the first came down, the second never did and stays up, held by a cedar beam                              | Sizes and places along the gallery; the ramps themselves are not drawn                                                                                                                                                                                                    |
| Pit                | A pit 1.28 m deep at the foot of the descent                                                                                         | Its length (1.5 m)                                                                                                                                                                                                                                                        |
| Upper chamber | 7.97 m north-south by 5.26 m east-west. [Monnier's photogrammetry](https://web.ujaen.es/investiga/egiptologia/journalarchitecture/downloads/JAEA4/JAEA4-2020.pdf#page=17) gives 14.0 ± 0.1 m total height and 15 corbels. | The original floor is approximated at gallery level. The [2016 reconstruction](https://www.researchgate.net/publication/303024616_The_construction_phases_of_the_Bent_Pyramid_at_Dahshur_A_reassessment) places the start of corbelling 3.20 m above the floor. Individual course rises are interpolated. |
| Connecting passage | 0.74 by 0.92 m. Opens 12.6 m above the lower chamber floor. | The route descends from between the barriers and turns through the south wall. The bend and inclination are schematic. |
| Satellite pyramid  | 52.8 m base, 26 m high; about 55 m south of the pyramid (the German Wikipedia disagrees: 53 m, 32 m, east entrance)                  | The 55 m is taken as the gap between the two faces; its entrance and inside are not drawn                                                                                                                                                                                 |

The derived floor levels (22.40 m below ground for the passage, about 15.65 m below ground for the chamber, about 3.4 m
above ground for the upper chamber) come from the figures above, not from a published section.

Left out because no size or position was found:

- **Chimney and relieving vaults:** a shaft above the lower chamber and a small vault above it are mentioned
  (8.90 m high), but sources disagree on whether it is on the axis.
- **Niches, cedar beams and the cracks** covered with gypsum inside the chambers.
- **Earlier building phases:** the planned steeper form (about 58 degrees, 157 m base) and the displaced early faces.
- **Surroundings:** the enclosure wall, the causeway of about 704 m and the valley temple.

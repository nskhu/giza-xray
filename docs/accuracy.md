# Accuracy notes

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
The Big Void's 2.5 m by 2.5 m section is a placeholder: the 2017 paper only says its cross-section is
similar to the Grand Gallery's.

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

## Step Pyramid of Djoser

The second model is much simpler, because far fewer interior dimensions are published online. Its figures are in
[`src/pyramids/djoser/survey.js`](../src/pyramids/djoser/survey.js), tagged the same way. Sources: Wikipedia
(citing Lehner, Verner and Lauer), odysseyadventures.ca and ancientegyptonline.co.uk. I could not reach Lauer,
Firth and Quibell, or Verner themselves.

| Detail         | What is known                                                                | What is estimated                                                                                                                           |
| -------------- | ---------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| The six steps  | Six steps, 62.5 m high (some say 60 m), 121 m east-west by 109 m north-south | The height and set-back of each step; the faces are drawn upright                                                                           |
| Central shaft  | About 7 m square and 28 m deep                                               | Its exact position, taken as the centre                                                                                                     |
| Burial chamber | A granite vault at the foot of the shaft, closed by a plug of about 3.5 t    | Its size (about 3 by 1.7 by 1.7 m; sources disagree); the plug is not drawn                                                                 |
| Entrance       | A stair from the north, then a tunnel                                        | How deep it goes (about 10 m) and how wide it is (about 1.2 m), from one non-academic source; its length, angle and exact join to the shaft |
| Eastern shafts | Eleven shafts about 32 m deep, ending in galleries that run west             | Their section, position and spacing, and the gallery length                                                                                 |

Left out because no size or position was found: the blue-tiled chambers, the South Tomb, the Great Pit, the
roughly 6 km of other galleries and the enclosure wall.

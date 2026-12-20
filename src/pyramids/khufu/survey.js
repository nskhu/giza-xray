/**
 * Measured and published dimensions of the Great Pyramid, in metres and degrees.
 *
 * Every figure carries a confidence tag in the comment beside it:
 *   [M] published measurement      [D] derived from other published figures
 *   [E] estimate where sources disagree or only a range is published
 * Source keys: W = Wikipedia "Great Pyramid of Giza"; P = Petrie, "Pyramids and
 * Temples of Gizeh" (1883), from the archive.org full text and as quoted by J. Alison (home.hiwaay.net/~jalison);
 * G = Gantenbrink / Djedi shaft reports; S = ScanPyramids (muon imaging, 2016-2023);
 * R = Pyramid Rover (2002) and Djedi (2011) door reports, as summarised on Wikipedia and in the
 * National Geographic coverage; U = Upuaut-2 robot findings (Gantenbrink, 1993); V = Vyse, "Operations at the Pyramids of Gizeh" (1837), via Wikipedia.
 *
 * Frame: x east, y up, z south. Origin at the centre of the base, base at y = 0.
 */

const frozen = (o) => Object.freeze(o);

export const SURVEY = frozen({
  pyramid: frozen({
    halfBase: 115.17, // [M] W: 230.34 m original side
    height: 146.6, // [M] W: original height (138.5 m today)
    heightToday: 138.5, // [M] W
    courses: 218, // [E] 203 survive today (W); the generated profile reaches heightToday at course 203
    firstCourse: 1.49, // [M] P: tallest course (generated courses are rescaled, so the drawn value is about 2% less)
    topCourse: 0.55, // [M] P: 54-57 cm near the summit
  }),

  entrance: frozen({
    height: 17.0, // [M] P: about 16.97 m above base
    eastOffset: 7.29, // [M] P: measured offset from the north-south axis (W gives 7.9 as the design value)
  }),

  passage: frozen({ width: 1.05, height: 1.2 }), // [M] W, P: 2 cubits wide

  descending: frozen({
    angle: 26.446, // [M] W: 26 deg 26' 46"
    toJunction: 28, // [M] W: distance from entrance to the ascending passage
    bedrockRun: 72, // [M] W: further length through bedrock
    horizontalRun: 8.84, // [M] W: final level section
    horizontalSection: [0.85, 0.93], // [M] W: width, height of the level section
  }),

  junction: frozen({ plugs: [1.57, 1.67, 1.0] }), // [M] W: three granite plugs

  ascending: frozen({ angle: 26.21, length: 39.29 }), // [M] P Sec. 39: 26 deg 12' 50", sloping length 1546.8 in

  gallery: frozen({
    length: 46.68, // [M] W
    floorLength: 46.1, // [M] P: floor length to the Great Step
    angle: 26.3, // [E] sources give 26.1 to 26.3
    height: 8.6, // [M] W
    floorWidth: 2.1, // [M] W, P
    topWidth: 1.0, // [M] W
    corbels: 7, // [M] P: seven overlapping courses
    corbelStart: 2.29, // [M] W: the walls begin to step in at about 2.29 m (vertical height)
    rampWidth: 0.524, // [M] W: ramps flanking the 1.05 m central floor
    rampHeight: 0.6, // [E]
    slotsPerSide: 28, // [M] W: 56 floor slots in all (some sources count 27 per side)
    slotSize: 0.5, // [E]
    greatStepDepth: 1.56, // [M] P
  }),

  // [M] P Sec. 40: the floor drops 23.5 in at 1307 in from the gallery doorway
  horizontalPassage: frozen({
    heightLow: 1.17, // [M] W
    heightHigh: 1.77, // [D] heightLow + stepDrop, so the roof stays level (W gives 1.68 m)
    stepAt: 33.2, // [M] P
    stepDrop: 0.6, // [M] P: 23.5 in
    // Petrie §40 places both ends on the same axis about 287 inches east of centre.
  }),

  queens: frozen({
    eastWest: 5.75, // [M] W: 5.8
    northSouth: 5.23, // [M] W: 5.2
    wallHeight: 4.69, // [M] P Sec. 42: 184.5 in on the north and south walls
    apexHeight: 6.23, // [M] P: 245.1 in to the ridge
    floorLevel: 21.21, // [M] P: 834.9 in beyond the step; the model derives it from the passage and tests against this
    nicheHeight: 4.67, // [M] P Sec. 43: roof at 184 in
    nicheWidth: 1.57, // [M] P: 62 in at the base
    nicheTopWidth: 0.51, // [M] P: narrows to 20 in at 156 in up
    nicheNarrowAt: 3.96, // [M] P
    nicheDepth: 1.04, // [M] P: 41 in
  }),

  antechamber: frozen({
    northEndZ: 2.89, // [M] P Sec. 47: 113.7 in south of centre
    length: 2.95, // [M] P
    height: 3.79, // [M] P
    upperWidth: 1.64, // [M] P
    lowerWidth: 1.05, // [M] P
    portcullisThickness: 0.4, // [M] P sec. 50: the granite leaf gauges 15.2 to 16.2 in (W says one cubit, 0.524 m)
    grooves: 3, // [E] three portcullis grooves are commonly described
  }),

  kings: frozen({
    length: 10.47, // [M] P: 20 cubits
    width: 5.24, // [M] P: 10 cubits
    height: 5.84, // [D] P sec. 55: floor 1691.4 to 1693.7 in, ceiling 1921.6 to 1923.7 in, about 230 in
    floorLevel: 43.0, // [M] P: 1692.8 in
    // [M] P Sec. 55 (inches from the pyramid centre): north wall 330.6 S, east wall 305.1 E
    northWallZ: 8.4,
    eastWallX: 7.75,
    shaftsFromEastWall: 2.5, // [M] W
    shaftHeight: 0.91, // [M] W: above the floor
    wallCourses: 5, // [M] P
    roofBeams: 9, // [M] P sec. 53: nine granite beams
    // Petrie's mean outside and inside measurements, rounded to millimetres.
    coffer: frozen({
      outer: frozen([2.276, 0.978, 1.049]),
      innerLength: 1.983,
      innerWidth: 0.681,
      base: 0.175,
      ledge: 0.043,
    }),
    cofferWestOffset: 1.38, // [M] P sec. 58: mean of 53.3 and 56.5 in from the west wall
    cofferNorthOffset: 1.23, // [M] P sec. 58: mean of 47.7 and 48.9 in from the north wall (the south end is then 1.73 m from the south wall)
  }),

  relieving: frozen({
    // [M] Vyse and Perring 1837: heights are irregular (rough granite tops); these are mid-range values. Campbell's is [E].
    heights: [0.94, 0.9, 1.0, 0.9, 1.0],
    eastWest: 11.7, // [M] V: about 38 ft 4 in, slightly wider than the King's Chamber
    slab: 1.5, // [E] granite beam thickness between chambers
    gableRise: 2.3, // [E] Campbell's Chamber gabled roof
  }),

  subterranean: frozen({
    eastWest: 14.1, // [M] W
    northSouth: 8.4, // [M] W
    height: 4.0, // [M] W
    eastOverhang: 0.6, // [E] chamber extends this far east of the passage axis
    pitSide: 2.0, // [M] W: the pit at the south-east
    pitDepth: 3.4, // [E]
    blindPassage: 16.4, // [M] W: 11 m then 5.4 m
    blindOffsetX: -4, // [E] where it leaves the south wall, relative to the passage axis
    blindSection: 0.75, // [M] W
  }),

  shafts: frozen({
    queens: frozen({
      section: 0.2, // [M] G
      horizontalSouth: 1.96, // [M] G
      horizontalNorth: 1.93, // [M] G (P: 80 in and 76 in)
      startHeight: 0.65, // [E]
      southAngle: 39.6, // [M] G: mean
      southLength: 59.4, // [M] G: first stone; Hawass 2003 gives 63.4 m, Wikipedia up to 65 m
      northAngle: 39.1, // [M] G: mean; ranges from 33.3 to 40.1 deg
      northBendAt: 18, // [M] G: bends west after about 18 m
      northBendShift: 1.2, // [E]
      northLength: 63, // [M] R: the 2003 robot reached about 63 m
    }),
    kings: frozen({
      section: [0.2, 0.14], // [M] W
      horizontalNorth: 2.63, // [M] U: first horizontal block
      horizontalSouth: 1.72, // [M] U: the first horizontal segment is 1.72 m long
      southAngle: 45, // [M] G
      northLowerAngle: 39.1, // [M] G: lower section
      northLowerLength: 16, // [E]
      northShift: 1.2, // [E] westward shift around the Grand Gallery
      northUpperAngle: 32.6, // [M] G: upper section to the exit
    }),
  }),

  well: frozen({
    section: 1.0, // [E]
    verticalDrop: 8, // [M] W
    grottoHeight: 5.7, // [M] W: bedrock level reached by the grotto
    meetsDescendingAt: 60, // [E] distance along the descending passage
  }),

  robbersTunnel: frozen({
    height: 7, // [M] W: entrance above base
    eastOffset: 2.5, // [E]
    straightRun: 27, // [M] W
    section: 1.2, // [E]
  }),

  // Very small features. Their existence is reported; most exact sizes and positions are not, so those are [E].
  details: frozen({
    door: frozen({
      slab: 0.205, // [M] G: the slab is only about 5 mm wider than the 20 cm shaft
      thickness: 0.07, // [E] R: reported from 6 cm to 8.3 cm (Djedi, Pyramid Rover, Gantenbrink); the middle is used
      floorGap: 0.006, // [E] G: a 5 to 7 mm gap under the slab, estimated against the robot's laser beam
      gapBehind: 0.21, // [M] R: Hawass, the second stone lies 21 cm behind the first
      drillRadius: 0.0095, // [E] R: the 2002 hole is taken as the 19 mm camera width; the position on the door is not published
      drillOffset: [0, -0.06], // [E] lower middle of the door, below and between the two rods; recalled from photos, no published measurement
      // [G] two copper rods pushed through drilled holes and bent down about 90 degrees; the left one is broken
      // about halfway and its stub lies at the end of the block in front. Sizes and heights are not published.
      fitting: frozen({ rodRadius: 0.004, spacing: 0.09, height: 0.045, reach: 0.03, drop: 0.075, sealRadius: 0.014 }), // [E] read off Gantenbrink's close-up photo (scale: the 20 cm shaft); how far the rods stand out is not visible
      loopRadius: 0.006, // [R] Djedi saw the rods' back ends curled into small loops
      crackAmplitude: 0.012, // [E] R: the second stone is cracked
    }),
    // [R] Djedi: a red line runs along the shaft, parallel to the right-hand wall, from just behind the first stone to
    // the base of the second, with a black mark where it meets that stone. Three red figures lie between the line and
    // the wall, at about 45 degrees to it. Only the layout is reported; every size here is estimated.
    marks: frozen({
      lineStart: 0.01,
      lineS: 0.03,
      figures: 3,
      figureLength: 0.03,
      figureSpacing: 0.045,
      figureS: 0.06,
      angle: 45,
      blackMark: 0.012,
    }), // [E]
    // [V] Khufu's name appears more than a dozen times, mostly in the upper chambers; positions are not published.
    graffiti: frozen({
      chambers: [1, 2, 3, 4], // [R] Wellington's, Nelson's, Lady Arbuthnot's and Campbell's Chambers (index from the lowest); none is reported in Davison's
      perChamber: 5, // [E] Roth counts 19 inscribed blocks in all, in three crew names; north and south walls carry different names
      size: [0.13, 0.32], // [E] cartouche width and height
      clearance: 0.22, // [E]
      clearanceJitter: 0.12, // [E]
      edgeMargin: 0.8, // [E]
      inset: 0.01,
      seed: 1837,
    }),
    // [V] The gang inscription "Friends of Khufu" is painted on the south slope of the top chamber's gabled roof, towards its
    // west end: a line of signs ending in a sideways cartouche. Its size and exact spot are not published.
    inscription: frozen({ chamber: 4, width: 1.0, westMargin: 0.9, slopeOffset: 0.3, inset: 0.01 }), // [E]
  }),

  // Detected by muon imaging; positions are approximate by nature.
  scanPyramids: frozen({
    bigVoid: frozen({ length: 30, width: 2.5, height: 2.5, above: 8 }), // [S][E] at least 30 m, above the Grand Gallery
    // [S] behind the chevrons: 17 to 23 m above ground and 0.7 to 2 m behind the north face (2017 refinement; 2025
    // resistivity study gives roughly 2.5 m square, muon imaging about 2 m); 9 m long (2023)
    northFaceCorridor: frozen({ length: 9, section: 2.0, height: 20.5, behindFace: 1.4 }),
  }),
});

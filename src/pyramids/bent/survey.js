/**
 * Measured and estimated figures for the Bent Pyramid of Sneferu at Dahshur, in metres and degrees. Frame: x east,
 * y up, z south, origin at the centre of the base on the ground. Each figure is tagged:
 *   [M] measured or reported by a published source   [D] derived from other figures   [E] estimate
 * Sources: MR = Maragioglio and Rinaldi 1964 and DV = Dormion and Verd'hurt 2016, both as cited page by page in
 * the French Wikipedia "Pyramide rhomboidale"; E = English Wikipedia "Bent Pyramid" (citing Lehner, Verner and
 * Edwards); D = German Wikipedia "Knickpyramide". Where sources disagree the French set is used, because its
 * figures agree with each other (the two slopes meet at the bend and at the apex); the other values are noted.
 * Few interior positions are published online, so those are estimates; see docs/accuracy.md.
 */
const frozen = Object.freeze;

export const SURVEY = frozen({
  pyramid: frozen({
    base: 188.6, // [M] MR p.58 (E and D give 189.4)
    height: 105.07, // [M] MR p.58 (E gives 104.71)
    bendHeight: 49.07, // [M] DV pp.62-63 (E gives 47.04)
    lowerSlope: 54.5667, // [M] MR p.58: 54 degrees 34 minutes (DV 54 31 11, E 54 27 44)
    upperSlope: 43.35, // [M] MR p.58: 43 degrees 21 minutes; the drawing derives it from the bend instead
    courseHeight: 0.7, // [E] block height of the casing is not published; a drawing choice
  }),
  northSystem: frozen({
    entranceHeight: 11.8, // [M] MR p.58, E, D (Monnier and Puchkov give 11.33); centred on the north face
    passage: frozen({ width: 1.1, height: 1.05 }), // [M] E, D (Lehner)
    firstLeg: frozen({ length: 12.6, slope: 28.3667 }), // [M] MR p.59: 28 degrees 22 minutes for the first 12.60 m
    secondSlope: 26.3333, // [M] MR p.59: then 26 degrees 20 minutes
    floorDepth: 22.4, // [M] MR plate 11: the level part lies this far below the ground; its length is [D] from this
    vestibule: frozen({ length: 5.4, height: 12.6, width: 1.1 }), // [M] E, D (Lehner 1997); sits against the chamber [E]
  }),
  lowerChamber: frozen({
    ew: 4.96, // [M] D, E; the chamber is taken as centred under the apex [E]
    ns: 6.3, // [M] D (E gives 4.30); long axis north-south [E]
    peak: 17.3, // [M] MR, fr (E, D give 17.20): height of the corbel vault
    raise: 6.75, // [M] MR plate 11: floor lies this far above the passage floor
    courses: 15, // [E] the number of corbel courses is not published
    top: 0.12, // [E] width of the top of the vault as a fraction of the floor
  }),
  westSystem: frozen({
    entranceHeight: 33.22, // [M] MR p.66 (E, D give 33.32; Monnier and Puchkov 32.76); centred on the west face [E]
    passage: frozen({ width: 1.1, height: 1.05 }), // [E] the section is not published; "very similar" to the north one
    firstLeg: frozen({ length: 21.81, slope: 30.15 }), // [M] MR p.66: 30 degrees 09 minutes for the first 21.81 m
    length: 67.66, // [M] MR p.66, E, D: the whole descending passage
    secondSlope: 24.2833, // [M] MR p.66: then 24 degrees 17 minutes
    gallery: 20, // [M] D, fr: about 20 m of level passage with two portcullis chambers
    pit: frozen({ depth: 1.28, length: 1.5 }), // [M] MR pp.68-70 depth; [E] length
    portcullis: frozen({ thickness: 0.6, slab: 1.6, at: [0.25, 0.75] }), // [E] sizes and places along the gallery
  }),
  connecting: frozen({
    // [E] route: the sources give no angle. The drawing runs straight from the gallery floor at its south wall, between the
    // slabs, to the exit: about 83 degrees steep and 6.5 m long. Its position follows the estimated slab positions.
    width: 0.74, // [M] D
    height: 0.92, // [M] D
    exitHeight: 12.6, // [M] D, MR: it ends this far up the lower chamber's vault
  }),
  upperChamber: frozen({
    ew: 5.26, // [M] E, D (7.97 by 5.26); which way each runs is not published, taken north-south for 7.97 [E]
    ns: 7.97, // [M] E, D
    peak: 16.5, // [M] E, D (a 2020 survey is said to give about 14 m)
    courses: 15, // [E]
    top: 0.12, // [E]
  }),
  satellite: frozen({
    base: 52.8, // [M] MR pp.74-78 (D gives 53)
    height: 26, // [M] MR pp.74-78 (D gives 32)
    gap: 55, // [E] "about 55 m south of the pyramid": taken as the gap between the two south and north faces
  }),
});

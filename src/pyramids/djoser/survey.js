/**
 * Measured and estimated figures for the Step Pyramid of Djoser at Saqqara, in metres. Frame: x east, y up,
 * z south, origin at the centre of the base on the ground. Each figure is tagged:
 *   [M] measured or reported by a published source   [D] derived from other figures   [E] estimate
 * Sources: W = Wikipedia "Pyramid of Djoser" (citing Lehner, Verner and Lauer); D = German Wikipedia
 * "Djoser-Pyramide" (citing Lauer); O = odysseyadventures.ca, "Saqqara: the Step Pyramid";
 * A = ancientegyptonline.co.uk, "Djoser's Step Pyramid".
 * Few interior dimensions are published online, so most of the underground figures are estimates; see
 * docs/accuracy.md.
 */
const frozen = Object.freeze;

export const SURVEY = frozen({
  pyramid: frozen({
    baseEW: 121, // [M] W: the final phase measures 109 by 121 m, the long side running east-west
    baseNS: 109, // [M] W
    height: 62.5, // [M] W: 62.5 m (some sources say 60 m)
    steps: 6, // [M] W
    tierWeights: frozen([1.12, 1.08, 1.04, 1, 0.96, 0.9]), // [E] relative step heights; no per-step figures found
    setback: 7, // [E] how far each step is set back on every side; no per-step figures found
    courseHeight: 0.52, // [M] W, D: the blocks of the final phase are 0.50 to 0.52 m high
  }),
  // Earlier phases that the final pyramid swallowed (Lauer, via W and D). Sizes are quoted; where they stood is not.
  phases: frozen({
    m1: frozen({ size: 63, height: 8.4 }), // [M] W: first mastaba, 63 m square, 8.4 m high (D says 8 m); placed [E] over the shaft
    m2Size: 71.5, // [M] W: second mastaba, 71.5 m square; only its width is used, to place M3
    m3: frozen({ ew: 79.5, ns: 71.5, height: 8 }), // [M] W, D: third stage; [E] that it grew eastward from M2
  }),
  centralShaft: frozen({
    section: 7, // [M] W, A: about 7 m square
    depth: 28, // [M] W, A: about 28 m deep
  }),
  burialChamber: frozen({
    length: 3, // [E] O: about 3 m (east-west), a granite vault of four courses at the foot of the shaft
    width: 1.7, // [E] O
    height: 1.7, // [E] O: other sources give a taller vault; the often seen 1.6 m belongs to the Southern Tomb
    courses: 4, // [M] W, D: the vault is four courses of pink granite
    ceilingHole: 1, // [M] D: a hole of about 1 m across in the ceiling, closed by the plug
    plugMass: 3.5, // [M] W, D: one block of about 3.5 tonnes
    graniteDensity: 2.7, // [E] tonnes per cubic metre, typical for granite; gives the plug's length
  }),
  entrance: frozen({
    trenchOffset: 10, // [E] the staircase starts this far north of the north face
    stairLength: 20, // [E] O: an open stair, then a tunnel about 10 m below ground
    drop: 10, // [E] O: the tunnel lies about 10 m down
    tunnelWidth: 1.2, // [E] O: about 1.2 m wide
    tunnelHeight: 2, // [E]
  }),
  easternShafts: frozen({
    count: 11, // [M] W, O: eleven shafts of the royal family tombs
    // Sources disagree: W gives 32 m (33 m in one passage), D about 30 m.
    depth: 32, // [M] W, O
    x: 36, // [E] east of the central shaft, in the eastern extension; position not published
    zSpan: 60, // [E] spread along a north-south line
    section: 1, // [E]
    galleryLength: 30, // [E] O: each ends in a gallery running west "a similar distance" beneath the mastaba
    galleryHeight: 1.8, // [E]
  }),
});

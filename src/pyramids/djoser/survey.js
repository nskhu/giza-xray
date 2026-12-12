/**
 * Measured and estimated figures for the Step Pyramid of Djoser at Saqqara, in metres. Frame: x east, y up,
 * z south, origin at the centre of the base on the ground. Each figure is tagged:
 *   [M] measured or reported by a published source   [D] derived from other figures   [E] estimate
 * Sources: W = Wikipedia "Pyramid of Djoser" (citing Lehner, Verner and Lauer); O = odysseyadventures.ca,
 * "Saqqara: the Step Pyramid"; A = ancientegyptonline.co.uk, "Djoser's Step Pyramid".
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
  }),
  centralShaft: frozen({
    section: 7, // [M] W, A: about 7 m square
    depth: 28, // [M] W, A: about 28 m deep, at the centre of the pyramid ([E] for the exact position)
  }),
  burialChamber: frozen({
    length: 3, // [E] O: about 3 m (east-west), a granite vault of four courses at the foot of the shaft
    width: 1.7, // [E] O
    height: 1.7, // [E] O: other sources give a taller vault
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
    depth: 32, // [M] W, O (one section of W says 33 m)
    x: 36, // [E] east of the central shaft, in the eastern extension; position not published
    zSpan: 60, // [E] spread along a north-south line
    section: 1, // [E]
    galleryLength: 30, // [E] O: each ends in a gallery running west "a similar distance" beneath the mastaba
    galleryHeight: 1.8, // [E]
  }),
});

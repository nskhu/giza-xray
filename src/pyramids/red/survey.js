export const SOURCES = Object.freeze({
  ministry: 'https://egymonuments.gov.eg/monuments/the-red-pyramid/',
  envelope: 'https://www.altaplana.be/_media/blog/2015-11-01/about_scanpyramids-en.pdf#page=9',
  sections: 'https://web.ujaen.es/investiga/egiptologia/journalarchitecture/downloads/JAEA4/JAEA4_Monnier.pdf#page=19',
  vault: 'https://web.ujaen.es/investiga/egiptologia/journalarchitecture/downloads/JAEA4/JAEA4_Monnier.pdf#page=16',
});

const frozen = Object.freeze;

/**
 * Metres and decimal degrees. The main dimensions use the Perring / Maragioglio and Rinaldi survey
 * tradition (The Pyramids of Sneferu, pp. 31-33, and plate 19 in the detailed survey). Monnier's 2018
 * photogrammetry supersedes the older upper vault measurements (JAEA 4, pp. 14-17).
 */
export const SURVEY = frozen({
  pyramid: frozen({
    base: 219.42,
    height: 104.49,
    // Approximate regularized courses based on the reported range, with surviving blocks drawn separately.
    courseAtBase: 0.9,
    courseAtTop: 0.6,
  }),
  descent: frozen({ east: 3.81, entranceHeight: 28.65, length: 62.63, slope: 27 + 56 / 60, width: 1.04, height: 1.16 }),
  approach: frozen({ length: 7.43, width: 1.05, height: 1.35 }),
  first: frozen({ ew: 3.65, ns: 8.37, height: 12.31, spring: 3.57, courses: 11, topWidth: 0.356 }),
  lowerLink: frozen({ length: 3.19, width: 1.04, height: 1.3 }),
  second: frozen({ ew: 3.65, ns: 8.34, height: 12.31, spring: 3.57, courses: 11, topWidth: 0.356 }),
  highLink: frozen({ length: 7.37, width: 1.05, height: 1.05, rise: 8.59 }),
  burial: frozen({ ew: 8.35, ns: 4.18, height: 13.68, spring: 3.69, courses: 13, topWidth: 0.35 }),
  pit: frozen({ length: 1.12, width: 0.8, depth: 1.3 }),
  excavation: frozen({ depth: 3.9, passageDepth: 0.83 }),
});

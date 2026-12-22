/**
 * What the viewer needs from a pyramid. A module describes one pyramid; the viewer owns the renderer, camera,
 * labels and controls and only asks a module to build and dispose its model.
 *
 * @typedef {{ id: string, name: string, color: string, defaultOn?: boolean }} LayerDef
 *
 * @typedef {{
 *   layers: import('../geometry/Layer.js').Layer[],
 *   materials: import('three/examples/jsm/lines/LineMaterial.js').LineMaterial[],
 *   pois: { id: string, name: string, pos: import('three').Vector3, dist: number, major?: boolean, layer: string, note: string, confidence: string, source: string, citation?: string, labelRange?: number, labelLift?: number, direction?: import('three').Vector3 }[],
 *   dispose: () => void,
 * }} PyramidModel
 *
 * @typedef {{
 *   id: string,
 *   name: string,
 *   subtitle: string,
 *   layers: readonly LayerDef[],
 *   phaseIds?: readonly string[],
 *   home: { target: readonly number[], distance: number, direction: readonly number[] },
 *   build: () => PyramidModel,
 *   detailScale?: number,
 *   createExplorer?: typeof import('./sphinx/explore.js').createExplorer | typeof import('./red/explore.js').createExplorer,
 * }} PyramidModule
 */
export {};

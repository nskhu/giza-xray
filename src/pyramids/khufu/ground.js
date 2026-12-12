import { plateauGrid } from '../../geometry/ground.js';

/** Plateau grid and the block of bedrock beneath the pyramid. */
export function buildGround({ bedrock }) {
  plateauGrid(bedrock, { radius: 190, cell: 19, depth: 50 });
}

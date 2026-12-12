import { AdditiveBlending, BufferGeometry, DoubleSide, Float32BufferAttribute, Mesh, MeshBasicMaterial } from 'three';

/** Brightness (r, g, b) of the faint faces at the foot of a pyramid and at its top. */
const FACE_LOW = [0.01, 0.022, 0.04];
const FACE_HIGH = [0.002, 0.004, 0.008];

/**
 * Brightness of the faint faces at a given fraction of the way up (0 at the foot, 1 at the top).
 * @param {number} t
 */
export const faceColor = (t) => FACE_LOW.map((low, i) => low + (FACE_HIGH[i] - low) * t);

/**
 * Add faint translucent faces to a layer, so the outer form reads as a solid under the glowing lines.
 * @param {import('./Layer.js').Layer} layer
 * @param {{ p: import('three').Vector3, c: number[] }[][]} triangles three corners each, with their brightness
 */
export function translucentFaces(layer, triangles) {
  const positions = [];
  const colors = [];
  for (const triangle of triangles) {
    for (const { p, c } of triangle) {
      positions.push(p.x, p.y, p.z);
      colors.push(...c);
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3));
  geometry.setAttribute('color', new Float32BufferAttribute(colors, 3));
  const faces = new Mesh(
    geometry,
    new MeshBasicMaterial({
      vertexColors: true,
      transparent: true,
      depthTest: false,
      depthWrite: false,
      side: DoubleSide,
      blending: AdditiveBlending,
    }),
  );
  faces.renderOrder = -1;
  layer.group.add(faces);
}

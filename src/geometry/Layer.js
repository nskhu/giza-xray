import { AdditiveBlending, Color, Group } from 'three';
import { LineSegments2 } from 'three/examples/jsm/lines/LineSegments2.js';
import { LineSegmentsGeometry } from 'three/examples/jsm/lines/LineSegmentsGeometry.js';
import { LineMaterial } from 'three/examples/jsm/lines/LineMaterial.js';
import { LINE_WIDTH } from '../config.js';

/**
 * A named group of glowing line work. Segments are collected in two buckets:
 * `main` (always visible, defines the form) and `fine` (close-up detail that
 * fades in as the camera approaches). Buckets become one draw call each.
 */
export class Layer {
  /** @param {{ id: string, name: string, color: string }} def */
  constructor({ id, name, color }) {
    this.id = id;
    this.name = name;
    this.color = new Color(color);
    this.group = new Group();
    this.group.name = id;
    this.buckets = { main: { pos: [], col: [] }, fine: { pos: [], col: [] } };
    /** @type {{ material: LineMaterial, lines: LineSegments2, fine: boolean, baseWidth: number }[]} */
    this.parts = [];
  }

  /**
   * @param {import('three').Vector3} a
   * @param {import('three').Vector3} b
   * @param {{ fine?: boolean, k?: number }} [o] `k` scales brightness
   */
  seg(a, b, { fine = false, k = 1 } = {}) {
    const bucket = this.buckets[fine ? 'fine' : 'main'];
    const { r, g, b: blue } = this.color;
    bucket.pos.push(a.x, a.y, a.z, b.x, b.y, b.z);
    bucket.col.push(r * k, g * k, blue * k, r * k, g * k, blue * k);
  }

  /**
   * Connect consecutive points, optionally closing the loop.
   * @param {import('three').Vector3[]} points
   * @param {boolean} closed
   * @param {{ fine?: boolean, k?: number }} [opts] as for `seg`
   */
  poly(points, closed, opts) {
    const last = closed ? points.length : points.length - 1;
    for (let i = 0; i < last; i++) this.seg(points[i], points[(i + 1) % points.length], opts);
  }

  /** Number of line segments collected so far. */
  get segmentCount() {
    return (this.buckets.main.pos.length + this.buckets.fine.pos.length) / 6;
  }

  /**
   * Create the GPU objects.
   * @returns {LineMaterial[]} the materials created, for resolution and LOD updates
   */
  build() {
    const materials = [];
    for (const [kind, { pos, col }] of Object.entries(this.buckets)) {
      if (!pos.length) continue;
      const geometry = new LineSegmentsGeometry().setPositions(pos).setColors(col);
      const material = new LineMaterial({
        linewidth: LINE_WIDTH[kind],
        vertexColors: true,
        transparent: true,
        depthTest: false,
        depthWrite: false,
        blending: AdditiveBlending,
      });
      const lines = new LineSegments2(geometry, material);
      lines.frustumCulled = false;
      this.parts.push({ material, lines, fine: kind === 'fine', baseWidth: LINE_WIDTH[kind] });
      this.group.add(lines);
      materials.push(material);
    }
    return materials;
  }

  /**
   * Apply the level of detail and line weight. Buckets that have fully faded out are not drawn at all.
   * @param {{ main: number, fine: number }} lod opacity per bucket
   * @param {number} weight multiplier on the base line width
   */
  applyLod(lod, weight) {
    for (const { material, lines, fine, baseWidth } of this.parts) {
      const opacity = fine ? lod.fine : lod.main;
      material.linewidth = baseWidth * weight;
      material.opacity = opacity;
      lines.visible = opacity > 0.01;
    }
  }

  dispose() {
    this.group.traverse((o) => {
      o.geometry?.dispose();
      o.material?.dispose();
    });
  }
}

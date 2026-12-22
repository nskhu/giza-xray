import { V } from './frames.js';

// Local u crosses the short axis, v follows the long axis. Origin is the bottom centre.
export function sarcophagus(layer, origin, spec) {
  const { length, width, height, wall, base, lidHeight = 0, lidOffset = 0, alongX = false } = spec;
  const at = (u, y, v) => origin.clone().add(alongX ? V(v, y, u) : V(u, y, v));
  const rect = (w, l, y, u = 0, v = 0) =>
    [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ].map(([i, j]) => at(u + (i * w) / 2, y, v + (j * l) / 2));
  function walls(lower, upper, k, openWest = false) {
    layer.poly(lower, true, { k });
    layer.poly(upper, !openWest, { k });
    lower.forEach((p, i) => layer.seg(p, upper[i], { k }));
  }
  const insideWidth = spec.innerWidth ?? width - 2 * wall;
  const insideLength = spec.innerLength ?? length - 2 * wall;
  const ledge = spec.ledge ?? 0;
  const rim = height - ledge;
  const top = rect(width, length, height);
  const inner = rect(insideWidth, insideLength, height);
  walls(rect(width, length, 0), top, 1.6, ledge > 0);
  walls(rect(insideWidth, insideLength, base), inner, 1.1, ledge > 0);
  if (ledge) {
    // Khufu's lowered western edge admits a sliding lid. The three pin positions are approximate.
    for (const [i, sign] of [
      [0, -1],
      [3, 1],
    ]) {
      const end = (sign * insideLength) / 2;
      const edge = at(-width / 2, height, end);
      layer.poly([top[i], edge, inner[i]], false);
      layer.poly([edge, at(-width / 2, rim, end), at(-insideWidth / 2, rim, end), inner[i]], false);
    }
    for (const w of [width, insideWidth]) {
      layer.seg(at(-w / 2, rim, -insideLength / 2), at(-w / 2, rim, insideLength / 2));
    }
    for (const v of [-0.35, 0, 0.35]) {
      const pin = Array.from({ length: 16 }, (_, i) => {
        const t = (i * Math.PI) / 8;
        return at(-(width + insideWidth) / 4 + 0.0107 * Math.cos(t), rim, v * length + 0.0107 * Math.sin(t));
      });
      layer.poly(pin, true, { fine: true });
      layer.poly(
        pin.map((p) => p.clone().add(V(0, -0.03, 0))),
        true,
        { fine: true },
      );
    }
  }
  if (lidHeight > 0) {
    const span = spec.lidLength ?? length;
    const shift = spec.lidShift ?? 0;
    walls(rect(width, span, height, lidOffset, shift), rect(width, span, height + lidHeight, lidOffset, shift), 1.3);
  }
}

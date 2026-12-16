import * as T from "three";
const textures = new Map();
// Tileable linear machining, lathe marks, spiral braid and hardwood grain.
// Texture memory is shared by finish rather than allocated on each slider update.
export function finish(kind, color) {
  const wood = kind === "wood",
    cord = kind === "cord",
    paper = kind === "paper";
  if (!textures.has(kind)) {
    const n = 256,
      data = new Uint8Array(n * n * 4);
    let seed = 23;
    const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let j = 0; j < n; j++) {
      const stripe = rand();
      for (let i = 0; i < n; i++) {
        const u = i / n,
          v = j / n,
          r = Math.hypot(u - 0.5, v - 0.5);
        const knot =
          Math.sin(6.283185 * u) * 0.11 + Math.sin(12.56637 * u + 0.9) * 0.05;
        const wave = Math.sin(
          6.283185 * (v * 21 + knot + Math.sin(v * 31.416) * 0.31),
        );
        const l = wood
          ? 194 + 23 * wave + 24 * stripe + rand() * 12
          : cord
            ? 205 + Math.cos(6.283185 * (v * 23 + u * 3)) * 36 + rand() * 12
            : paper
              ? 211 + rand() * 44
              : kind === "turned"
                ? 221 + 11 * Math.sin(634 * r) + 18 * rand()
                : 192 + 44 * stripe + 19 * rand();
        const k = (j * n + i) * 4;
        data[k] = data[k + 1] = data[k + 2] = l;
        data[k + 3] = 255;
      }
    }
    const map = new T.DataTexture(data, n, n);
    map.wrapS = map.wrapT = T.RepeatWrapping;
    map.generateMipmaps = true;
    map.magFilter = T.LinearFilter;
    map.minFilter = T.LinearMipmapLinearFilter;
    map.anisotropy = 4;
    map.name = "workshop-" + kind;
    map.needsUpdate = true;
    textures.set(kind, map);
  }
  const map = textures.get(kind);
  return new T.MeshStandardMaterial({
    color,
    map,
    roughnessMap: map,
    bumpMap: map,
    bumpScale: wood ? 0.016 : cord ? 0.027 : 0.005,
    metalness: wood || cord || paper ? 0.03 : 0.68,
    roughness: wood || paper || cord ? 0.74 : 0.36,
  });
}
// Standard 20° involute flanks. Simplified root transitions; no cutter simulation.
export function toothOutline(n, r) {
  const alpha = Math.PI / 9,
    base = r * Math.cos(alpha),
    m = (2 * r) / n,
    tip = r + m,
    root = r - 1.25 * m;
  const inv = (t) => Math.tan(t) - t;
  const half = (R) =>
    Math.PI / (2 * n) +
    inv(alpha) -
    inv(Math.acos(Math.min(1, base / R))) -
    0.026 / n;
  const shape = new T.Shape(),
    start = Math.max(root + 0.12 * m, base);
  let first = true;
  for (let tooth = 0; tooth < n; tooth++) {
    const a = (2 * Math.PI * tooth) / n;
    function plot(d, radius) {
      const x = radius * Math.cos(a + d),
        y = radius * Math.sin(a + d);
      if (first) shape.moveTo(x, y);
      else shape.lineTo(x, y);
      first = false;
    }
    plot(-Math.PI / n, root);
    plot(-half(start) - 0.18 / n, root);
    for (let j = 0; j <= 6; j++) {
      const R = start + ((tip - start) * j) / 6;
      plot(-half(R), R);
    }
    plot(0, tip);
    for (let j = 6; j >= 0; j--) {
      const R = start + ((tip - start) * j) / 6;
      plot(half(R), R);
    }
    plot(half(start) + 0.18 / n, root);
  }
  shape.closePath();
  return shape;
}

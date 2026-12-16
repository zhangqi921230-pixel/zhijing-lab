import React, { useRef, useEffect, useState } from "react";
import { moonLitPath, moonState } from "./explorationModels.mjs";
let atlas;
const grids = new Map();
function load() {
  if (!atlas)
    atlas = new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        try {
          const c = document.createElement("canvas");
          c.width = img.width;
          c.height = img.height;
          const ctx = c.getContext("2d");
          ctx.drawImage(img, 0, 0);
          resolve(ctx.getImageData(0, 0, c.width, c.height));
        } catch (err) {
          reject(err);
        }
      };
      img.onerror = reject;
      img.src = "./textures/lroc_color_2k.jpg";
    }).catch((err) => {
      atlas = null;
      throw err;
    });
  return atlas;
}
// Orthographic view of the near side. Cache inverse map coordinates and normals.
function project(size, map) {
  if (grids.has(size)) return grids.get(size);
  const n = size * size,
    x = new Float32Array(n),
    z = new Float32Array(n),
    pixels = new Uint8ClampedArray(n * 4);
  for (let i = 0; i < n; i++) {
    const u = (2 * (i % size) + 1) / size - 1,
      v = 1 - (2 * Math.floor(i / size) + 1) / size;
    if (u * u + v * v > 1) continue;
    x[i] = u;
    z[i] = Math.sqrt(1 - u * u - v * v);
    const col = Math.floor(
      map.width * (0.5 + Math.atan2(u, z[i]) / (2 * Math.PI)),
    );
    const row = Math.floor(map.height * (0.5 - Math.asin(v) / Math.PI));
    const k = (row * map.width + col) * 4;
    for (let j = 0; j < 3; j++) pixels[i * 4 + j] = map.data[k + j];
    pixels[i * 4 + 3] = 255;
  }
  const g = { x, z, pixels };
  grids.set(size, g);
  return g;
}
const ramp = Array.from(
  { length: 1025 },
  (_, i) => 0.16 + 0.97 * (i / 1024) ** 0.22,
);
function LunarDisc({ angle, size = 96, mark = false, outline = false }) {
  const ref = useRef(null),
    [grid, setGrid] = useState(null);
  useEffect(() => {
    let mounted = true;
    if (typeof Image !== "undefined")
      load()
        .then((m) => {
          if (mounted) setGrid(project(size, m));
        })
        .catch(() => {});
    return () => {
      mounted = false;
    };
  }, [size]);
  useEffect(() => {
    if (!grid) return;
    const ctx = ref.current.getContext("2d");
    if (!ctx) return;
    const { x, z, pixels } = grid;
    const img = ctx.createImageData(size, size),
      d = img.data;
    const a = (angle * Math.PI) / 180,
      s = Math.sin(a),
      c = Math.cos(a);
    for (let i = 0; i < x.length; i++) {
      const k = i * 4;
      if (!pixels[k + 3]) continue;
      const mu = Math.max(0, Math.min(1, x[i] * s - z[i] * c));
      const f = ramp[Math.round(1024 * mu)];
      d[k] = pixels[k] * f;
      d[k + 1] = pixels[k + 1] * f + 3;
      d[k + 2] = pixels[k + 2] * f + 7;
      d[k + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }, [angle, grid, size]);
  const q = moonState(angle);
  return (
    <span
      className="lunar-disc"
      role="img"
      aria-label={q.name + "，亮面 " + (q.fraction * 100).toFixed(1) + "%"}
    >
      {grid ? (
        <canvas ref={ref} width={size} height={size} />
      ) : (
        <svg viewBox="-100 -100 200 200">
          <circle r="100" fill="#263647" />
          <path d={moonLitPath(angle)} fill="#ecdfc8" />
        </svg>
      )}
      {outline && (
        <svg className="lunar-edge" viewBox="-100 -100 200 200">
          <path
            d={moonLitPath(angle)}
            fill="none"
            stroke="#ffd182"
            strokeWidth="1.2"
          />
        </svg>
      )}
      {mark && <i />}
    </span>
  );
}
export default React.memo(LunarDisc);

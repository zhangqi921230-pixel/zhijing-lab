// NASA SVS 4720, ldem_4_uint.tif. The digest guards the raster layout below.
import fs from "node:fs";
import { createHash } from "node:crypto";
import { PNG } from "pngjs";
const input = fs.readFileSync(process.argv[2]);
if (
  createHash("sha256").update(input).digest("hex") !==
  "e6668bec27fc9b8fbb02d198c7ddfb08eedeeb790167b494f95e6b34201da05e"
)
  throw Error("Expected SVS ldem_4_uint.tif");
const w = 1440,
  h = 720,
  img = new PNG({ width: w, height: h });
const step = (1737400 * Math.PI) / h;
function height(x, y) {
  return (
    0.5 *
    (input.readUInt16LE(
      8 + 2 * (Math.min(h - 1, Math.max(y, 0)) * w + ((x + w) % w)),
    ) -
      20000)
  );
}
const encode = (slope) =>
  Math.min(255, Math.max(0, Math.round(128 + 192 * slope)));
for (let y = 0; y < h; y++)
  for (let x = 0; x < w; x++) {
    const k = (y * w + x) * 4;
    const latitude = Math.PI * (0.5 - (y + 0.5) / h);
    img.data[k] = encode(
      (height(x + 1, y) - height(x - 1, y)) /
        (2 * step * Math.max(0.04, Math.cos(latitude))),
    );
    img.data[k + 1] = encode(
      (height(x, y - 1) - height(x, y + 1)) / (2 * step),
    );
    img.data[k + 2] = 128;
    img.data[k + 3] = 255;
  }
fs.writeFileSync(
  new URL("../public/textures/lola-slope.png", import.meta.url),
  PNG.sync.write(img, { colorType: 2 }),
);

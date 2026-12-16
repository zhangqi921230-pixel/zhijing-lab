import { prismState, visiblePrismRays, prismColors } from "./revealModels.mjs";

// Display palette only. Wavelength, not the rendered RGB triplet, enters Snell's law.
const stops = [
  prismColors[0],
  { wavelength: 610, color: "#ff911b" },
  prismColors[1],
  prismColors[2],
  { wavelength: 500, color: "#12f3ed" },
  prismColors[3],
  { wavelength: 445, color: "#6249ff" },
  prismColors[4],
];
export function spectrumTint(wavelength) {
  const j = stops.findIndex((stop) => stop.wavelength <= wavelength);
  if (!j) return stops[0].color;
  if (j < 0) return stops.at(-1).color;
  const a = stops[j - 1],
    b = stops[j],
    t = (wavelength - a.wavelength) / (b.wavelength - a.wavelength);
  return (
    "#" +
    [1, 3, 5]
      .map((i) => {
        const rgb = (s) => parseInt(s.color.slice(i, i + 2), 16);
        return Math.round(rgb(a) * (1 - t) + rgb(b) * t)
          .toString(16)
          .padStart(2, "0");
      })
      .join("")
  );
}
const samples = Array.from({ length: 47 }, (_, i) => ({
  wavelength: 650 - i * 5,
  color: spectrumTint(650 - i * 5),
}));
export const spectrumSize = samples.length;
export function prismDisplay(p) {
  const rays = visiblePrismRays(p),
    white = !p.color;
  const spectrum = white ? prismState(p, samples) : rays;
  const through = spectrum.filter((r) => !r.tir);
  const first = through[0],
    last = through.at(-1);
  const span = first && last ? last.r2 - first.r2 : 0;
  // Bound the exaggerated fan to stay on the air side of the second face.
  // Single wavelength and reflected rays always keep their physical direction.
  const expanded = p.expand !== false && span > 0;
  const gain = expanded ? Math.max(1, Math.min(25, 32 / span)) : 1;
  const width = span * gain;
  const start = first
    ? Math.min(first.r2 - 30 - (width - span) / 2, 59.95 - width)
    : 0;
  const direction = (r) =>
    !expanded ? r.r2 - 30 : start + (r.r2 - first.r2) * gain;
  // Give the wavefront a common radius, including at grazing incidence.
  const length = through.reduce((limit, r) => {
    const a = (direction(r) * Math.PI) / 180;
    return Math.min(
      limit,
      (850 - r.exit[0]) / Math.cos(a),
      Math.sin(a) > 0 ? (419 - r.exit[1]) / Math.sin(a) : Infinity,
    );
  }, 310);
  const project = (r) => {
    if (r.tir) return { ...r, tip: r.end };
    const a = (direction(r) * Math.PI) / 180;
    return {
      ...r,
      tip: [r.exit[0] + length * Math.cos(a), r.exit[1] + length * Math.sin(a)],
    };
  };
  const band = white ? through.map(project) : [];
  const count = through.length;
  const light = white
    ? "#ffffff"
    : rays.length === 1
      ? rays[0].color
      : "#ff8cea";
  return {
    light,
    rays: rays.map(project),
    band,
    span,
    gain,
    expanded,
    count,
    first,
    last,
    blocked: spectrum.length - count,
    white,
  };
}
export function progressPoint(a, b, f) {
  return a.map((x, i) => x + (b[i] - x) * Math.min(1, Math.max(0, f)));
}

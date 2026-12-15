import { leafSurface } from "./leafSurface.mjs";
import * as T from "three";
import { incline, seismic } from "./advancedModels.mjs";
import { SECTION_Z, SEISMIC_SCALE } from "./SeismicSection.js";

// One preallocated instance buffer per process, including still frames.
function markers(root, name, color, count, geo) {
  const group = new T.InstancedMesh(
    geo,
    new T.MeshBasicMaterial({ color, toneMapped: false }),
    count,
  );
  group.userData.processMarker = true;
  group.name = name;
  group.frustumCulled = false;
  group.count = 0;
  group.instanceMatrix.setUsage(T.DynamicDrawUsage);
  root.add(group);
  const m = new T.Matrix4();
  return {
    start() {
      group.count = 0;
    },
    put(x, y, z, k = 1) {
      if (group.count < count)
        group.setMatrixAt(
          group.count++,
          m.makeScale(k, k, k).setPosition(x, y, z),
        );
    },
    finish() {
      group.instanceMatrix.needsUpdate = true;
      group.visible = group.count > 0;
    },
  };
}
export function addRain(root, height, rx, ry) {
  const rain = markers(
    root,
    "falling-rain",
    "#399bda",
    168,
    new T.CylinderGeometry(0.009, 0.014, 0.115, 5),
  );
  const river = markers(
    root,
    "surface-current",
    "#baf5ff",
    48,
    new T.SphereGeometry(0.026, 7, 5),
  );
  const vapour = markers(
    root,
    "evaporation",
    "#e6a333",
    50,
    new T.SphereGeometry(0.018, 7, 5),
  );
  const sites = Array.from({ length: 168 }, (_, i) => {
    const x = 5.86 * (((0.618034 * i) % 1) - 0.5),
      z = 3.86 * (((0.41421356 * i) % 1) - 0.5);
    return { x, z, y: height(x, z) + 0.07, seed: (i * 0.75487766) % 1 };
  });
  return (time, amounts) => {
    rain.start();
    river.start();
    vapour.start();
    for (let i = 0; i < Math.ceil(amounts.rain * 0.84); i++) {
      const { x, y, z, seed } = sites[i];
      rain.put(x, y + (1 - ((seed + time * 1.2) % 1)) * (3.05 - y), z);
    }
    for (let i = 0; i < Math.ceil(amounts.runoff * 0.24); i++) {
      const z = 3.94 * ((time * 0.23 + i * 0.618034) % 1) - 1.97;
      river.put(rx(z) + 0.048 * Math.sin(i * 19), ry(z) + 0.026, z);
    }
    for (let i = 0; i < Math.ceil(amounts.evap * 1.2); i++) {
      const { x, y, z, seed } = sites[i];
      const u = (time * 0.33 + seed) % 1;
      vapour.put(x + 0.1 * Math.sin(u * 5), y + u * 1.3, z, 1.35 - u);
    }
    rain.finish();
    river.finish();
    vapour.finish();
  };
}
export function addLeafExchange(root) {
  const incoming = markers(
    root,
    "photo-carbon",
    "#237ebc",
    36,
    new T.SphereGeometry(0.033, 9, 6),
  );
  const outgoing = markers(
    root,
    "photo-oxygen",
    "#e88525",
    36,
    new T.SphereGeometry(0.033, 9, 6),
  );
  const sites = Array.from({ length: 6 }, (_, j) => {
    const a = j * 2.39996,
      [dx, dy] = leafSurface(0.55, 0, j),
      x = -0.65 + Math.cos(a) * dx * 3,
      y = (0.15 + j * 0.085 + dy) * 3,
      z = -Math.sin(a) * dx * 3;
    return { x, y, z, sin: Math.sin(a), cos: Math.cos(a) };
  });
  return (time, rate) => {
    incoming.start();
    outgoing.start();
    for (let i = 0; i < Math.ceil(rate * 0.48); i++) {
      const { x, y, z, sin, cos } = sites[i % 6];
      const u = (i * 0.618034 + time * 0.48) % 1;
      incoming.put(
        x + 0.57 * (1 - u) * cos,
        y + 0.05 + 0.26 * (1 - u),
        z - 0.57 * (1 - u) * sin,
      );
      outgoing.put(
        x - 0.32 * u * sin,
        y + 0.045 + 0.43 * u,
        z - 0.32 * u * cos,
      );
    }
    incoming.finish();
    outgoing.finish();
  };
}
export function addMotionMarks(ramp) {
  const dots = markers(
    ramp,
    "incline-time-marks",
    "#ba491f",
    81,
    new T.SphereGeometry(0.035, 8, 6),
  );
  return (p, time) => {
    dots.start();
    for (let i = 0; i <= Math.min(80, Math.floor(time * 10 + 1e-7)); i++) {
      const q = incline(p, i / 10);
      if (i > 0 && (q.arrived || q.phase === "static")) break;
      dots.put(-2 + q.s, 0.11, 0.49);
    }
    dots.finish();
  };
}
export function addSeismicTrace(root) {
  // Travel along the direct source-to-station ray only until first arrival.
  const tracks = [
    ["P", "tp", "#ffae3b"],
    ["S", "ts", "#58e3fa"],
  ].map(([name, arrival, color]) => ({
    arrival,
    dots: markers(
      root,
      "arrival-" + name,
      color,
      1,
      new T.SphereGeometry(0.065, 16, 12),
    ),
  }));
  return (p, time) => {
    const travel = seismic(p, time);
    for (const { arrival, dots } of tracks) {
      const u = time / travel[arrival];
      dots.start();
      if (u > 0 && u <= 1.0000001)
        dots.put(
          -1.7 + p.distance * SEISMIC_SCALE * u,
          -p.depth * SEISMIC_SCALE * (1 - u),
          SECTION_Z + 0.04,
        );
      dots.finish();
    }
  };
}

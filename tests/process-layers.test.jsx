import { expect, it } from "vitest";
import * as T from "three";
import { observation } from "../src/StudyStops.jsx";
import { lessons, defaults } from "../src/lessons.mjs";
import { buildScene } from "../src/ThreeScene.jsx";
import { threeIds } from "../src/sceneCatalog.mjs";
import { incline, seismic, duration } from "../src/advancedModels.mjs";
function setup(id) {
  const p = defaults(lessons.find((l) => l.id === id)),
    r = new T.Group();
  buildScene(r, id, p);
  return {
    p,
    r,
    draw(time, patch = {}) {
      const q = { ...p, ...patch, time };
      r.userData.update(q);
      r.userData.drawProcess(q, time);
    },
  };
}
it("uses legal lesson parameters and timeline positions", () => {
  let count = 0;
  for (const id of threeIds) {
    const lesson = lessons.find((l) => l.id === id),
      p = defaults(lesson),
      data = observation(id, p, 0);
    if (!data) continue;
    count++;
    const { min, max } =
      data.key === "time"
        ? { min: 0, max: duration(id, p) }
        : lesson.params.find((param) => param.key === data.key);
    for (const [, v] of data.options) {
      expect(v).toBeGreaterThanOrEqual(min);
      expect(v).toBeLessThanOrEqual(max);
    }
  }
  expect(count).toBe(19);
});
it("removes rain and river traces at zero and reuses buffers", () => {
  const { r, draw } = setup("water"),
    rain = r.getObjectByName("falling-rain"),
    buffer = rain.instanceMatrix;
  draw(0.25, { rain: 0 });
  expect(rain.count).toBe(0);
  draw(0.5, { rain: 200, infil: 80, evap: 20 });
  expect(rain.count).toBe(168);
  expect(r.getObjectByName("surface-current").count).toBe(0);
  expect(rain.instanceMatrix).toBe(buffer);
});
it("links leaf exchange to gross production and zero light", () => {
  const { r, draw } = setup("photosynthesis");
  draw(0, { light: 0 });
  expect(r.getObjectByName("photo-oxygen").count).toBe(0);
  draw(0.8);
  expect(r.getObjectByName("photo-carbon").count).toBeGreaterThan(0);
});
it("tracks equal time intervals, distance proportional to squared time", () => {
  const { r, p, draw } = setup("incline");
  const end = incline(p, 0).impactTime;
  expect(incline(p, end / 2).s).toBeCloseTo(1);
  draw(0.4);
  const marks = r.getObjectByName("incline-time-marks");
  expect(marks.count).toBe(5);
  const m = new T.Matrix4();
  marks.getMatrixAt(4, m);
  expect(m.elements[12] + 2).toBeCloseTo(incline(p, 0.4).s);
  draw(1, { angle: 5 });
  expect(marks.count).toBe(1);
});
it("stops direct arrival markers at the instrument", () => {
  const { r, draw, p } = setup("earthquake");
  const q = seismic(p, 0);
  for (const [name, time] of [
    ["P", q.tp],
    ["S", q.ts],
  ]) {
    draw(time);
    const dots = r.getObjectByName("arrival-" + name),
      m = new T.Matrix4();
    expect(dots.count).toBe(1);
    dots.getMatrixAt(0, m);
    expect(m.elements[12]).toBeCloseTo(
      r.getObjectByName("seismic-station").position.x,
    );
    expect(m.elements[13]).toBeCloseTo(0);
    draw(time + 0.2);
    expect(dots.count).toBe(0);
  }
});

it("splits the light envelope at the calculated real image, never at a virtual image", () => {
  const { r, p } = setup("lens"),
    bundle = r.getObjectByName("optical-ray-envelope");
  const pos = bundle.geometry.attributes.position;
  r.userData.update({ ...p, u: 20, f: 10, screen: 30 });
  expect(pos.getX(5)).toBeCloseTo(20 * 0.055);
  expect(pos.getY(5)).toBeCloseTo(0);
  r.userData.update({ ...p, u: 10, f: 10, screen: 30 });
  expect(pos.getY(5) - pos.getY(8)).toBeCloseTo(0.9);
  r.userData.update({ ...p, u: 8, f: 10, screen: 30 });
  expect(pos.getY(5) - pos.getY(8)).toBeGreaterThan(0.9);
  r.userData.update({ ...p, rays: 0 });
  expect(bundle.visible).toBe(false);
});

it("compares section areas and keeps both ruler backs attached", () => {
  const { r, p } = setup("solids");
  for (const radius of [0.5, 2]) {
    const next = { ...p, radius, slice: 50 };
    r.userData.update(next);
    expect(observation("solids", next, 0).note).toContain("25.0%");
    for (const i of [0, 1]) {
      const rail = r.getObjectByName("ruler-rail-" + i);
      expect(rail.position.x).toBeCloseTo(
        r.getObjectByName("solid-ruler-cursor-" + i).position.x,
      );
      expect(rail.position.y - rail.geometry.parameters.height / 2).toBeCloseTo(
        -0.85,
      );
    }
  }
});
it("hides five paper hinges in volume mode", () => {
  const { r, p } = setup("cube");
  const hinges = r.getObjectsByProperty("name", "paper-hinge");
  expect(hinges).toHaveLength(5);
  r.userData.update({ ...p, fold: 100, detail: 0 });
  r.updateMatrixWorld(true);
  for (const h of hinges) {
    const center = h.getWorldPosition(new T.Vector3());
    expect(center.distanceTo(new T.Vector3(0, 0.3, 0))).toBeCloseTo(Math.SQRT2);
    expect(h.visible).toBe(true);
  }
  r.userData.update({ ...p, fold: 100, detail: 2 });
  expect(hinges.every((h) => !h.visible)).toBe(true);
});

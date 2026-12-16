import { expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { Group, Vector3 } from "three";
import { buildTeachingBench } from "../src/TeachingBench.js";
import { leverState } from "../src/leverModel.mjs";
import { addSectionWave } from "../src/SeismicSection.js";
import {
  boilingTime,
  distillationState,
  electrolysisState,
} from "../src/chemistryTopics.mjs";
import ChemEvidence from "../src/ChemEvidence.jsx";
import Seedling from "../src/Seedling.jsx";
import { observationTargets } from "../src/observationTargets.mjs";

it("力臂取水平投影，杆倾斜时重力箭头依然竖直", () => {
  const root = new Group(),
    p = { l1: 2, l2: 1, f1: 15, f2: 8, time: 0.6 };
  buildTeachingBench(root, "lever", p);
  root.userData.update(p);
  root.updateMatrixWorld();
  const arrow = root.getObjectByName("lever-gravity-0");
  const projection = -p.l1 * 1.25 * Math.cos(leverState(p, p.time).theta);
  expect(arrow.position.x).toBeCloseTo(projection);
  expect(root.getObjectByName("moment-arm-0").scale.x).toBeCloseTo(-projection);
  expect(
    new Vector3(0, -1, 0).transformDirection(arrow.matrixWorld).y,
  ).toBeCloseTo(-1);
});
it("地震剖面亮带跟随同一震源和计算半径", () => {
  const root = new Group(),
    update = addSectionWave(root, "#ff9900");
  update(0.75, 15);
  const band = root.getObjectByName("seismic-wave-band");
  expect(band.material.uniforms.radius.value).toBe(0.75);
  expect(band.material.uniforms.centerY.value).toBeCloseTo(-0.6);
  update(0, 15);
  expect(band.visible).toBe(false);
});
it("电解水两条读数共用同一固定刻度，通电时间加倍长度加倍", () => {
  const lengths = (t) =>
    [
      ...renderToStaticMarkup(
        <ChemEvidence
          id="electrolysis"
          p={{ current: 1 }}
          gas={electrolysisState(1, t)}
          duration={600}
        />,
      ).matchAll(/width:([.0-9]+)%/g),
    ].map((m) => Number(m[1]));
  const [h, o] = lengths(60);
  expect(h).toBeGreaterThan(0);
  expect(h).toBeCloseTo(o * 2);
  expect(lengths(120)[0]).toBeCloseTo(h * 2);
});
it("沸腾定位跟随功率，冷凝前后水量守恒", () => {
  for (let power = 200; power <= 800; power += 50) {
    const t = Math.ceil(boilingTime(power) * 10) / 10;
    expect(distillationState(power, t - 0.1).boiling).toBe(false);
    expect(distillationState(power, t).boiling).toBe(true);
    for (const cooled of [true, false]) {
      const s = distillationState(power, t + 25, cooled);
      expect(s.remaining + s.lost + s.collected).toBeCloseTo(200);
    }
  }
});
it("萌发图根先于叶出现，休眠种子无根", () => {
  const svg = (g) =>
    renderToStaticMarkup(
      <svg>
        <Seedling x={0} growth={g} wet />
      </svg>,
    );
  expect(svg(0)).not.toContain("pathLength");
  expect(svg(0.2)).toContain("pathLength");
  expect(svg(0.2)).not.toContain("107 -12");
  expect(svg(1)).toContain("107 -12");
});
it("局部观察坐标均在图内", () => {
  for (const set of Object.values(observationTargets)) {
    expect(set.length).toBeGreaterThan(1);
    for (const [label, x, y] of set) {
      expect(label).toBeTruthy();
      for (const v of [x, y]) {
        expect(v).toBeGreaterThan(0);
        expect(v).toBeLessThan(100);
      }
    }
  }
});
import { processStops } from "../src/ProcessStops.jsx";
import { motionTopics } from "../src/motionLessons.mjs";
import { mirrorRay } from "../src/visualProofModels.mjs";
import { polygonTurn } from "../src/vividLessons.mjs";
import { fenceState } from "../src/geometricLessons.mjs";
it("各章定位时间位于时间轴内，按实验参数定位几何事件", () => {
  let total = 0;
  for (const { id, chapters } of motionTopics)
    chapters.forEach(({ preset: p }, chapter) => {
      const steps = processStops(id, p, chapter);
      if (!steps) return;
      total += steps.length;
      for (const [t, label] of steps) {
        expect(t, id + label).toBeGreaterThanOrEqual(0);
        expect(t, id + label).toBeLessThanOrEqual(6);
        if (label === "正方形")
          expect(fenceState(p, t).area).toBeCloseTo(p.perimeter ** 2 / 16);
        if (label === "转过一个外角")
          expect(Math.abs(polygonTurn(p, t).total)).toBeCloseTo(360 / p.sides);
        if (label === "到达镜面") {
          const y = mirrorRay(p).height;
          const a = Math.hypot(p.distance, y - p.objectHeight),
            b = Math.hypot(p.eyeDistance, y - p.eyeHeight);
          expect(t).toBeCloseTo((6 * a) / (a + b));
        }
      }
    });
  expect(total).toBeGreaterThan(200);
});

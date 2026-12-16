import { describe, it, expect } from "vitest";
import { Group } from "three";
import { buildTeachingBench } from "../src/TeachingBench.js";
import { spatialIds } from "../src/spatialLessons.mjs";
import { comparisons } from "../src/ObservationDesk.jsx";
import { lessons, defaults } from "../src/lessons.mjs";
import { explorations } from "../src/explorations.mjs";
import { motionTopics } from "../src/motionLessons.mjs";

const find = (id) =>
  [...lessons, ...explorations, ...motionTopics].find((l) => l.id === id);
function model(id, overrides = {}) {
  const p = { ...defaults(find(id)), chapter: 0, time: 0, ...overrides };
  const root = new Group();
  buildTeachingBench(root, id, p);
  return {
    p,
    root,
    node: (k) => root.getObjectByName(k),
    step: (time) => root.userData.update({ ...p, time }),
  };
}
describe("课程实验台", () => {
  it("快捷选项在各自的课程范围内", () => {
    expect(Object.keys(comparisons)).toHaveLength(65);
    for (const [id, [key, , ...choices]] of Object.entries(comparisons)) {
      const field = find(id).params.find((f) => f.key === key);
      expect(field, id).toBeDefined();
      for (const v of choices.flatMap((x) => (Array.isArray(x) ? x[0] : x))) {
        expect(v, id).toBeGreaterThanOrEqual(field.min);
        expect(v, id).toBeLessThanOrEqual(field.max);
      }
    }
  });
  it.each(spatialIds)("%s 在起止时刻和参数边界保持有限坐标", (id) => {
    for (const limit of ["min", "value", "max"]) {
      const { root, step } = model(
        id,
        Object.fromEntries(find(id).params.map((f) => [f.key, f[limit]])),
      );
      for (const t of [0, 3, 6]) {
        expect(step(t)).toBe(true);
        root.updateMatrixWorld(true);
        root.traverse((o) => {
          if (
            !o.matrixWorld.elements.every(Number.isFinite) ||
            o.geometry?.attributes.position.array.some(
              (v) => !Number.isFinite(v),
            )
          )
            throw Error(id + limit + o.name);
        });
      }
    }
  });
  it("液压两侧扫过的液体体积相同且活塞保持在缸内", () => {
    for (const ratio of [1, 2, 4, 8]) {
      const { step, node } = model("hydraulic", { ratio, stroke: 10 });
      const height = (i) => node("head-" + i).position.y;
      for (const t of [0, 1, 3, 6]) {
        step(t);
        expect(0.55 - height(0)).toBeCloseTo((height(1) - 0.55) * ratio);
        expect(height(0)).toBeGreaterThan(-0.94);
        expect(height(1)).toBeLessThan(2.05);
      }
    }
  });
  it("外啮合转向相反，角位移乘齿数相等", () => {
    const { node, step, p } = model("gear-drive");
    const b = node("gear-1").rotation.z;
    step(2);
    expect(node("gear-0").rotation.z).toBeLessThan(0);
    expect(node("gear-0").rotation.z * p.driver).toBeCloseTo(
      -(node("gear-1").rotation.z - b) * p.driven,
    );
  });
  it("展开过程保持侧面长度", () => {
    const { node, step } = model("cylinder-net");
    const pos = node("curved-sheet").geometry.attributes.position;
    const length = (t) => {
      step(t);
      let l = 0;
      for (let i = 1; i <= 96; i++)
        l += Math.hypot(
          pos.getX(i) - pos.getX(i - 1),
          pos.getZ(i) - pos.getZ(i - 1),
        );
      return l;
    };
    const flat = length(6);
    for (const t of [0, 1, 3, 5])
      expect(Math.abs(length(t) / flat - 1)).toBeLessThan(0.0003);
  });
});

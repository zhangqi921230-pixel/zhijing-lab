import { describe, it, expect } from "vitest";
import { Group, Vector3 } from "three";
import { buildTeachingBench } from "../src/TeachingBench.js";
import { difference } from "../src/ObservationDesk.jsx";
import { lightSpots } from "../src/expansionLessons.mjs";
import { visiblePrismRays } from "../src/revealModels.mjs";

function bench(id, initial) {
  const root = new Group();
  buildTeachingBench(root, id, initial);
  return {
    get: (key) => root.getObjectByName(key),
    set: (time, params = {}) =>
      root.userData.update({ ...initial, ...params, time }),
  };
}
describe("图解与三维实验台", () => {
  it("三色光全程在暗幕内，独立使用线性通道", () => {
    const { get, set } = bench("additive-light", {
      red: 25,
      green: 75,
      blue: 0,
    });
    for (let t = 0; t <= 6; t += 0.125) {
      set(t);
      const points = get("rgb-screen").material.uniforms.spots.value;
      lightSpots(t).forEach(([x, y], i) => {
        expect(Math.abs(x - 450) + 130).toBeLessThan(418);
        expect(Math.abs(y - 320) + 130).toBeLessThan(243);
        expect(points[i].toArray()).toEqual([x, y, [0.25, 0.75, 0][i]]);
      });
    }
  });
  it("正交偏振片和插入45°片的逐级透射", () => {
    const { get, set } = bench("polarization", {
      angle: 90,
      middle: 45,
      insert: 0,
    });
    expect(get("transmission").material.color.r).toBe(0);
    set(3, { insert: 1 });
    expect(get("transmission").material.color.r).toBeCloseTo(0.125);
    expect(get("polarizer-1").rotation.x).toBeCloseTo(Math.PI / 4);
  });
  it("光线路径确实穿过孔心，倒像高度保持相似比", () => {
    for (const object of [10, 30])
      for (const screen of [5, 20]) {
        const { get, set } = bench("pinhole", { object, height: 8, screen });
        set(6);
        const ray = get("trace-2"),
          origin = get("aperture").position;
        const a = new Vector3(0, -0.5, 0)
          .applyQuaternion(ray.quaternion)
          .multiplyScalar(ray.scale.y)
          .add(ray.position);
        const b = ray.position.clone().multiplyScalar(2).sub(a);
        expect(a.clone().lerp(b, object / (object + screen)).y).toBeCloseTo(
          origin.y,
        );
        expect((origin.y - b.y) / (a.y - origin.y)).toBeCloseTo(
          screen / object,
        );
      }
  });
  it("折射和全反射两种情况下，第二界面出发的光线与图解同向", () => {
    for (const angle of [30, 55]) {
      const p = { angle, color: 2, index: 1.6 };
      const { get, set } = bench("prism", p);
      const q = visiblePrismRays(p)[0];
      set(3);
      expect(get("outgoing-0").visible).toBe(false);
      set(6);
      const ray = get("outgoing-0");
      const d = new Vector3(0, 1, 0).applyQuaternion(ray.quaternion);
      expect(ray.visible).toBe(true);
      expect(Math.sign(d.x)).toBe(Math.sign(q.end[0] - q.exit[0]));
      expect(q.tir).toBe(angle === 30);
    }
  });
  it("摆线由刚体滚动生成，三类描点均落在轨迹末端", () => {
    for (const ratio of [0.5, 1, 1.5]) {
      const { get, set } = bench("cycloid", { radius: 1, ratio });
      for (const t of [0, 1.5, 3, 4.5, 6]) {
        set(t);
        const point = get("pen").getWorldPosition(new Vector3());
        const path = get("cycloid-trail").geometry.getAttribute("position");
        expect(point.x).toBeCloseTo(path.getX(path.count - 1));
        expect(point.y).toBeCloseTo(path.getY(path.count - 1));
      }
    }
  });
  it("过滤起止液量互补，终点停滴，沙盐去向不同", () => {
    const { get, set } = bench("filtration", { salt: 12, sand: 8 });
    expect(get("filtrate-liquid").visible).toBe(false);
    set(3);
    expect(
      get("mixture-liquid").scale.y + get("filtrate-liquid").scale.y,
    ).toBeCloseTo(1);
    set(6);
    expect(get("mixture-liquid").visible).toBe(false);
    expect(get("droplets").count).toBe(0);
    expect(get("salt").instanceMatrix.array[13]).toBeLessThan(0);
    expect(get("sand").instanceMatrix.array[13]).toBeGreaterThan(0.8);
  });
  it("只对同单位标量给出差值，百分比使用百分点", () => {
    expect(difference("30%", "32.5%")).toBe("+2.5 个百分点");
    expect(difference("1.1 cm", "1.0 cm")).toBe("-0.1cm");
    expect(difference("1 m", "2 cm")).toBe("");
    expect(difference("红", "绿")).toBe("");
    expect(difference("1 / 2", "1 / 3")).toBe("");
  });
});

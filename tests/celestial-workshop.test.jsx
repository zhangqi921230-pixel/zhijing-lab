import { expect, it } from "vitest";
import * as T from "three";
import { buildTeachingBench } from "../src/TeachingBench.js";
import { moonState } from "../src/explorationModels.mjs";
import { toothOutline } from "../src/WorkshopFinish.js";
import { buildScene } from "../src/ThreeScene.jsx";
it("地月连线与月球正面同步，平行光与地球可见亮面一致", () => {
  const root = new T.Group();
  buildTeachingBench(root, "moon", { angle: 0 });
  const sat = root.getObjectByName("lunar-orbit");
  for (let angle = 0; angle <= 360; angle += 5) {
    root.userData.update({ angle, mark: true });
    root.updateMatrixWorld();
    const face = new T.Vector3(1, 0, 0).transformDirection(sat.matrixWorld);
    const observer = sat.position.clone().normalize().negate();
    expect(face.dot(observer)).toBeCloseTo(1, 8);
    expect((1 + face.dot(sat.material.uniforms.sunward.value)) / 2).toBeCloseTo(
      moonState(angle).fraction,
      8,
    );
  }
  root.userData.update({ angle: 180, close: true });
  expect(root.getObjectByName("lunar-guides").visible).toBe(false);
});
it("四季地球材质的向阳方向和公转半径相反", () => {
  const root = new T.Group();
  buildScene(root, "seasons", { day: 0, lat: 35 });
  for (const day of [0, 91, 182, 274, 365]) {
    root.userData.update({ day, lat: 35 });
    const position = root
      .getObjectByName("orbit-earth")
      .position.clone()
      .normalize();
    expect(
      root
        .getObjectByName("earth-surface")
        .material.uniforms.sunward.value.dot(position),
    ).toBeCloseTo(-1);
  }
});
it("齿廓保持齿顶齿根尺度且点序单调", () => {
  for (let n = 12; n <= 36; n++) {
    const pts = toothOutline(n, n).getPoints();
    expect(Math.max(...pts.map((p) => p.length()))).toBeCloseTo(n + 2);
    expect(Math.min(...pts.map((p) => p.length()))).toBeCloseTo(n - 2.5);
    expect(pts.slice(1).every((p, i) => pts[i].cross(p) > -1e-7)).toBe(true);
  }
});
it("两端滑块跟随行波位移", () => {
  const root = new T.Group();
  const q = {
    amplitude: 0.8,
    speed: 3,
    frequency: 1,
    phase: 0,
    mode: 1,
    probe: 0,
  };
  buildTeachingBench(root, "waves", q);
  for (const time of [0.25, 0.5, 0.75]) {
    root.userData.update({ ...q, time });
    expect(root.getObjectByName("clamp").position.y).toBeCloseTo(
      root.getObjectByName("wave-probe").position.y,
    );
  }
});

it("春分到夏至从北面看沿逆时针公转，四个节点的直射纬度与地轴一致", () => {
  const root = new T.Group();
  buildScene(root, "seasons", { day: 0, lat: 0 });
  let prev;
  for (const [quarter, decl] of [0, 23.44, 0, -23.44, 0].entries()) {
    root.userData.update({ day: (365 * quarter) / 4, lat: 0 });
    root.updateMatrixWorld();
    const radius = root
      .getObjectByName("orbit-earth")
      .position.clone()
      .normalize();
    const axis = new T.Vector3(0, 1, 0).transformDirection(
      root.getObjectByName("earth-surface").matrixWorld,
    );
    expect(T.MathUtils.radToDeg(Math.asin(-radius.dot(axis)))).toBeCloseTo(
      decl,
    );
    if (prev) expect(prev.cross(radius).y).toBeGreaterThan(0);
    prev = radius;
  }
});

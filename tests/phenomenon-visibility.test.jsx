import React from "react";
import { it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { Group, Matrix4, Vector3 } from "three";
import { defaults } from "../src/lessons.mjs";
import { motionTopics } from "../src/motionLessons.mjs";
import { buildTeachingBench } from "../src/TeachingBench.js";
import { Phenomenon } from "../src/Phenomenon.jsx";
import SignalScene from "../src/SignalScene.jsx";
import NatureScene from "../src/NatureScene.jsx";
import VisualMotionScene from "../src/VisualMotionScene.jsx";
const show = (id, p, t = 0) =>
  renderToStaticMarkup(
    <Phenomenon id={id} p={p} t={t} screenControl={{ min: 5, max: 80 }} />,
  );
it("区分生成沉淀与静置，过量碱不会增加产量", () => {
  const p = { copper: 20, base: 30 };
  expect(show("precipitation", p, 0)).toContain("0.000 g");
  expect(show("precipitation", p, 4.25)).toContain("1.50 mmol");
  for (const t of [8, 20])
    expect(show("precipitation", p, t)).toContain("0.195 g");
});
it("透镜反馈与行程、光源和焦面一致", () => {
  const p = { u: 20, f: 10, screen: 20 };
  expect(show("lens", p)).toContain("已对焦");
  expect(show("lens", { ...p, light: 0 })).toContain("光源已关闭");
  expect(show("lens", { ...p, u: 11 })).toContain("超出光屏行程");
  expect(show("lens", { ...p, u: 8 })).toContain("虚像");
  expect(show("lens", { ...p, u: 10 })).toContain("出射光平行");
});
it("最大圆周展开时弧长不变，路径始终留在图内", () => {
  for (const time of [0, 1, 2, 3, 4, 5, 6]) {
    const svg = renderToStaticMarkup(
      <SignalScene id="radian-arc" p={{ radius: 3, angle: 360 }} time={time} />,
    );
    const d = [...svg.matchAll(/<path d="(M[^"]+)"/g)]
      .map((m) => m[1])
      .filter((d) => d.length > 1000)
      .at(-1);
    const points = d
      .slice(1)
      .split("L")
      .map((p) => p.split(",").map(Number));
    expect(
      points.every(([x, y]) => x > 0 && x < 900 && y > 255 && y <= 471),
    ).toBe(true);
    expect(
      points
        .slice(1)
        .reduce(
          (sum, [x, y], i) =>
            sum + Math.hypot(x - points[i][0], y - points[i][1]),
          0,
        ),
    ).toBeCloseTo(180 * Math.PI, 1);
  }
});
it("跟踪颗粒走完河段不跳回上游，沉积时停在河床", () => {
  const river = (grain) =>
    renderToStaticMarkup(
      <NatureScene
        id="river-deposition"
        time={6}
        p={{ slope: 5, flow: 70, grain }}
      />,
    );
  expect(river(1)).toMatch(/cx="860"[^>]*fill="#ff7532"/);
  expect(river(8)).toContain("停积");
});
it("斜抛速度的两个非零分量各有箭头", () => {
  const svg = renderToStaticMarkup(
    <VisualMotionScene
      id="ballistics"
      guides
      time={1}
      p={{ angle: 45, speed: 20, height: 0, gravity: 9.8 }}
    />,
  );
  expect(svg.match(/marker-end=/g)).toHaveLength(2);
});
it("三维绳身逐段与驻波取样点一致", () => {
  const root = new Group(),
    p = {
      ...defaults(motionTopics.find((l) => l.id === "standing")),
      time: 0,
      chapter: 0,
    };
  buildTeachingBench(root, "standing", p);
  const cord = root.getObjectByName("wave-cord"),
    attr = root.getObjectByName("wave-trace").geometry.attributes.position;
  for (const time of [0, 0.25, 2.5, 5.8]) {
    root.userData.update({ ...p, time });
    for (let i = 0; i < cord.count; i += 9) {
      const m = new Matrix4();
      cord.getMatrixAt(i, m);
      const middle = new Vector3()
        .fromBufferAttribute(attr, i)
        .lerp(new Vector3().fromBufferAttribute(attr, i + 1), 0.5);
      expect(
        middle.distanceTo(new Vector3().setFromMatrixPosition(m)),
      ).toBeLessThan(1e-5);
    }
  }
});

it("充放电目标电压始终可读", () => {
  const p = { u: 6, r: 10, c: 100, mode: 0 };
  expect(show("capacitor", p)).toContain("目标 6 V");
  expect(show("capacitor", { ...p, mode: 1 })).toContain("目标 0 V");
});

it("水深改变时刻度和水槽固定，液面线紧贴水面", () => {
  const root = new Group(),
    p = { depth: 5, density: 1000, time: 3 };
  buildTeachingBench(root, "water-pressure", p);
  const column = root.getObjectByName("water-column");
  expect(column.children).toHaveLength(4);
  for (const depth of [1, 3, 5]) {
    root.userData.update({ ...p, depth });
    const level = column.getObjectByName("surface-rule");
    expect(level.getWorldPosition(new Vector3()).y).toBeCloseTo(
      -1.04 + (2 * depth) / 5,
    );
    expect(level.getWorldScale(new Vector3()).y).toBeCloseTo(1);
  }
});
it("切向速度和向心加速度相互垂直", () => {
  const root = new Group(),
    p = { radius: 2, speed: 3, mass: 1, time: 0 };
  buildTeachingBench(root, "circular-motion", p);
  for (const time of [0, 1, 3, 5]) {
    root.userData.update({ ...p, time });
    const a = root.getObjectByName("inward-acceleration"),
      v = root.getObjectByName("tangential-velocity");
    const direction = (o) => new Vector3(0, 1, 0).applyQuaternion(o.quaternion);
    expect(direction(a).dot(direction(v))).toBeCloseTo(0);
    expect(direction(a).dot(a.position)).toBeCloseTo(-1.62);
  }
});

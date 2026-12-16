import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Group } from "three";
import { it, expect } from "vitest";
import { prismDisplay, spectrumSize } from "../src/prismDisplay.mjs";
import { revealLessons } from "../src/revealLessons.mjs";
import { buildTeachingBench } from "../src/TeachingBench.js";
import PrismDiagram from "../src/PrismDiagram.jsx";

const { time, preset } = revealLessons.find((x) => x.id === "prism")
  .chapters[0];
const diagram = (p, t = time) =>
  renderToStaticMarkup(<PrismDiagram p={p} time={t} />);
const direction = ({ tip, exit }) =>
  (Math.atan2(tip[1] - exit[1], tip[0] - exit[0]) * 180) / Math.PI;
it("第一节直接显示完整色带，慢放时只有到第二面之后才出射", () => {
  expect(diagram(preset)).toContain('data-spectrum="visible"');
  expect(diagram(preset, 4)).not.toContain("data-spectrum");
  const { band, span, gain } = prismDisplay(preset);
  expect(band.length).toBe(spectrumSize);
  expect(band[0].wavelength).toBe(650);
  expect(band.at(-1).wavelength).toBe(420);
  expect(band.at(-1).tip[1] - band[0].tip[1]).toBeGreaterThan(115);
  expect(direction(band.at(-1)) - direction(band[0])).toBeCloseTo(span * gain);
  const actual = prismDisplay({ ...preset, expand: false });
  expect(actual.span).toBe(span);
  actual.band.forEach((r, i) => {
    expect(direction(r)).toBeCloseTo(r.r2 - 30, 7);
    expect(band[i].exit).toEqual(r.exit);
    expect(band[i].deviation).toEqual(r.deviation);
  });
});
it("参数范围内色带由红向紫展开，出射光留在空气一侧和画面内", () => {
  for (let angle = 30; angle <= 65; angle += 0.5)
    for (let n = 145; n <= 165; n++) {
      const { band } = prismDisplay({ ...preset, angle, index: n / 100 });
      const ok = band.every(
        (r, i) =>
          !r.tir &&
          r.tip[0] <= 850.01 &&
          r.tip[1] <= 419.01 &&
          r.tip[1] > 65 &&
          direction(r) < 60 &&
          (!i || direction(r) > direction(band[i - 1])),
      );
      if (!ok) throw Error([angle, n].join("/"));
    }
});
it("三维色带随时间和全反射截止波长更新，切换光源不残留旧顶点", () => {
  const root = new Group();
  buildTeachingBench(root, "prism", preset);
  const fan = root.getObjectByName("spectrum");
  expect(fan.visible).toBe(false);
  for (const p of [
    preset,
    { ...preset, angle: 30 },
    { ...preset, angle: 30, index: 1.65 },
    ...[1, 2, 3, 4, 0].map((color) => ({ ...preset, color })),
  ]) {
    root.userData.update({ ...p, time: 6 });
    const { band, blocked } = prismDisplay(p);
    if (p.angle === 30 && p.index === 1.52) {
      expect(blocked).toBeGreaterThan(0);
      expect(band.length).toBeGreaterThan(1);
    }
    if (p.color || p.index === 1.65) expect(band).toHaveLength(0);
    expect(fan.visible).toBe(band.length > 1);
    expect(fan.geometry.drawRange.count).toBe(Math.max(0, band.length - 1) * 6);
    expect(diagram(p).includes("data-spectrum")).toBe(fan.visible);
    band.forEach((r, i) =>
      expect(fan.geometry.attributes.position.getX(2 * i + 1)).toBeCloseTo(
        (r.tip[0] - 450) * 0.0082,
      ),
    );
  }
});

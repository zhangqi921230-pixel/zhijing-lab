import { finish, toothOutline } from "./WorkshopFinish.js";
import { moon } from "./CelestialMaterials.js";
import { pulleyState } from "./constructionModels.mjs";
import { rippleState } from "./intuitiveLessons.mjs";
import * as T from "three";
import { leverState } from "./leverModel.mjs";
import { buoyancyState, waveState } from "./visualPhysics.mjs";
import { standingState } from "./oscillationModels.mjs";
import { mechanismState } from "./mechanismLessons.mjs";
import { hydraulicState } from "./discoveryModels.mjs";
import { communicatingState } from "./insightModels.mjs";
import { sectionState } from "./sectionLessons.mjs";
import { circularState } from "./observableModels.mjs";
import { unrolledPoint } from "./cylinderUnroll.mjs";
import { gasParticles, gasParticleState } from "./gasParticles.mjs";
import {
  ink,
  steel,
  gold,
  teal,
  red,
  blue,
  white,
  pi,
  clear,
  add,
  box,
  cyl,
  ball,
  hoop,
  group,
  base,
  line,
  beads,
} from "./BenchParts.js";
import { opticalBenches } from "./OpticalBenches.js";
import { rollingBench, filterBench } from "./ProcessBenches.js";
function lever(root) {
  base(root);
  const pivot = group(root, "lever-beam");
  pivot.position.y = 0.48;
  for (const s of [-1, 1]) {
    const leg = box(root, teal, 0.28 * s, -0.28, -0.17, 0.19, 1.68, 0.25);
    leg.rotation.z = s * 0.35;
  }
  box(pivot, finish("wood", 0xe6b568), 0, 0, 0, 5.32, 0.26, 0.19);
  for (let j = -20; j <= 20; j++)
    box(
      pivot,
      ink,
      0.125 * j,
      0.055,
      0.099,
      j % 5 ? 0.011 : 0.02,
      j % 5 ? 0.075 : 0.145,
      0.01,
    );
  cyl(root, steel, 0, 0.48, 0, 0.145, 0.68).rotation.x = pi / 2;
  cyl(root, ink, 0, 0.48, 0.36, 0.068, 0.045).rotation.x = pi / 2;
  hoop(root, gold, 0, 0.48, 0.347, 0.123, 0.012);
  box(root, teal, 0, -1.01, -0.17, 1.63, 0.12, 0.73);
  for (const s of [-1, 1]) {
    cyl(root, steel, 0.69 * s, -0.937, -0.17, 0.06, 0.04);
    box(pivot, ink, 2.646 * s, 0, 0, 0.054, 0.27, 0.202);
  }
  const vertical = [0, 1].map((i) => {
    const g = group(root, "lever-gravity-" + i);
    const shaft = group(g, "gravity-direction");
    cyl(shaft, red, 0, -0.39, 0, 0.031, 0.78);
    add(
      shaft,
      new T.ConeGeometry(0.095, 0.22, 16),
      red,
      0,
      -0.89,
      0,
    ).rotation.z = pi;
    const arm = box(
      root,
      i ? blue : gold,
      0,
      0,
      0.38,
      1,
      0.051,
      0.041,
      "moment-arm-" + i,
    );
    const witness = line(root, ink, 2, "action-line-" + i);
    return { g, shaft, arm, witness };
  });
  const weights = [gold, blue].map((c, i) => {
    const g = group(pivot, "lever-load-" + i);
    box(g, finish("brush", c), 0, 0, 0, 0.235, 0.43, 0.32);
    hoop(g, steel, 0, 0, 0.19, 0.083, 0.012);
    cyl(g, steel, 0, 0, 0.18, 0.061, 0.045).rotation.x = pi / 2;
    for (let k of [-1, 1]) box(g, ink, 0, k * 0.148, 0.164, 0.174, 0.021, 0.01);
    return g;
  });
  return (p) => {
    pivot.rotation.z = leverState(p, p.time).theta;
    weights.forEach((w, i) => {
      w.position.x = i ? p.l2 * 1.25 : -p.l1 * 1.25;
      const force = i ? p.f2 : p.f1;
      w.scale.y = 0.85 + force * 0.045;
      const { g, shaft, arm, witness } = vertical[i];
      const x = w.position.x * Math.cos(pivot.rotation.z),
        y = 0.48 + w.position.x * Math.sin(pivot.rotation.z);
      g.position.set(x, y, 0.38);
      shaft.scale.y = force * 0.066;
      g.visible = arm.visible = p.guides !== false;
      arm.scale.x = Math.abs(x);
      arm.position.set(x / 2, 0.48, 0.38);
      witness((u) => [x, 0.48 + (y - 0.48) * u, 0.38]);
      root.getObjectByName("action-line-" + i).visible = g.visible;
    });
  };
}
function tank(root) {
  base(root, 5.5, 2.8);
  const water = group(root, "water-column");
  box(water, clear(0x70dcea, 0.32), 0, 0.96, 0, 4.75, 0.012, 2.18);
  box(water, clear(0x2099b7, 0.26), 0, -0.04, 0, 4.75, 2, 2.18, "liquid");
  for (let x of [-2.4, 2.4])
    for (let z of [-1.12, 1.12])
      box(root, steel, x, 0.41, z, 0.055, 2.93, 0.055);
  for (let x of [-2.4, 2.4])
    box(root, clear(0xb5ecf4, 0.12), x, 0.41, 0, 0.024, 2.92, 2.24);
  for (let z of [-1.12, 1.12]) {
    box(root, clear(0xb5ecf4, 0.1), 0, 0.41, z, 4.8, 2.92, 0.025);
    box(root, steel, 0, 1.87, z, 4.84, 0.055, 0.055);
    box(water, gold, 0, 0.96, z, 4.79, 0.036, 0.028, "surface-rule");
  }
  for (let j = 0; j <= 20; j++)
    box(
      root,
      ink,
      -2.17,
      0.96 - j * 0.1,
      1.15,
      j % 5 ? 0.12 : 0.26,
      0.026,
      0.014,
    );
  return water;
}
function forceArrow(root, color, direction) {
  const arrow = group(root, "force-indicator");
  const shaft = cyl(arrow, color, 0, 0, 0, 0.029, 1);
  const head = add(arrow, new T.ConeGeometry(0.096, 1, 16), color, 0, 0, 0);
  arrow.rotation.z = direction < 0 ? pi : 0;
  return (p, x, y, z, len) => {
    arrow.visible = p.guides !== false && len > 0.001;
    arrow.position.set(x, y, z);
    const tip = Math.min(0.19, 0.42 * len);
    shaft.scale.y = len - tip;
    shaft.position.y = (len - tip) / 2;
    head.scale.y = tip;
    head.position.y = len - tip / 2;
    arrow.scale.x = arrow.scale.z = Math.min(1, 3 * len);
  };
}
function buoy(root, lift) {
  tank(root);
  const solid = box(
    root,
    lift ? finish("brush", 0xc3cfd6) : finish("brush", 0xce7926),
    0,
    0,
    0,
    1,
    1,
    1,
    "submerged-solid",
  );
  for (let i = 1; i < 10; i++)
    box(
      solid,
      ink,
      0,
      0.5 - i / 10,
      0.504,
      i === 5 ? 0.88 : 0.24,
      0.012,
      0.009,
    );
  const equilibrium = lift
    ? null
    : [
        forceArrow(root, red, -1),
        forceArrow(root, blue, 1),
        forceArrow(root, gold, 1),
        forceArrow(root, gold, -1),
      ];
  const forces = lift
    ? [
        forceArrow(root, red, -1),
        forceArrow(root, blue, 1),
        forceArrow(root, gold, 1),
      ]
    : [];
  let thread, needle;
  if (lift) {
    for (const x of [-2.43, 2.43]) {
      cyl(root, steel, x, 1.05, -1.13, 0.066, 4.21);
      cyl(root, ink, x, -0.98, -1.13, 0.12, 0.14);
    }
    box(root, ink, 0, 3.17, -1.13, 5.02, 0.135, 0.162);
    box(root, steel, 0, 3.17, -0.56, 0.16, 0.115, 1.22);
    box(root, white, 0, 2.94, 0.188, 0.335, 0.24, 0.019);
    hoop(root, gold, 0, 2.94, 0.21, 0.148, 0.015);
    cyl(root, white, 0, 2.94, 0.205, 0.142, 0.02).rotation.x = pi / 2;
    for (let j = -5; j <= 5; j++) {
      const a = j * pi * 0.14;
      box(
        root,
        ink,
        0.119 * Math.sin(a),
        2.94 + 0.119 * Math.cos(a),
        0.219,
        0.009,
        0.028,
        0.007,
      ).rotation.z = -a;
    }
    needle = group(root, "tension-pointer");
    needle.position.set(0, 2.94, 0.231);
    box(needle, red, 0, 0.05, 0, 0.019, 0.12, 0.01);
    cyl(needle, ink, 0, 0, 0, 0.022, 0.018).rotation.x = pi / 2;
    box(root, ink, 0, 2.94, 0, 0.48, 0.44, 0.36);
    thread = cyl(root, steel, 0, 1, 0, 0.019, 1);
  }
  return (p) => {
    const q = lift
      ? mechanismState("buoyancy-lift", p, p.time)
      : buoyancyState(p);
    const size = lift ? 1 : 0.91 * Math.cbrt(p.volume);
    solid.scale.setScalar(size);
    if (lift) solid.scale.x = solid.scale.z = 0.88 * Math.sqrt(p.volume / 300);
    solid.position.y = 0.96 + size * (0.5 - q.fraction);
    if (lift) {
      solid.position.y +=
        p.time < 2
          ? 0.19 * (2 - p.time)
          : p.time > 4
            ? -0.27 * (p.time - 4)
            : 0;
      [q.weight, q.buoyancy, q.tension].forEach((v, i) =>
        forces[i](
          p,
          (i - 1) * 0.23,
          solid.position.y,
          solid.scale.z * 0.5 + 0.06,
          (v / q.weight) * 0.88,
        ),
      );
      needle.rotation.z = 0.7 * pi * (1 - (2 * q.tension) / 15);
      const top = solid.position.y + 0.5;
      thread.position.y = (2.72 + top) / 2;
      thread.scale.y = 2.72 - top;
    } else if (p.mode && p.solid >= p.liquid)
      solid.position.y = p.solid > p.liquid ? -1.04 + size / 2 : -0.04;
    if (equilibrium) {
      const norm = Math.max(q.force, q.weight, 1e-6);
      [
        q.weight,
        q.force,
        Math.max(0, q.support),
        Math.max(0, -q.support),
      ].forEach((v, i) =>
        equilibrium[i](
          p,
          [-0.23, 0, 0.23, 0.23][i] * size,
          solid.position.y,
          size / 2 + 0.07,
          (0.86 * v) / norm,
        ),
      );
    }
  };
}
function pressure(root) {
  const column = tank(root);
  const twin = ball(root, red, 0.55, 0, 0.45, 0.096, "second-probe");
  const probe = ball(root, red, -0.7, 0, 0.45, 0.105, "pressure-probe");
  const arrows = Array.from({ length: 5 }, (_, i) => {
    const g = group(root, "pressure-" + i);
    g.position.set(2.35, 0.96 - 0.39 * (i + 1), 1.17);
    box(g, 0x064782, -0.58, 0, 0, 0.84, 0.067, 0.05);
    add(
      g,
      new T.ConeGeometry(0.105, 0.19, 18),
      0x064782,
      -0.095,
      0,
      0,
    ).rotation.z = -pi / 2;
    return g;
  });
  box(root, ink, 2.39, -0.04, 0, 0.09, 2, 2.24);
  return (p) => {
    const q = sectionState("water-pressure", p, p.time);
    const scale = p.depth / 5;
    column.position.y = -1.04 * (1 - scale);
    column.scale.y = scale;
    for (const obj of column.children)
      if (obj.name === "surface-rule") obj.scale.y = 1 / scale;
    twin.position.y = probe.position.y = -1.04 + 2 * scale * (1 - q.progress);
    arrows.forEach((a, i) => {
      a.visible = p.guides !== false;
      a.position.y = -1.04 + 2 * scale * (1 - (i + 1) / 5);
      a.scale.set(
        (((i + 1) * q.bottom) / 49000) * 0.37,
        Math.min(1, scale * 1.8),
        1,
      );
    });
  };
}
function tubes(root, press) {
  base(root, 5.4, 2.35);
  const pipe = cyl(root, clear(0x98d9f1, 0.35), 0, -0.82, 0, 0.16, 2.7);
  pipe.rotation.z = pi / 2;
  cyl(root, blue, 0, -0.82, 0, 0.11, 2.7).rotation.z = pi / 2;
  const flow = beads(root, 8, 0.043, 0xffcc55, "transfer-tracers");
  const pair = [-1.32, 1.32].map((x, i) => {
    const g = group(root, "column-" + i);
    g.position.x = x;
    cyl(g, ink, 0, -1.005, 0, 0.405, 0.14);
    for (const h of [-0.91, 2.01]) {
      hoop(g, ink, 0, h, 0, 0.346, 0.019).rotation.x = pi / 2;
      hoop(g, steel, 0, h + 0.04, 0, 0.354, 0.03).rotation.x = pi / 2;
    }
    const lines = [];
    for (let k = 0; k <= 24; k++) {
      const y = -0.92 + k * 0.12;
      lines.push(-0.13, y, 0.352, k % 5 === 0 ? 0.13 : 0, y, 0.352);
    }
    const ruler = new T.BufferGeometry();
    ruler.setAttribute("position", new T.Float32BufferAttribute(lines, 3));
    g.add(
      new T.LineSegments(ruler, new T.LineBasicMaterial({ color: 0x133946 })),
    );

    cyl(g, clear(0xc9eef5, 0.21), 0, 0.56, 0, 0.34, 3.02);
    const fluid = cyl(
      g,
      clear(0x1082b2, 0.78),
      0,
      0,
      0,
      0.332,
      1,
      "fluid-" + i,
    );
    for (const y of [-0.94, 2.05])
      hoop(g, steel, 0, y, 0, 0.351, 0.036).rotation.x = pi / 2;
    const head = cyl(
      g,
      press ? ink : 0x68d6ed,
      0,
      0,
      0,
      0.334,
      press ? 0.1 : 0.018,
      "head-" + i,
    );
    if (press) {
      hoop(head, gold, 0, 0, 0, 0.334, 0.016).rotation.x = pi / 2;
      cyl(head, steel, 0, 0.077, 0, 0.2, 0.056);
      cyl(head, ink, 0, 2.76, 0, 0.194, 0.11);
      cyl(head, finish("turned", 0xd8dddf), 0, 2.936, 0, 0.328, 0.018);
      cyl(head, steel, 0, 1.435, 0, 0.11, 2.87);
      cyl(head, i ? teal : gold, 0, 2.87, 0, 0.38, 0.12);
    }
    const mark = box(g, gold, 0, 0, 0.365, 0.92, 0.028, 0.03);
    if (!press)
      hoop(head, white, 0, 0.014, 0, 0.325, 0.014).rotation.x = pi / 2;
    return { g, fluid, head, mark };
  });
  return (p) => {
    const q = press ? hydraulicState(p, p.time) : communicatingState(p, p.time);
    const sign = press ? 1 : Math.sign(p.left - p.right);
    const distance = press ? q.distance : q.transfer / 10;
    flow(
      (i) => [
        (((((i / 8 + distance * 0.22) % 1) + 1) % 1) - 0.5) * 1.9,
        -0.82,
        0.128,
      ],
      p.guides !== false && sign ? 8 : 0,
    );
    pair.forEach(({ g, fluid, head, mark }, i) => {
      g.scale.x = g.scale.z = i ? Math.sqrt(p.ratio) : 1;
      const level = press
        ? 0.55 + (i ? q.outputDistance : -q.distance) * 0.12
        : -0.94 + (i ? q.right : q.left) * 0.102;
      mark.visible = p.guides !== false;
      mark.position.y = press ? 0.55 : level;
      head.position.y = level;
      fluid.position.y = (level - 0.94) / 2;
      fluid.scale.y = level + 0.94;
    });
  };
}
function gears(root, p) {
  base(root, 6, 1.85);
  const factor = 2.66 / (p.driver + p.driven);
  const circles = [];
  const gears = [p.driver, p.driven].map((n, i) => {
    const g = group(root, "gear-" + i),
      r = n * factor;
    g.position.set(i ? factor * p.driver : -factor * p.driven, 1.15, 0);
    box(root, steel, g.position.x, 0.11, -0.32, 0.16, 2.38, 0.16);
    cyl(root, ink, g.position.x, 1.15, -0.17, 0.09, 0.4).rotation.x = pi / 2;
    circles.push(hoop(root, white, g.position.x, 1.15, 0.17, r, 0.016));
    const outline = toothOutline(n, r);
    for (let j = 0; j < 6; j++) {
      const a = (j * pi) / 3,
        h = new T.Path();
      h.absarc(
        0.55 * r * Math.cos(a),
        0.55 * r * Math.sin(a),
        0.145 * r,
        0,
        2 * pi,
        true,
      );
      outline.holes.push(h);
    }
    const wheel = add(
      g,
      new T.ExtrudeGeometry(outline, {
        depth: 0.24,
        bevelSegments: 2,
        bevelThickness: 0.013,
        bevelSize: 0.0025,
        curveSegments: 10,
      }),
      finish("turned", i ? 0x2a9e93 : 0xe9aa47),
      0,
      0,
      -0.12,
    );
    const uv = wheel.geometry.attributes.uv;
    for (let k = 0; k < uv.count; k++)
      uv.setXY(k, 0.5 + uv.getX(k) / (2.4 * r), 0.5 + uv.getY(k) / (2.4 * r));
    hoop(g, steel, 0, 0, 0.139, r * 0.73, 0.012);
    hoop(g, ink, 0, 0, 0.144, r * 0.28, 0.015);
    for (let j = 0; j < 6; j++) {
      const a = (pi * (j + 0.5)) / 3;
      add(
        g,
        new T.CylinderGeometry(0.038 * r, 0.038 * r, 0.034, 6),
        steel,
        0.349 * r * Math.cos(a),
        0.349 * r * Math.sin(a),
        0.149,
      ).rotation.x = pi / 2;
    }
    box(root, ink, g.position.x, -0.99, -0.35, 0.46, 0.16, 0.62);
    cyl(g, steel, 0, 0, 0.12, r * 0.245, 0.18).rotation.x = pi / 2;
    cyl(g, ink, 0, 0, 0.21, r * 0.117, 0.07).rotation.x = pi / 2;
    add(
      g,
      new T.CylinderGeometry(0.068 * r, 0.068 * r, 0.012, 6),
      steel,
      0,
      0,
      0.248,
    ).rotation.x = pi / 2;
    for (const face of [-1, 1])
      hoop(g, ink, 0, 0, face * 0.137, r * 0.835, 0.012);
    box(g, ink, r * 0.78, 0, 0.155, r * 0.22, r * 0.102, 0.022);
    ball(g, white, r * 0.78, 0, 0.175, 0.052 * r);
    box(g, white, r * 0.55, 0, 0.163, r * 0.44, 0.029, 0.02);
    return g;
  });
  return (q) => {
    if (q.driver !== p.driver || q.driven !== p.driven) return false;
    circles.forEach((c) => (c.visible = q.guides !== false));
    const angle = (q.rpm * q.time * pi) / 30;
    gears[0].rotation.z = -angle;
    gears[1].rotation.z = pi + pi / q.driven + (angle * q.driver) / q.driven;
  };
}
function pulley(root) {
  base(root, 4.4, 1.86);
  for (const sign of [-1, 1]) {
    cyl(root, steel, 1.76 * sign, 0.91, -0.24, 0.076, 3.94);
    cyl(root, ink, 1.76 * sign, -0.96, -0.24, 0.19, 0.22);
    cyl(root, gold, 1.76 * sign, 2.73, -0.24, 0.106, 0.11);
  }
  const r = 0.45;
  box(root, ink, 0, 2.9, 0, 3.85, 0.18, 0.75);
  box(root, steel, 0.45, 2.42, -0.16, 0.15, 1, 0.18);
  const wheels = [0.45, -0.45].map((x) => {
    const g = group(root, "sheave");
    g.position.set(x, 2, 0);
    for (const s of [-1, 1]) hoop(g, steel, 0, 0, s * 0.048, r - 0.041, 0.035);
    hoop(g, ink, 0, 0, 0, r - 0.07, 0.037);
    hoop(g, gold, 0, 0, 0.09, 0.121, 0.018);
    cyl(g, steel, 0, 0, 0.139, 0.068, 0.023).rotation.x = pi / 2;
    for (let j = 0; j < 3; j++)
      box(g, teal, 0, 0, 0, 0.06, 0.78, 0.065).rotation.z = (j * pi) / 3;
    cyl(g, ink, 0, 0, 0, 0.102, 0.28).rotation.x = pi / 2;
    ball(g, gold, 0, 0.38, 0.08, 0.05);
    return g;
  });
  const weight = box(
    root,
    finish("brush", teal),
    0,
    0,
    0,
    0.53,
    0.52,
    0.49,
    "weight",
  );
  for (let i = -1; i <= 1; i++)
    box(weight, ink, 0, i * 0.12, 0, 0.535, 0.015, 0.5);
  for (const side of [-1, 1]) {
    box(weight, steel, side * 0.185, 0, 0.25, 0.038, 0.47, 0.02);
    for (const y of [-0.18, 0.18])
      cyl(weight, ink, side * 0.185, y, 0.263, 0.027, 0.02).rotation.x = pi / 2;
  }
  const rope = (x) => cyl(root, finish("cord", 0xe6a442), x, 0, 0, 0.042, 1);
  const a = rope(-0.9),
    b = rope(0),
    end = rope(0.9),
    hook = rope(0);
  const pull = forceArrow(root, red, -1),
    gravity = forceArrow(root, red, -1);
  const support = [forceArrow(root, blue, 1), forceArrow(root, blue, 1)];
  const knob = ball(root, red, 0.9, 0, 0, 0.104);
  const arc = [0, 1].map((i) =>
    add(
      root,
      new T.TorusGeometry(r, 0.03, 8, 48, pi),
      0xb87623,
      i ? -0.45 : 0.45,
      2,
      0,
    ),
  );
  arc[1].rotation.z = pi;
  const stretch = (m, y, Y) => {
    m.position.y = (y + Y) / 2;
    m.scale.y = Y - y;
  };
  return (p) => {
    const q = pulleyState(p, p.time),
      moving = p.mode === 1,
      y = 0.12 + q.h * 1.15,
      x = moving ? -0.45 : 0;
    wheels[1].visible = arc[1].visible = a.visible = moving;
    wheels[1].position.y = arc[1].position.y = y;
    wheels[0].rotation.z = (-q.distance * 1.15) / r;
    wheels[1].rotation.z = (q.h * 1.15) / r;
    weight.position.set(x, y - 0.78, 0);
    hook.position.x = x;
    stretch(a, y, 2.9);
    stretch(b, moving ? y : y - 0.52, 2);
    hook.visible = moving;
    hook.position.z = 0.17;
    stretch(hook, y - 0.52, y);
    knob.position.y = 1.52 - q.distance * 1.15;
    stretch(end, knob.position.y, 2);
    pull(p, 0.9, knob.position.y, 0.13, 0.7 / q.n);
    gravity(p, x, y - 0.78, 0.29, 0.7);
    support.forEach((fn, i) =>
      fn(
        p,
        moving ? (i ? 0 : -0.9) : 0,
        moving ? y : y - 0.52,
        0.26,
        i < q.n ? 0.7 / q.n : 0,
      ),
    );
  };
}
function stringWave(root, standing) {
  base(root, 6.6, 1.3);
  const clamps = [];
  for (const x of [-3.1, 3.1]) cyl(root, steel, x, 0.26, -0.12, 0.058, 2.67);
  for (const x of [-3.1, 3.1]) {
    cyl(root, ink, x, -0.952, -0.12, 0.169, 0.235);
    const g = group(root, "clamp");
    clamps.push(g);
    cyl(g, teal, x, 0, -0.12, 0.107, 0.24);
    cyl(g, steel, x, 0, 0, 0.067, 0.16).rotation.x = pi / 2;
    cyl(root, gold, x, 1.6, -0.12, 0.08, 0.046);
  }
  const envelopes = standing
    ? [-1, 1].map(() => line(root, 0xba631b, 145, "envelope"))
    : [];
  const nodes = standing ? beads(root, 12, 0.084, red, "nodes") : null;
  const segments = 288;
  const trace = line(root, teal, segments + 1, "wave-trace");
  // A screen-space line alone vanishes when the bench is scaled to a phone.
  const cord = new T.InstancedMesh(
    new T.CylinderGeometry(0.032, 0.032, 1, 8),
    new T.MeshStandardMaterial({ color: teal, roughness: 0.38 }),
    segments,
  );
  cord.name = "wave-cord";
  cord.instanceMatrix.setUsage(T.DynamicDrawUsage);
  cord.frustumCulled = false;
  root.add(cord);
  const delta = new T.Vector3(),
    prev = new T.Vector3(),
    next = new T.Vector3(),
    axis = new T.Vector3(0, 1, 0),
    segment = new T.Object3D();
  const indicator = line(root, gold, 2, "probe-displacement");
  const dots = beads(root, 73, 0.042, teal, "oscillators");
  const probe = ball(root, gold, 0, 0, 0, 0.114, "wave-probe");
  box(root, ink, 0, 0.37, -0.12, 6.24, 0.02, 0.025);
  return (p) => {
    const displacement = (u) =>
      standing
        ? standingState(p, p.time, u).y * 0.056
        : waveState(p, 12 * u, p.time).total * 0.65;
    const point = (u) => [6.2 * u - 3.1, 0.37 + displacement(u), 0];
    if (standing) {
      const show = p.guides !== false;
      nodes((i) => [(6.2 * i) / p.mode - 3.1, 0.37, 0], show ? p.mode + 1 : 0);
      envelopes.forEach((fn, j) =>
        fn((u) => [
          6.2 * u - 3.1,
          0.37 +
            (show
              ? (j ? 1 : -1) * 0.056 * p.amplitude * Math.sin(pi * p.mode * u)
              : 0),
          -0.06,
        ]),
      );
      root.children
        .filter((c) => c.name === "envelope")
        .forEach((c) => (c.visible = show));
    }
    clamps.forEach((g, i) => (g.position.y = point(i)[1]));
    trace((u, i) => {
      const sample = point(u);
      next.fromArray(sample);
      if (i) {
        delta.subVectors(next, prev);
        segment.position.lerpVectors(prev, next, 0.5);
        segment.scale.y = delta.length() + 0.002;
        segment.quaternion.setFromUnitVectors(axis, delta.normalize());
        segment.updateMatrix();
        cord.setMatrixAt(i - 1, segment.matrix);
      }
      prev.copy(next);
      return sample;
    });
    cord.instanceMatrix.needsUpdate = true;
    dots((i) => point(i / 72));
    probe.position.set(...point(standing ? p.probe / 100 : p.probe / 12));
    indicator((u) => [probe.position.x, u ? probe.position.y : 0.37, 0.04]);
  };
}
function ripple(root) {
  base(root, 6.45, 3.42);
  const glass = clear(0xa5e0e5, 0.2);
  box(root, clear(0x278a9e, 0.34), 0, -0.635, 0, 6, 0.855, 3);
  for (const side of [-1, 1]) {
    box(root, glass, 3.025 * side, -0.22, 0, 0.05, 1.7, 3.1);
    box(root, glass, 0, -0.22, 1.525 * side, 6, 1.7, 0.05);
    for (const end of [-1, 1])
      box(root, steel, 3.04 * side, -0.22, 1.54 * end, 0.06, 1.7, 0.06);
  }
  box(root, gold, 0, 0.12, 1.56, 6, 0.018, 0.014);

  const geo = new T.PlaneGeometry(6, 3, 128, 64);
  geo.rotateX(-pi / 2);
  const surface = add(root, geo, 0x2296aa, 0, 0.12, 0, "interference");
  surface.material.vertexColors = true;
  surface.material.roughness = 0.48;
  surface.material.metalness = 0.08;
  surface.material.color.set(0xffffff);
  surface.material.side = T.DoubleSide;
  const pos = geo.attributes.position,
    col = new T.BufferAttribute(new Float32Array(pos.count * 3), 3),
    sin = new Float32Array(pos.count),
    cos = sin.slice();
  geo.setAttribute("color", col);
  const sources = [-1, 1].map(() => ball(root, gold, 0, 0.46, 0, 0.087)),
    probe = ball(root, red, 0, 0, 0, 0.108);
  const ruler = line(root, gold, 3, "path-difference");
  const strength = new Float32Array(pos.count);
  let prev = "";
  return (p) => {
    const key = [p.separation, p.wavelength, p.phase].join(),
      k = (2 * pi) / p.wavelength,
      a = 20 * k * p.time,
      S = Math.sin(a),
      C = Math.cos(a);
    for (let i = 0; i < pos.count; i++) {
      if (prev !== key) {
        const x = pos.getX(i) * 8,
          y = -pos.getZ(i) * 8,
          u = -k * Math.hypot(x + p.separation / 2, y),
          v = -k * Math.hypot(x - p.separation / 2, y) + (p.phase * pi) / 180;
        sin[i] = Math.sin(u) + Math.sin(v);
        cos[i] = Math.cos(u) + Math.cos(v);
        strength[i] = Math.hypot(sin[i], cos[i]) * 0.5;
      }
      const d = S * cos[i] + C * sin[i];
      pos.setY(i, d * 0.165);
      const a = p.showField === false ? 0.25 : strength[i];
      col.setXYZ(
        i,
        0.024 + 0.022 * (d + 2) + 0.48 * a * a,
        0.12 + 0.06 * (d + 2) + 0.46 * a,
        0.25 + 0.09 * (d + 2) + 0.17 * a,
      );
    }
    root.getObjectByName("path-difference").visible = p.guides !== false;
    ruler((u, i) =>
      i === 1
        ? [p.probeX / 8, 0.48, -p.probeY / 8]
        : [((2 * u - 1) * p.separation) / 16, 0.48, 0],
    );
    prev = key;
    pos.needsUpdate = col.needsUpdate = true;
    geo.computeVertexNormals();
    geo.computeBoundingSphere();
    sources.forEach(
      (o, i) => (o.position.x = ((i ? 1 : -1) * p.separation) / 16),
    );
    probe.position.set(
      p.probeX / 8,
      0.12 + 0.165 * rippleState(p, p.time).total,
      -p.probeY / 8,
    );
  };
}
function cylinderNet(root) {
  root = group(root, "net-model");
  const geo = new T.PlaneGeometry(1, 1, 96, 1),
    pos = geo.attributes.position;
  const sheet = add(
    root,
    geo,
    finish("paper", teal),
    0,
    0.6,
    0,
    "curved-sheet",
  );
  sheet.material.side = T.DoubleSide;
  sheet.castShadow = false;
  const ends = [-1, 1].map(() => box(root, gold, 0, 0.6, 0, 0.04, 1, 0.04));
  const edges = [0, 1].map(() => line(root, white, 97, "rim"));
  const seams = Array.from({ length: 11 }, () =>
    line(root, 0x6fb8a4, 2, "seam"),
  );
  const caps = [-1, 1].map(() => cyl(root, gold, 0, 0, 0, 1, 0.024));
  return (p) => {
    const f = Math.min(1, p.time / 6),
      scale = Math.min(
        6.3 / (2 * pi * p.radius),
        4.3 / (p.height + 4 * p.radius),
      ),
      r = p.radius * scale,
      h = p.height * scale;
    const zoom = Math.min(
      1 + 0.7 * (1 - f),
      4.45 / (h + 4 * r * Math.sin((pi * f) / 2)),
      6.25 / (2 * r * (1 + 2.15 * f)),
    );
    root.scale.setScalar(zoom);
    root.position.y = 0.6 * (1 - zoom);
    const z = unrolledPoint(r, r * pi, f).z / 2;
    for (let i = 0; i < 97; i++) {
      const v = unrolledPoint(r, (i / 48 - 1) * pi * r, f);
      for (let row = 0; row < 2; row++)
        pos.setXYZ(97 * row + i, v.x, row ? -h / 2 : h / 2, v.z - z);
    }
    pos.needsUpdate = true;
    geo.computeVertexNormals();
    geo.computeBoundingSphere();
    root.children
      .filter((c) => c.name === "rim")
      .forEach((c) => (c.visible = p.guides !== false));
    edges.forEach((fn, j) =>
      fn((_, i) => [pos.getX(i), 0.6 + ((j ? 1 : -1) * h) / 2, pos.getZ(i)]),
    );
    seams.forEach((draw, j) => {
      const k = (j + 1) * 8;
      draw((u) => [pos.getX(k), 0.6 + h * (u - 0.5), pos.getZ(k)]);
    });
    root.children
      .filter((o) => o.name === "seam")
      .forEach((o) => (o.visible = p.guides !== false));
    ends.forEach((o, i) => {
      o.position.set(pos.getX(96 * i), 0.6, pos.getZ(96 * i));
      o.scale.y = h;
    });
    caps.forEach((o, i) => {
      const sign = i ? 1 : -1,
        a = (f * pi) / 2;
      o.visible = !(i && p.chapter === 4);
      o.scale.set(r, 1, r);
      o.rotation.x = -sign * a;
      o.position.set(
        0,
        0.6 + sign * (h / 2 + r * Math.sin(a)),
        r * Math.cos(a) - z,
      );
    });
  };
}
function sections(root) {
  base(root, 6.5, 3.3);
  const parts = [0, 1].map((i) => {
    const x = i ? 1.59 : -1.59;
    const shell = add(
      root,
      i ? new T.CylinderGeometry(1, 1, 1, 80) : new T.ConeGeometry(1, 1, 80),
      clear(i ? 0x3299ae : gold, 0.3),
      x,
      0,
      0,
    );
    const cut = cyl(root, gold, x, 0, 0, 1, 0.027),
      foot = cyl(root, steel, x, -1, 0, 1, 0.138);
    const rim = hoop(root, ink, x, -0.925, 0, 1);
    rim.rotation.x = pi / 2;
    const guide = group(root, "section-guide");
    cyl(guide, ink, x, 0.5, 0, 0.011, 1);
    for (let j = 1; j <= 3; j++)
      hoop(
        guide,
        ink,
        x,
        j / 3,
        0,
        i ? 1 : Math.max(0.012, 1 - j / 3),
        0.009,
      ).rotation.x = pi / 2;
    return { shell, cut, foot, rim, guide };
  });
  const fill = cyl(root, teal, 1.59, 0, 0, 1, 1);
  return (p) => {
    const q = sectionState("solid-volume", p, p.time),
      s = 0.442,
      r = p.radius * s,
      h = p.height * s;
    parts.forEach(({ shell, cut, foot, rim, guide }, i) => {
      shell.scale.set(r, h, r);
      shell.position.y = -0.92 + h / 2;
      foot.scale.set(r + 0.08, 1, r + 0.08);
      guide.visible = p.guides !== false;
      guide.scale.set(r, h, r);
      guide.position.set((i ? 1.59 : -1.59) * (1 - r), -0.92, 0);
      rim.visible = p.guides !== false;
      rim.scale.setScalar(r);
      const radius = i ? r : q.sliceRadius * s;
      cut.visible = p.chapter !== 1 && radius > 0;
      cut.scale.set(radius, 1, radius);
      cut.position.y = -0.92 + h * q.progress;
    });
    fill.visible = p.chapter === 1 && q.progress > 0;
    fill.scale.set(r * 0.994, h * q.progress, r * 0.994);
    fill.position.y = -0.92 + (h * q.progress) / 2;
  };
}
function circular(root) {
  cyl(root, ink, 0, -0.08, 0, 2.74, 0.19);
  cyl(root, 0xd2e4e1, 0, 0.024, 0, 2.68, 0.03);
  for (let i = 0; i < 48; i++) {
    const a = (i * pi) / 24;
    const tick = box(
      root,
      i % 4 ? steel : ink,
      2.57 * Math.sin(a),
      0.05,
      2.57 * Math.cos(a),
      0.025,
      0.016,
      i % 4 ? 0.09 : 0.2,
    );
    tick.rotation.y = a;
  }
  const spoke = box(root, teal, 0, 0.1, 0, 1, 0.02, 0.038, "radius");
  const track = hoop(root, ink, 0, 0.2, 0, 1, 0.018);
  track.rotation.x = pi / 2;
  const dot = ball(root, gold, 0, 0.2, 0, 0.137);
  hoop(root, steel, 0, 0.047, 0, 2.711, 0.034).rotation.x = pi / 2;
  hoop(root, ink, 0, 0.047, 0, 0.2, 0.021).rotation.x = pi / 2;
  function vector(name, length, color) {
    const g = group(root, name);
    const shaft = length - 0.22;
    cyl(g, color, 0, shaft / 2, 0, 0.036, shaft);
    add(g, new T.ConeGeometry(0.101, 0.23, 20), color, 0, length - 0.115, 0);
    return g;
  }
  const velocity = vector("tangential-velocity", 1.04, 0xdd8200);
  const acc = vector("inward-acceleration", 0.72, 0x0957ad);
  const up = new T.Vector3(0, 1, 0),
    dir = new T.Vector3();
  cyl(root, ink, 0, 0.15, 0, 0.08, 0.21);
  return (p) => {
    const q = circularState(p, p.time),
      s = 0.81;
    track.scale.setScalar(p.radius * s);
    dot.position.set(q.x * s, 0.2, -q.y * s);
    spoke.position.set((q.x * s) / 2, 0.1, (-q.y * s) / 2);
    spoke.scale.x = p.radius * s;
    spoke.rotation.y = Math.atan2(q.y, q.x);
    for (const arrow of [acc, velocity]) {
      arrow.visible = p.guides !== false;
      arrow.position.copy(dot.position);
    }
    velocity.quaternion.setFromUnitVectors(
      up,
      dir.set(q.vx, 0, -q.vy).normalize(),
    );
    acc.quaternion.setFromUnitVectors(up, dir.set(q.ax, 0, -q.ay).normalize());
  };
}
function gas(root) {
  base(root, 3.9, 2.86);
  box(root, clear(0xcceaf5, 0.16), 0, 0.31, 0, 2.84, 2.69, 2.22);
  for (const x of [-1.42, 1.42])
    for (const z of [-1.11, 1.11])
      box(root, steel, x, 0.31, z, 0.052, 2.7, 0.052);
  const piston = box(root, teal, 0, 0, 0, 2.81, 0.15, 2.21);
  for (const h of [-1.02, 1.65])
    for (const s of [-1, 1]) {
      box(root, ink, 0, h, 1.11 * s, 2.91, 0.055, 0.072);
      box(root, steel, 1.42 * s, h, 0, 0.062, 0.07, 2.21);
    }
  for (let j = 0; j <= 30; j++)
    box(
      root,
      ink,
      -1.24,
      -1.04 + j * 0.08667,
      1.144,
      j % 5 ? 0.11 : 0.245,
      0.013,
      0.014,
    );
  box(piston, ink, 0, -0.04, 0, 2.824, 0.038, 2.225);
  cyl(piston, steel, 0, 0.121, 0, 0.29, 0.092);
  cyl(piston, steel, 0, 0.48, 0, 0.13, 0.97);
  box(piston, ink, 0, 1, 0, 1.27, 0.12, 0.46);
  for (const y of [-0.048, 0.054])
    box(piston, finish("brush", steel), 0, y, 0, 2.825, 0.022, 2.222);
  const trail = line(root, 0xa5500b, 24, "sample-track");
  const dots = beads(root, 42, 0.061, blue, "samples"),
    probe = ball(root, gold, 0, 0, 0, 0.073);
  return (p) => {
    piston.position.y = -0.965 + p.volume * 0.08667;
    const sample = (i, t = p.time) => {
      const v = gasParticleState(p, t, gasParticles[i]);
      return [
        (v.x - 293.5) / 78,
        -1.04 + (370 - v.y) / 100,
        1.01 *
          (1 -
            2 *
              Math.abs(
                ((((i * 37) % 41) / 20.5 +
                  t *
                    (0.135 + 0.024 * (i % 6)) *
                    Math.sqrt(p.temperature / 300)) %
                  2) -
                  1,
              )),
      ];
    };
    dots((i) => sample(i + 1), Math.round(9 + p.amount * 30));
    probe.position.set(...sample(0));
    trail((u) => sample(0, Math.max(0, p.time - (1 - u) * 0.85)));
  };
}
const builders = {
  ...opticalBenches,
  cycloid: rollingBench,
  filtration: filterBench,
  lever,
  buoyancy: (g) => buoy(g, false),
  "buoyancy-lift": (g) => buoy(g, true),
  "water-pressure": pressure,
  communicating: (g) => tubes(g, false),
  hydraulic: (g) => tubes(g, true),
  pulley,
  "gear-drive": gears,
  waves: (g) => stringWave(g, false),
  standing: (g) => stringWave(g, true),
  "ripple-interference": ripple,
  "cylinder-net": cylinderNet,
  "solid-volume": sections,
  "circular-motion": circular,
  gas,
  moon,
};
export function buildTeachingBench(root, id, p) {
  const update = builders[id](root, p);
  root.userData.update = (state) => update({ time: 0, ...state }) !== false;
  root.userData.update(p);
}

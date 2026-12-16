import * as T from "three";
import {
  graduations,
  ink,
  steel,
  gold,
  teal,
  red,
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
import { finish } from "./WorkshopFinish.js";
import { rollingPoint } from "./motionModels.mjs";
import { natureState } from "./natureModels.mjs";
import { teachingGlassMaterial } from "./TeachingGlass.js";

export function rollingBench(root, p) {
  const r = 0.453 * p.radius,
    h = -0.54,
    start = -pi * r;
  box(root, finish("wood", 0xad7042), 0, -1.23, -0.25, 6.72, 0.4, 1.19);
  box(root, ink, 0, -0.83, 0, 6.65, 0.41, 0.34);
  box(root, finish("brush", steel), 0, h - 0.044, 0, 6.83, 0.088, 0.39);
  graduations(root, Math.ceil((3.3 - start) / 0.0906), (i) => ({
    position: [start + i * 0.0906, -0.641 - (i % 5 ? 0.03 : 0.08), 0.175],
    size: [i % 5 ? 0.01 : 0.022, i % 5 ? 0.06 : 0.16, 0.013],
    major: i % 5 === 0,
  }));
  const wheel = group(root, "rolling-wheel");
  hoop(wheel, ink, 0, 0, 0, 0.924, 0.076);
  hoop(wheel, finish("turned", steel), 0, 0, 0, 0.811, 0.063);
  for (const z of [-0.064, 0.064]) hoop(wheel, teal, 0, 0, z, 0.842, 0.021);
  for (let i = 0; i < 12; i++) {
    const a = (i * pi) / 6;
    const spoke = group(wheel, "spoke");
    spoke.rotation.z = a;
    box(spoke, finish("brush", steel), 0, 0.459, 0, 0.054, 0.617, 0.062);
    cyl(spoke, gold, 0, 0.732, 0, 0.044, 0.08);
  }
  cyl(wheel, teal, 0, 0, 0, 0.189, 0.248).rotation.x = pi / 2;
  cyl(wheel, finish("turned", steel), 0, 0, 0.132, 0.12, 0.06).rotation.x =
    pi / 2;
  const arm = box(wheel, gold, 0, 0, 0.208, 0.062, 1, 0.051);
  const pen = ball(wheel, red, 0, 0, 0.251, 0.12, "pen");
  pen.material.emissive.set(0x9c1d08);
  // LineBasicMaterial is limited to a single pixel in WebGL. Extrude the
  // sampled curve along its analytic normal so the trail survives small screens.
  const segments = 240;
  const trace = line(root, 0xf34a20, segments + 1, "cycloid-trail");
  const trail = root.getObjectByName("cycloid-trail");
  const strip = new T.BufferGeometry();
  const vertices = new T.BufferAttribute(
    new Float32Array((segments + 1) * 6),
    3,
  ).setUsage(T.DynamicDrawUsage);
  strip.setAttribute("position", vertices);
  const indices = [];
  for (let j = 0; j < segments * 2; j += 2)
    indices.push(j, j + 1, j + 2, j + 1, j + 3, j + 2);
  strip.setIndex(indices);
  const inkPath = add(
    trail,
    strip,
    new T.MeshBasicMaterial({
      color: 0xef4215,
      side: T.DoubleSide,
      toneMapped: false,
    }),
  );
  inkPath.frustumCulled = inkPath.castShadow = inkPath.receiveShadow = false;
  const contact = ball(root, teal, 0, h, 0.18, 0.04);
  wheel.scale.setScalar(r);
  // The stylus runs in front of the rail, even for prolate curves.
  arm.position.z = 0.272 / r;
  pen.position.z = 0.32 / r;
  const hub = cyl(wheel, steel, 0, 0, 0.136 / r, 0.065, 0.272 / r);
  hub.rotation.x = pi / 2;
  return (state) => {
    if (state.radius !== p.radius) return false;
    const a = (pi * state.time) / 3;
    wheel.rotation.z = -a;
    wheel.position.set(start + r * a, h + r, 0);
    arm.scale.y = state.ratio + 0.035;
    arm.position.y = -state.ratio / 2;
    pen.position.y = -state.ratio;
    contact.visible = state.guides !== false;
    contact.position.x = wheel.position.x;
    trail.visible = state.trace !== false;
    trace((t, i) => {
      const angle = a * t;
      const q = rollingPoint(r, state.ratio, angle);
      const dx = 1 - state.ratio * Math.cos(angle),
        dy = state.ratio * Math.sin(angle);
      const norm = Math.hypot(dx, dy);
      const nx = norm < 1e-8 ? (angle > pi ? 1 : -1) : -dy / norm,
        ny = norm < 1e-8 ? 0 : dx / norm;
      for (let k = 0; k < 2; k++) {
        const d = k ? 0.024 : -0.024;
        vertices.setXYZ(
          i * 2 + k,
          start + q.x + d * nx,
          h + q.y + d * ny,
          0.32,
        );
      }
      return [start + q.x, h + q.y, 0.32];
    });
    vertices.needsUpdate = true;
  };
}

export function filterBench(root) {
  base(root, 4.75, 2.18);
  const steelMat = finish("brush", steel),
    glass = teachingGlassMaterial();
  function lip(g, y, r, c = 0x609baf, t = 0.016) {
    hoop(g, c, 0, y, 0, r, t).rotation.x = pi / 2;
  }
  function cup(x, y, name) {
    const g = group(root, name);
    g.position.set(x, y, 0);
    const profile = [
      [0, 0],
      [0.542, 0],
      [0.59, 0.02],
      [0.61, 0.095],
      [0.61, 1.24],
      [0.649, 1.272],
      [0.63, 1.294],
      [0.577, 1.244],
      [0.577, 0.119],
      [0.54, 0.085],
      [0, 0.085],
    ];
    add(
      g,
      new T.LatheGeometry(
        profile.map((pt) => new T.Vector2(...pt)),
        64,
      ),
      glass,
    );
    lip(g, 1.273, 0.637);
    lip(g, 0.065, 0.592);
    for (let i = 1; i < 11; i++) {
      const mark = box(
        g,
        ink,
        -0.24,
        0.096 + i * 0.095,
        0.562,
        i % 5 ? 0.081 : 0.175,
        0.013,
        0.012,
      );
      mark.rotation.y = -0.4;
    }
    const fluid = group(g, name + "-liquid");
    fluid.position.y = 0.088;
    const water = clear(0x44b9d9, 0.48);
    cyl(fluid, water, 0, 0.475, 0, 0.571, 0.95);
    lip(fluid, 0.95, 0.557, 0x3799af, 0.011);
    return { g, fluid, water };
  }
  const lower = cup(0, -1.07, "filtrate"),
    source = cup(-1.51, 0.46, "mixture");
  box(root, teal, -1.52, 0.4, 0, 1.35, 0.12, 1.36);
  for (const x of [-2.04, -0.99])
    cyl(root, steelMat, x, -0.365, -0.32, 0.073, 1.41);
  cyl(root, steelMat, 1.27, 0.575, 0, 0.061, 3.29);
  cyl(root, ink, 1.27, -1, 0, 0.186, 0.14);
  {
    const y = 1.25;
    cyl(root, teal, 1.27, y, 0, 0.127, 0.264);
    cyl(root, gold, 1.27, y, 0.149, 0.063, 0.182).rotation.x = pi / 2;
    box(root, steelMat, 0.91, y, 0, 0.683, 0.088, 0.106);
    lip(root, y, 0.595, steelMat, 0.032);
  }
  const funnel = [
    [0.07, 0.075],
    [0.07, 0.78],
    [0.85, 1.62],
    [0.824, 1.62],
    [0.048, 0.79],
    [0.048, 0.075],
  ];
  add(
    root,
    new T.LatheGeometry(
      funnel.map((pt) => new T.Vector2(...pt)),
      72,
    ),
    glass,
  );
  lip(root, 1.62, 0.84);
  lip(root, 0.075, 0.059);
  const paper = finish("paper", 0xfff3d6);
  paper.side = T.DoubleSide;
  paper.transparent = true;
  paper.opacity = 0.66;
  paper.depthWrite = false;
  add(
    root,
    new T.CylinderGeometry(0.756, 0.025, 0.784, 72, 1, true),
    paper,
    0,
    1.226,
    0,
    "paper",
  );
  const stream = beads(root, 9, 0.036, 0x2898ba, "transfer-guide");
  const sediment = beads(root, 20, 0.068, 0x77330f, "sand");
  const dissolved = beads(root, 20, 0.045, gold, "salt");
  root.getObjectByName("salt").material.emissive.set(0xb47000);
  const drops = beads(root, 4, 0.04, 0x248eaf, "droplets");
  const pulse = hoop(lower.g, 0x71c4d9, 0, 0, 0, 1, 0.012);
  pulse.rotation.x = pi / 2;
  return (p) => {
    const { passed: f } = natureState("filtration", p, p.time);
    stream(
      (i) => {
        const t = (p.time * 0.69 + i / 9) % 1;
        return [-1.08 + t * 1.08, 1.78 + 0.38 * Math.sin(t * pi) - 0.23 * t, 0];
      },
      f > 0 && f < 1 && p.guides !== false ? 9 : 0,
    );
    source.fluid.visible = f < 1;
    source.fluid.scale.y = Math.max(1 - f, 0.001);
    source.water.color.set(0x44b9d9).lerp(new T.Color(0xa77b49), p.sand / 22);
    lower.fluid.visible = f > 0;
    lower.fluid.scale.y = Math.max(0.001, f);
    const locate = (i, transferred) => {
      const a = i * 2.4,
        r = 0.405 * Math.sqrt((((i * 7) % 20) + 0.5) / 20);
      return [
        (transferred ? 0 : -1.51) + r * Math.cos(a),
        (transferred ? -0.982 : 0.548) +
          (0.05 + ((i * 17) % 20) * 0.043) * (transferred ? f : 1 - f),
        r * Math.sin(a),
      ];
    };
    sediment((i) => {
      if (i + 0.5 > p.sand * f) return locate(i, false);
      const a = 2.4 * i,
        r = 0.091 * Math.sqrt(i + 0.4);
      return [Math.cos(a) * r, 0.966 + r * 1.026, Math.sin(a) * r];
    }, p.sand);
    dissolved(
      (i) => locate(i, i + 0.5 <= p.salt * f),
      p.guides === false ? 0 : p.salt,
    );
    const level = -0.982 + f * 0.95,
      active = f > 0 && f < 1;
    drops(
      (i) => [0, 0.07 - ((p.time * 1.25 + i / 4) % 1) ** 2 * (0.07 - level), 0],
      active ? 4 : 0,
    );
    pulse.visible = active;
    pulse.position.y = level + 1.082;
    pulse.scale.setScalar(0.055 + 0.434 * ((p.time * 5) % 1));
  };
}

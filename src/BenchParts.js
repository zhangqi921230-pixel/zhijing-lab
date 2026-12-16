import { finish } from "./WorkshopFinish.js";
import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
const ink = 0x243944,
  steel = 0x9daeb7,
  gold = 0xf5af42,
  teal = 0x128678,
  red = 0xdf5439,
  blue = 0x1379ad,
  white = 0xe6e7db,
  pi = Math.PI;
const metal = (c) =>
  c === steel
    ? finish("brush", c)
    : new T.MeshStandardMaterial({
        color: c,
        roughness: 0.32,
        metalness: c === steel ? 0.7 : 0.29,
      });
const clear = (color, opacity) =>
  new T.MeshPhysicalMaterial({
    color,
    opacity,
    transparent: true,
    depthWrite: false,
    roughness: 0.17,
    clearcoat: 0.7,
    side: T.DoubleSide,
  });
function add(parent, geometry, c, x = 0, y = 0, z = 0, name = "") {
  const m = new T.Mesh(geometry, c.isMaterial ? c : metal(c));
  m.position.set(x, y, z);
  m.name = name;
  m.castShadow = m.receiveShadow = !m.material.transparent;
  parent.add(m);
  return m;
}
const box = (g, c, x, y, z, w, h, d, name) =>
  add(
    g,
    new RoundedBoxGeometry(
      w,
      h,
      d,
      2,
      Math.min(0.045, w * 0.12, h * 0.12, d * 0.12),
    ),
    c,
    x,
    y,
    z,
    name,
  );
const cyl = (g, c, x, y, z, r, h, name) =>
  add(g, new T.CylinderGeometry(r, r, h, 48), c, x, y, z, name);
const ball = (g, c, x, y, z, r, name) =>
  add(g, new T.SphereGeometry(r, 32, 20), c, x, y, z, name);
const hoop = (g, c, x, y, z, r, t = 0.025) =>
  add(g, new T.TorusGeometry(r, t, 10, 96), c, x, y, z);
function group(parent, name) {
  const g = new T.Group();
  parent.add(g);
  g.name = name;
  return g;
}
function base(root, w = 6, d = 2.4) {
  box(root, ink, 0, -1.25, 0, w, 0.25, d);
  box(root, finish("brush", 0xb3bfca), 0, -1.1, 0, w - 0.06, 0.055, d - 0.06);
  for (const x of [-w / 2 + 0.24, w / 2 - 0.24])
    for (const z of [-d / 2 + 0.23, d / 2 - 0.23]) {
      cyl(root, ink, x, -1.41, z, 0.115, 0.08);
      cyl(root, steel, x, -1.062, z, 0.064, 0.024);
      add(
        root,
        new T.CylinderGeometry(0.031, 0.031, 0.005, 6),
        ink,
        x,
        -1.048,
        z,
      );
    }
}
function line(g, c, n, name) {
  const geo = new T.BufferGeometry();
  const attr = new T.BufferAttribute(new Float32Array(n * 3), 3).setUsage(
    T.DynamicDrawUsage,
  );
  geo.setAttribute("position", attr);
  const l = new T.Line(geo, new T.LineBasicMaterial({ color: c }));
  l.frustumCulled = false;
  l.name = name;
  g.add(l);
  return (fn) => {
    for (let i = 0; i < n; i++) attr.setXYZ(i, ...fn(i / (n - 1), i));
    attr.needsUpdate = true;
    geo.computeBoundingSphere();
  };
}
function beads(g, n, r, c, name) {
  const m = new T.InstancedMesh(new T.SphereGeometry(r, 12, 8), metal(c), n);
  m.name = name;
  g.add(m);
  m.frustumCulled = false;
  const matrix = new T.Matrix4();
  return (fn, count = n) => {
    m.count = count;
    for (let i = 0; i < count; i++)
      m.setMatrixAt(i, matrix.makeTranslation(...fn(i)));
    m.instanceMatrix.needsUpdate = true;
  };
}
export {
  ink,
  steel,
  gold,
  teal,
  red,
  blue,
  white,
  pi,
  metal,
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
};

// Shared draw call for a scale; avoid a bevelled mesh and shadow per tick.
export function graduations(root, count, layout) {
  const ticks = new T.InstancedMesh(
    new T.BoxGeometry(1, 1, 1),
    new T.MeshStandardMaterial({ roughness: 0.45, metalness: 0.34 }),
    count,
  );
  const tick = new T.Object3D();
  for (let i = 0; i < count; i++) {
    const { position, size, rotation = 0, major } = layout(i);
    tick.position.set(...position);
    tick.scale.set(...size);
    tick.rotation.y = rotation;
    tick.updateMatrix();
    ticks.setMatrixAt(i, tick.matrix);
    ticks.setColorAt(i, new T.Color(major ? gold : steel));
  }
  ticks.name = "scale-marks";
  root.add(ticks);
  return ticks;
}

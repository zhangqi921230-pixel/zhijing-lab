import * as T from "three";
import { finish } from "./WorkshopFinish.js";
import {
  graduations,
  ink,
  steel,
  gold,
  teal,
  pi,
  clear,
  add,
  box,
  cyl,
  ball,
  hoop,
  group,
  base,
} from "./BenchParts.js";
import { prismDisplay, spectrumSize, progressPoint } from "./prismDisplay.mjs";
import { pinholeLayout } from "./opticalGeometryModels.mjs";
import { polarizationState } from "./comparisonLessons.mjs";
import { lightSpots } from "./expansionLessons.mjs";
const v = (...a) => new T.Vector3(...a),
  yAxis = v(0, 1, 0);
const lit = (color) => new T.MeshBasicMaterial({ color, toneMapped: false });
function join(o, a, b) {
  const direction = b.clone().sub(a);
  o.position.lerpVectors(a, b, 0.5);
  o.scale.y = Math.max(1e-6, direction.length());
  if (direction.lengthSq() > 1e-12)
    o.quaternion.setFromUnitVectors(yAxis, direction.normalize());
}
function ray(g, color, name, r = 0.014) {
  const core = cyl(g, lit(color), 0, 0, 0, r, 1, name);
  const halo = cyl(
    core,
    new T.MeshBasicMaterial({
      transparent: true,
      depthWrite: false,
      opacity: 0.15,
      color,
    }),
    0,
    0,
    0,
    2.45 * r,
    1,
  );
  core.castShadow = false;
  return (a, b, t = 1, c = color) => {
    core.visible = t > 0;
    core.material.color.set(c);
    halo.material.color.set(c);
    join(core, a, a.clone().lerp(b, T.MathUtils.clamp(t, 0, 1)));
  };
}
function rail(g) {
  base(g, 6.86, 1.56);
  for (const z of [-0.31, 0.31])
    box(g, finish("brush", steel), 0, -0.987, z, 6.64, 0.149, 0.12);
  box(g, ink, 0, -0.99, 0.722, 6.63, 0.14, 0.046);
  const ticks = new T.InstancedMesh(
    new T.BoxGeometry(1, 1, 1),
    lit(0xffe4b3),
    101,
  );
  for (let i = 0; i <= 100; i++)
    ticks.setMatrixAt(
      i,
      new T.Matrix4()
        .makeScale(i % 10 ? 0.009 : 0.022, i % 10 ? 0.045 : 0.1, 0.009)
        .setPosition((i - 50) * 0.064, -0.965, 0.75),
    );
  g.add(ticks);
}
function foot(g, x, top) {
  const mount = group(g, "optical-mount");
  mount.position.x = x;
  box(mount, ink, 0, -0.846, 0, 0.45, 0.14, 0.91);
  cyl(
    mount,
    finish("brush", steel),
    0,
    (top - 0.79) / 2,
    0,
    0.056,
    top + 0.79,
    "mount-post",
  );
  cyl(mount, teal, 0, -0.58, 0, 0.113, 0.4);
  cyl(mount, finish("turned", gold), 0, -0.386, 0, 0.116, 0.061);
  cyl(mount, steel, 0, -0.59, 0.134, 0.059, 0.16).rotation.x = pi / 2;
  return mount;
}
function projector(g, r) {
  const lamp = group(g, "projector");
  cyl(lamp, ink, 0, -0.31, 0, r, 0.57);
  for (let i = 0; i < 5; i++)
    cyl(
      lamp,
      finish("brush", i === 0 ? gold : steel),
      0,
      -0.062 - 0.08 * i,
      0,
      r + 0.011,
      0.029,
    );
  const lens = cyl(lamp, lit(0xffeda7), 0, 0, 0, r * 0.81, 0.04);
  return { lamp, lens };
}
// A single dynamic ribbon follows the exit points of the sampled wavelengths.
// A missing wavelength at total reflection never gets a vertex in the fan.
function spectralFan(root, convert) {
  const geometry = new T.BufferGeometry();
  const positions = new T.BufferAttribute(
    new Float32Array(spectrumSize * 6),
    3,
  ).setUsage(T.DynamicDrawUsage);
  const colors = new T.BufferAttribute(new Float32Array(spectrumSize * 6), 3);
  geometry.setAttribute("position", positions);
  geometry.setAttribute("color", colors);
  const index = [];
  for (let i = 0; i < spectrumSize - 1; i++) {
    const j = i * 2;
    index.push(j, j + 1, j + 3, j, j + 3, j + 2);
  }
  geometry.setIndex(index);
  const mesh = add(
    root,
    geometry,
    new T.MeshBasicMaterial({
      vertexColors: true,
      side: T.DoubleSide,
      toneMapped: false,
    }),
    0,
    0,
    0,
    "spectrum",
  );
  mesh.castShadow = mesh.receiveShadow = false;
  mesh.frustumCulled = false;
  let previous = 0;
  return (band, t) => {
    mesh.visible = band.length > 1 && t > 0;
    geometry.setDrawRange(0, mesh.visible ? (band.length - 1) * 6 : 0);
    if (!mesh.visible) return;
    band.forEach((r, i) => {
      const a = convert(r.exit),
        b = convert(progressPoint(r.exit, r.tip, t));
      positions.setXYZ(2 * i, a.x, a.y, 0);
      positions.setXYZ(2 * i + 1, b.x, b.y, 0);
      if (previous !== band.length) {
        const c = new T.Color(r.color);
        for (const j of [2 * i, 2 * i + 1]) colors.setXYZ(j, c.r, c.g, c.b);
      }
    });
    if (previous !== band.length) colors.needsUpdate = true;
    previous = band.length;
    positions.needsUpdate = true;
    geometry.computeBoundingSphere();
  };
}
function prism(root) {
  base(root, 6.6, 2.05);
  cyl(root, ink, 0, -0.86, 0, 0.72, 0.43);
  cyl(root, finish("turned", steel), 0, -0.49, 0, 1.86, 0.31);
  cyl(root, ink, 0, -0.296, 0, 1.84, 0.09);
  graduations(root, 72, (i) => {
    const a = (i * pi) / 36;
    return {
      position: [1.717 * Math.sin(a), -0.245, 1.717 * Math.cos(a)],
      size: [0.018, 0.01, i % 6 ? 0.085 : 0.206],
      rotation: a,
      major: i % 6 === 0,
    };
  });
  box(root, finish("brush", 0x445866), 0, -0.141, 0, 3.08, 0.206, 1.32);
  const P = ([x, y]) =>
    v((x - 450) * 0.0082, (110 + 180 * Math.sqrt(3) - y) * 0.0082, 0);
  const shape = new T.Shape();
  shape.moveTo(-1.476, 0);
  shape.lineTo(1.476, 0);
  shape.lineTo(0, 1.476 * Math.sqrt(3));
  shape.closePath();
  const glass = add(
    root,
    new T.ExtrudeGeometry(shape, {
      depth: 1.06,
      bevelSize: 0.021,
      bevelThickness: 0.023,
      bevelSegments: 4,
    }),
    clear(0x68c2db, 0.195),
    0,
    0,
    -0.53,
    "prism-body",
  );
  glass.add(
    new T.LineSegments(
      new T.EdgesGeometry(glass.geometry, 26),
      new T.LineBasicMaterial({ color: 0x358894 }),
    ),
  );
  for (const z of [-0.555, 0.555])
    for (const sign of [-1, 1]) {
      const edge = cyl(root, steel, 0, 0, 0, 0.012, 1);
      join(edge, v(1.48 * sign, 0, z), v(0, 2.56, z));
    }
  const { lamp, lens } = projector(root, 0.163),
    stand = foot(root, -2.7, 0.2);
  stand.position.y = -0.15;
  const fan = spectralFan(root, P);
  const incoming = ray(root, 0xffba34, "incoming", 0.023);
  const rays = Array.from({ length: 5 }, (_, i) => [
    ray(root, gold, "internal-" + i, 0.01),
    ray(root, gold, "outgoing-" + i, 0.013),
  ]);
  const normals = [0, 1].map(() => ray(root, 0x497579, "normal", 0.007));
  return (p) => {
    const { rays: list, band, white, light: color } = prismDisplay(p);
    fan(band, p.time / 2 - 2);
    const a = ((30 - p.angle) * pi) / 180,
      start = P(list[0].entry),
      direction = v(Math.cos(a), -Math.sin(a), 0);
    const origin = start.clone().addScaledVector(direction, -1.73);
    lamp.position.copy(origin);
    lamp.quaternion.setFromUnitVectors(yAxis, direction);
    const holder = origin.clone().addScaledVector(direction, -0.32);
    stand.position.x = holder.x;
    const post = stand.getObjectByName("mount-post");
    post.position.y = (holder.y + 0.15 - 0.79) / 2;
    post.scale.y = (holder.y + 0.15 + 0.79) / 0.99;

    lens.material.color.set(color);
    incoming(origin, start, p.time / 2, color);
    rays.forEach(([inside, out], i) => {
      const q = list[i] || list[0],
        exit = P(q.exit);
      inside(
        start,
        exit,
        list[i] ? p.time / 2 - 1 : 0,
        white ? 0xe2faff : color,
      );
      const show =
        list[i] &&
        (!white ||
          q.tir ||
          band.length <= 1 ||
          i === 0 ||
          i === list.length - 1);
      out(
        exit,
        P(q.tip),
        show ? p.time / 2 - 2 : 0,
        white && !band.length ? color : q.color,
      );
    });
    normals.forEach((fn, i) => {
      const n = v(0.42, i ? 0.242 : -0.242, 0),
        pt = P(i ? list[0].exit : list[0].entry);
      fn(pt.clone().sub(n), pt.clone().add(n), p.guides === false ? 0 : 1);
    });
  };
}
function pinhole(root, p) {
  rail(root);
  const { screen, hole, axis, image, height } = pinholeLayout(p),
    x0 = -screen;
  const mask = new T.Shape();
  mask.moveTo(-0.68, -1.8);
  mask.lineTo(0.68, -1.8);
  mask.lineTo(0.68, 1.12);
  mask.lineTo(-0.68, 1.12);
  mask.closePath();
  const aperture = new T.Path();
  aperture.absarc(0, 0, 0.055, 0, 2 * pi, true);
  mask.holes.push(aperture);
  add(
    root,
    new T.ExtrudeGeometry(mask, { depth: 0.046, bevelEnabled: false }),
    ink,
    hole - 0.023,
    axis,
    0,
    "aperture",
  ).rotation.y = pi / 2;
  for (let k of [-1, 1])
    hoop(root, gold, hole + k * 0.027, axis, 0, 0.078, 0.014).rotation.y =
      pi / 2;
  for (const x of [hole, screen])
    box(root, teal, x, -0.84, 0, 0.26, 0.17, 1.42);
  box(
    root,
    finish("paper", 0xfff3d6),
    screen + 0.04,
    0.33,
    0,
    0.072,
    2.53,
    1.33,
  );
  for (let k of [-1, 1])
    box(root, ink, screen, 0.33, 0.69 * k, 0.13, 2.53, 0.065);
  foot(root, x0, axis);

  const object = group(root, "object");
  object.position.set(x0, axis, 0);
  const stemRadius = Math.min(0.044, height * 0.1);
  cyl(object, teal, 0, height * 0.37, 0, stemRadius, height * 0.74);
  add(
    object,
    new T.ConeGeometry(2.75 * stemRadius, height * 0.27, 32),
    teal,
    0,
    height * 0.865,
    0,
  );
  const half = Math.min(0.085, image * 0.12);
  const arrow = new T.Shape();
  arrow.moveTo(-half, 0);
  arrow.lineTo(half, 0);
  arrow.lineTo(half, -image * 0.69);
  arrow.lineTo(half * 2.45, -image * 0.69);
  arrow.lineTo(0, -image);
  arrow.lineTo(-half * 2.45, -image * 0.69);
  arrow.lineTo(-half, -image * 0.69);
  arrow.closePath();
  const projection = add(
    root,
    new T.ShapeGeometry(arrow),
    lit(0xdb4219),
    screen - 0.006,
    axis,
    0,
    "image",
  );
  projection.rotation.y = -pi / 2;
  projection.castShadow = false;
  const paths = [0, 0.5, 1].map((f, i) => {
    const a = v(x0, axis + height * f, 0),
      b = v(screen, axis - image * f, 0),
      draw = ray(root, [0x437ac3, 0x147f77, 0xe88310][i], "trace-" + i);
    const mark = ball(root, lit(0xffb21a), 0, 0, 0, 0.042);
    return (state) => {
      mark.visible =
        state.selectedPoint == null ||
        state.selectedPoint < 0 ||
        state.selectedPoint === i;
      draw(a, b, mark.visible && state.guides !== false ? 1 : 0);
      mark.position.lerpVectors(a, b, state.time / 6);
    };
  });
  return (state) => {
    if (["height", "screen", "object"].some((k) => state[k] !== p[k]))
      return false;
    paths.forEach((f) => f(state));
  };
}
function polarization(root) {
  rail(root);
  const { lamp } = projector(root, 0.36);
  lamp.position.set(-2.55, 0.54, 0);
  lamp.rotation.z = -pi / 2;
  foot(root, -2.85, 0.24);
  const filters = [-1.68, 0, 1.68].map((x, i) => {
    const holder = foot(root, x, -0.24);
    const frame = group(holder, "polarizer-" + i);
    frame.position.y = 0.54;
    const disc = cyl(frame, clear(0x214f65, 0.46), 0, 0, 0, 0.707, 0.027);
    disc.rotation.z = pi / 2;
    for (const [radius, c, t] of [
      [0.782, ink, 0.074],
      [0.704, steel, 0.024],
      [0.817, gold, 0.013],
    ]) {
      hoop(frame, c, 0, 0, 0, radius, t).rotation.y = pi / 2;
    }
    const axis = box(frame, lit(0xffbb35), 0, 0, 0, 0.059, 1.53, 0.061);
    for (const k of [-1, 1]) ball(frame, gold, 0, k * 0.74, 0, 0.06);
    return { frame, holder, axis };
  });
  foot(root, 2.78, -0.25);
  box(root, ink, 2.78, 0.54, 0, 0.11, 1.63, 1.56);
  const spot = cyl(
    root,
    lit(0xffffcc),
    2.78,
    0.54,
    0,
    0.56,
    0.13,
    "transmission",
  );
  spot.rotation.z = pi / 2;
  const beams = [-2.55, -1.68, 0, 1.68].map((x, i) => {
    const end = [-1.68, 0, 1.68, 2.71][i];
    const light = cyl(
      root,
      new T.MeshBasicMaterial({
        color: 0xffcc4f,
        transparent: true,
        depthWrite: false,
      }),
      (x + end) / 2,
      0.54,
      0,
      0.205,
      end - x,
    );
    light.rotation.z = pi / 2;
    const marker = ball(root, lit(0xffffff), 0, 0.54, 0, 0.073);
    return (level, t) => {
      marker.visible = light.visible = level > 0;
      light.material.opacity = 0.59 * level;
      marker.position.x = x + (end - x) * (t % 1);
      marker.material.color.setRGB(level, level * 0.75, level * 0.11);
    };
  });
  return (p) => {
    const q = polarizationState(p);
    filters.forEach(({ holder, frame, axis }, i) => {
      axis.visible = p.guides !== false;
      holder.visible = i !== 1 || !!p.insert;
      frame.rotation.x = ([0, p.middle, p.angle][i] * pi) / 180;
    });
    beams.forEach((fn, i) =>
      fn([1, q.first, q.middle, q.output][i], p.time * 0.42),
    );
    spot.material.color.setRGB(q.output, q.output * 0.82, q.output * 0.31);
  };
}
function additive(root) {
  base(root, 6.85, 3.66);
  box(root, ink, 0, 0.77, -1.164, 6.7, 3.73, 0.17);
  const uniforms = { spots: { value: [v(), v(), v()] } };
  const screen = new T.ShaderMaterial({
    uniforms,
    vertexShader:
      "varying vec2 pos; void main(){pos=vec2(32.+836.*uv.x,77.+486.*(1.-uv.y));gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader: `
 varying vec2 pos;
 uniform vec3 spots[3];
 void main(){
 vec3 rgb=vec3(0.);
 for(int i=0;i<3;i++){
 float d=distance(pos,spots[i].xy);
 float w=max(.5,fwidth(d)*.5);
 rgb[i]=spots[i].z*(1.-smoothstep(130.-w,130.+w,d));
 }
 gl_FragColor=vec4(rgb,1.);
 #include <colorspace_fragment>
 }`,
  });
  add(
    root,
    new T.PlaneGeometry(6.27, 3.645),
    screen,
    0,
    0.78,
    -1.07,
    "rgb-screen",
  );
  const lights = [-2.22, 2.22, 0].map((x, i) => {
    const origin = v(x, -0.59, 1.37);
    cyl(root, finish("brush", steel), x, -0.921, 1.37, 0.16, 0.31);
    const { lamp, lens } = projector(root, 0.203);
    const color = [0xff0000, 0x00ff00, 0x0000ff][i];
    const cone = add(
      root,
      new T.CylinderGeometry(1, 0.156, 1, 48, 1, true),
      new T.MeshBasicMaterial({
        color,
        transparent: true,
        opacity: 0.08,
        side: T.DoubleSide,
        depthWrite: false,
      }),
      0,
      0,
      0,
      "cone-" + i,
    );
    return ([u, w], level, guides) => {
      uniforms.spots.value[i].set(u, w, level);
      const end = v((u - 450) * 0.0075, 0.78 + (320 - w) * 0.0075, -1.066);
      const n = end.clone().sub(origin).normalize();
      lamp.position.copy(origin).addScaledVector(n, 0.295);
      lamp.quaternion.setFromUnitVectors(yAxis, n);
      lens.material.color.set(color).multiplyScalar(level);
      cone.visible = guides !== false && level > 0;
      cone.material.opacity = level * 0.085;
      const pos = cone.geometry.attributes.position;
      for (let j = 0; j < pos.count; j++) {
        const theta = (2 * pi * (j % 49)) / 48;
        const tip =
          j < 49
            ? v(0.975 * Math.sin(theta), 0.975 * Math.cos(theta), 0).add(end)
            : v(0.156 * Math.sin(theta), 0, -0.156 * Math.cos(theta))
                .applyQuaternion(lamp.quaternion)
                .add(lamp.position);
        pos.setXYZ(j, tip.x, tip.y, tip.z);
      }
      pos.needsUpdate = true;
      cone.geometry.computeBoundingSphere();
    };
  });
  return (p) =>
    lightSpots(p.time).forEach((pt, i) =>
      lights[i](
        pt,
        [p.red, p.green, p.blue][i] / 100,
        p.guides !== false && !["front", "detail"].includes(p.displayView),
      ),
    );
}
export const opticalBenches = {
  prism,
  pinhole,
  polarization,
  "additive-light": additive,
};

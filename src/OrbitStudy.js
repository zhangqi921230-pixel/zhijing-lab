import { Spherical, Vector3, MathUtils } from "three";

export function moveOrbit(camera, controls, action) {
  const offset = camera.position.clone().sub(controls.target);
  const orbit = new Spherical().setFromVector3(offset);
  const step = Math.PI / 18;
  if (action === "left") orbit.theta -= step;
  if (action === "right") orbit.theta += step;
  if (action === "up") orbit.phi -= step;
  if (action === "down") orbit.phi += step;
  if (action === "in") orbit.radius /= 1.2;
  if (action === "out") orbit.radius *= 1.2;
  orbit.phi = MathUtils.clamp(orbit.phi, 0.002, Math.PI - 0.002);
  orbit.radius = MathUtils.clamp(
    orbit.radius,
    controls.minDistance,
    controls.maxDistance,
  );
  camera.position.copy(controls.target).add(offset.setFromSpherical(orbit));
  controls.update();
}
export function bindOrbitKeys(canvas, run) {
  const keys = {
    ArrowLeft: "left",
    ArrowRight: "right",
    ArrowUp: "up",
    ArrowDown: "down",
    "+": "in",
    "=": "in",
    "-": "out",
    _: "out",
    Home: "reset",
  };
  const handler = (event) => {
    if (
      event.ctrlKey ||
      event.metaKey ||
      event.altKey ||
      !Object.hasOwn(keys, event.key)
    )
      return;
    event.preventDefault();
    event.stopPropagation();
    run(keys[event.key]);
  };
  canvas.tabIndex = 0;
  canvas.addEventListener("keydown", handler);
  return () => canvas.removeEventListener("keydown", handler);
}
export function inspectSurface(camera, controls, point) {
  const direction = new Vector3().subVectors(camera.position, point);
  if (direction.length() < 0.1) return;
  const radius = Math.min(
    controls.maxDistance,
    Math.max(0.32, direction.length() * 0.56),
  );
  controls.minDistance = Math.min(controls.minDistance, radius * 0.55);
  controls.target.copy(point);
  camera.position.copy(point).add(direction.setLength(radius));
  controls.update();
}
export function fitOrbitFov(id, aspect, base) {
  const radius = { seasons: 4.15, daynight: 2.18, molecule: 2.45 }[id];
  if (!radius) return base;
  const half = Math.asin(radius / (id === "molecule" ? 9.8 : 10.85));
  return Math.max(
    base,
    MathUtils.radToDeg(2 * Math.atan(Math.tan(half) / Math.min(1, aspect))),
  );
}

import { expect, it } from "vitest";
import * as T from "three";
import { buildScene } from "../src/ThreeScene.jsx";
import { solar } from "../src/models.mjs";
import { moveOrbit, inspectSurface, fitOrbitFov } from "../src/OrbitStudy.js";
it("centers a picked surface and preserves the orbit radius while turning", () => {
  const camera = new T.PerspectiveCamera(45, 1, 0.1, 100);
  camera.position.set(5, 3, 6);
  const c = {
    target: new T.Vector3(),
    minDistance: 4,
    maxDistance: 15,
    update() {
      camera.lookAt(this.target);
      camera.updateMatrixWorld();
    },
  };
  const point = new T.Vector3(2, 1, -1);
  inspectSurface(camera, c, point);
  const distance = camera.position.distanceTo(point);
  moveOrbit(camera, c, "left");
  expect(camera.position.distanceTo(point)).toBeCloseTo(distance);
  const projected = point.clone().project(camera);
  expect(projected.x).toBeCloseTo(0);
  expect(projected.y).toBeCloseTo(0);
  for (let i = 0; i < 24; i++) moveOrbit(camera, c, "in");
  expect(camera.position.distanceTo(point)).toBeCloseTo(c.minDistance);
});
it("fits the annual orbit on portrait screens", () => {
  const half = T.MathUtils.degToRad(fitOrbitFov("seasons", 0.58, 36)) / 2;
  expect(Math.atan(0.58 * Math.tan(half))).toBeGreaterThan(
    Math.asin(4.08 / 11),
  );
});
it("keeps the terminator and latitude consistent with solar declination", () => {
  const root = new T.Group();
  buildScene(root, "seasons", { day: 0, lat: 0 });
  const sun = root.getObjectByName("parallel-sun"),
    edge = root.getObjectByName("terminator"),
    path = root.getObjectByName("latitude-path");
  expect(sun.isDirectionalLight).toBe(true);
  for (const day of [0, 42, 91, 182, 274, 365]) {
    root.userData.update({ day, lat: 42 });
    root.updateMatrixWorld(true);
    const dir = sun.position.clone().sub(sun.target.position).normalize();
    const axis = new T.Vector3(0, 1, 0).transformDirection(path.matrixWorld);
    expect(T.MathUtils.radToDeg(Math.asin(axis.dot(dir)))).toBeCloseTo(
      solar(day, 42).decl,
    );
    expect(
      Math.abs(
        new T.Vector3(0, 1, 0).transformDirection(edge.matrixWorld).dot(dir),
      ),
    ).toBeCloseTo(1);
  }
});

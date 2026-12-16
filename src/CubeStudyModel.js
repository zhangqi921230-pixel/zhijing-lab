import * as THREE from "three";
import { cubeStudy } from "./cubeStudy.mjs";
export function addCubeStudy(root, faces, creases) {
  const grids = faces.map(({ mesh }) => {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute(
      "position",
      new THREE.BufferAttribute(new Float32Array(120), 3),
    );
    const grid = new THREE.LineSegments(
      geometry,
      new THREE.LineBasicMaterial({ color: "#426b58" }),
    );
    grid.name = "face-area-grid";
    mesh.add(grid);
    return grid;
  });
  let volume, blocks, floorGrid, lastN;
  const transform = new THREE.Object3D();
  const layerColors = [
    "#7aa899",
    "#b8bd83",
    "#d3b87b",
    "#a7bfca",
    "#aeabbf",
    "#d1a990",
  ];
  return (next) => {
    const q = cubeStudy(next),
      mode = next.detail ?? 0;
    if (mode === 2 && !volume) {
      volume = new THREE.Group();
      volume.name = "cube-volume-study";
      blocks = new THREE.InstancedMesh(
        new THREE.BoxGeometry(1, 1, 1),
        new THREE.MeshStandardMaterial({ roughness: 0.83, metalness: 0 }),
        216,
      );
      blocks.name = "cube-volume-cells";
      blocks.castShadow = true;
      blocks.receiveShadow = true;
      blocks.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      blocks.frustumCulled = false;
      volume.add(blocks);
      // Model the twelve frame rods so the silhouette survives subpixel antialiasing.
      const frame = new THREE.InstancedMesh(
        new THREE.CylinderGeometry(0.013, 0.013, 2.015, 10),
        new THREE.MeshStandardMaterial({
          color: "#345b59",
          roughness: 0.48,
          metalness: 0.34,
        }),
        12,
      );
      frame.name = "cube-volume-frame";
      const rod = new THREE.Object3D();
      let j = 0;
      for (const a of [-1, 1])
        for (const b of [-1, 1]) {
          for (const [x, y, z, rx, rz] of [
            [a, 1, b, 0, 0],
            [0, 1 + a, b, 0, Math.PI / 2],
            [a, 1 + b, 0, Math.PI / 2, 0],
          ]) {
            rod.position.set(x, y, z);
            rod.rotation.set(rx, 0, rz);
            rod.updateMatrix();
            frame.setMatrixAt(j++, rod.matrix);
          }
        }
      volume.add(frame);
      floorGrid = new THREE.LineSegments(
        new THREE.BufferGeometry(),
        new THREE.LineBasicMaterial({ color: "#477278" }),
      );
      floorGrid.name = "cube-floor-divisions";
      volume.add(floorGrid);
      root.add(volume);
    }
    faces.forEach(({ mesh }) => {
      mesh.visible = mode !== 2;
    });
    creases.forEach((line) => {
      line.visible = mode !== 2;
    });
    grids.forEach((grid) => {
      grid.visible = mode === 1;
    });
    if (volume) volume.visible = mode === 2;
    if (lastN !== q.n) {
      for (const grid of grids) {
        const a = grid.geometry.attributes.position.array;
        let at = 0;
        for (const y of [-0.017, 0.017])
          for (let i = 1; i < q.n; i++) {
            const u = -1 + (2 * i) / q.n;
            for (const v of [u, y, -0.99, u, y, 0.99, -0.99, y, u, 0.99, y, u])
              a[at++] = v;
          }
        grid.geometry.setDrawRange(0, at / 3);
        grid.geometry.attributes.position.needsUpdate = true;
      }
      lastN = q.n;
    }
    if (blocks && blocks.userData.divisions !== q.n) {
      const s = 2 / q.n;
      const lines = [];
      for (let i = 1; i < q.n; i++) {
        const u = -1 + s * i;
        lines.push(u, 0, -1, u, 0, 1, -1, 0, u, 1, 0, u);
      }
      floorGrid.geometry.dispose();
      floorGrid.geometry = new THREE.BufferGeometry();
      floorGrid.geometry.setAttribute(
        "position",
        new THREE.Float32BufferAttribute(lines, 3),
      );
      for (let layer = 0; layer < q.n; layer++)
        for (let z = 0; z < q.n; z++)
          for (let x = 0; x < q.n; x++) {
            const index = layer * q.n * q.n + z * q.n + x;
            transform.position.set(
              -1 + s * (x + 0.5),
              s * (layer + 0.5),
              -1 + s * (z + 0.5),
            );
            transform.scale.setScalar(s * 0.95);
            transform.updateMatrix();
            blocks.setMatrixAt(index, transform.matrix);
            blocks.setColorAt(index, new THREE.Color(layerColors[layer]));
          }
      blocks.instanceMatrix.needsUpdate = true;
      blocks.instanceColor.needsUpdate = true;
      blocks.userData.divisions = q.n;
    }
    if (blocks) blocks.count = q.count;
  };
}

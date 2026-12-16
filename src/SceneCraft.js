import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { addLaboratorySoftboxes } from "./LaboratorySoftboxes.js";
import { laboratorySurface } from "./LaboratorySurface.js";

const textures = new Map();
export function surfaceTexture(kind, label = "") {
  if (typeof document === "undefined") return null;
  const key = kind + label;
  if (textures.has(key)) return textures.get(key);
  const c = document.createElement("canvas");
  c.width = c.height = 512;
  const ctx = c.getContext("2d");
  ctx.fillStyle = kind === "rock" ? "#a9a397" : "#f4efdf";
  ctx.fillRect(0, 0, 512, 512);
  let seed = 29;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 26000; i++) {
    const a = random() * (kind === "rock" ? 0.24 : 0.11);
    ctx.fillStyle = `rgba(45,39,25,${a})`;
    ctx.fillRect(
      random() * 512,
      random() * 512,
      1 + random() * 3,
      1 + random() * 2,
    );
  }
  if (kind === "rock") {
    // Multiscale mineral flecks and sparse veins, wrapped at tile boundaries.
    for (let i = 0; i < 2400; i++) {
      const x = random() * 512,
        y = random() * 512,
        r = 0.4 + random() ** 3 * 4;
      ctx.fillStyle =
        random() > 0.55 ? "rgba(237,226,204,.22)" : "rgba(45,35,25,.18)";
      ctx.beginPath();
      ctx.moveTo(x - r, y);
      ctx.lineTo(x, y - r * 0.86);
      ctx.lineTo(x + r, y - r * 0.36);
      ctx.lineTo(x + r * 0.2, y + r * 0.7);
      ctx.closePath();
      ctx.fill();
    }
    for (let i = 0; i < 21; i++) {
      const y = (i * 512) / 21,
        phase = random() * Math.PI * 2;
      ctx.beginPath();
      for (let x = 0; x <= 512; x += 2) {
        const t = (x * Math.PI) / 256;
        ctx.lineTo(
          x,
          y +
            Math.sin(t * 2 + phase) * 3 +
            Math.cos(t * 9 + phase) * 1.5 +
            random() * 0.75,
        );
      }
      ctx.strokeStyle = i % 3 ? "rgba(234,227,204,.14)" : "rgba(49,36,27,.21)";
      ctx.lineWidth = 0.6 + random() * 2;
      ctx.stroke();
    }
  }
  if (kind === "paper") {
    ctx.strokeStyle = "#45555255";
    ctx.lineWidth = 2;
    ctx.setLineDash([7, 7]);
    ctx.strokeRect(18, 18, 476, 476);
    ctx.fillStyle = "#183d36";
    ctx.textAlign = "center";
    ctx.font = "bold 166px Georgia";
    ctx.fillText(label, 256, 310);
    ctx.font = "20px sans-serif";
    ctx.fillStyle = "#183d3688";
    ctx.fillText("知 境 · 几 何", 256, 450);
  }
  const texture = new THREE.CanvasTexture(c);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  textures.set(key, texture);
  return texture;
}

export function addStudio(scene, renderer, id) {
  const cosmic = ["seasons", "daynight", "moon"].includes(id);
  const glassLab = ["dilution", "solubility", "acid", "precipitation"].includes(
    id,
  );
  const dark =
    cosmic ||
    [
      "contour",
      "water",
      "volcano",
      "earthquake",
      "plates",
      "microscope",
      "lens",
    ].includes(id);
  scene.background = new THREE.Color(
    id === "conics"
      ? "#f5f3ed"
      : id === "molecule"
        ? "#080e14"
        : glassLab
          ? "#24343b"
          : dark
            ? cosmic
              ? "#071422"
              : "#0b1723"
            : "#e9eee8",
  );
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = id === "contour" ? 0.72 : 0.95;
  if (id === "cell") {
    scene.background = new THREE.Color("#060e10");
    const generator = new THREE.PMREMGenerator(renderer);
    const room = new RoomEnvironment();
    const environment = generator.fromScene(room, 0.04);
    scene.environment = environment.texture;
    scene.environmentIntensity = 0.25;
    room.dispose();
    generator.dispose();
    const rim = new THREE.DirectionalLight("#83c9c5", 2.1);
    rim.position.set(-4, 2, -5);
    scene.add(rim);
    return () => environment.dispose();
  }
  let target;
  if (!cosmic) {
    const generator = new THREE.PMREMGenerator(renderer);
    const room = new RoomEnvironment();
    if (
      glassLab ||
      [
        "microscope",
        "lens",
        "ohm",
        "incline",
        "capacitor",
        "gear-drive",
        "filtration",
        "prism",
        "pinhole",
        "additive-light",
        "polarization",
        "cycloid",
        "pulley",
        "lever",
        "hydraulic",
        "gas",
        "communicating",
        "buoyancy-lift",
        "buoyancy",
        "solid-volume",
        "ripple-interference",
        "standing",
        "waves",
      ].includes(id)
    )
      addLaboratorySoftboxes(room);
    target = generator.fromScene(room, glassLab ? 0.02 : 0.04);
    scene.environment = target.texture;
    scene.environmentIntensity =
      id === "contour"
        ? 0.13
        : id === "biodiversity"
          ? 0.22
          : id === "solubility"
            ? 0.28
            : 0.45;
    room.dispose();
    generator.dispose();
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(200, 200),
      new THREE.MeshStandardMaterial({
        color:
          id === "conics"
            ? "#f5f3ed"
            : glassLab
              ? "#26383d"
              : dark
                ? "#101e2b"
                : "#e4e7dd",
        roughness: 0.85,
      }),
    );
    floor.rotation.x = -Math.PI / 2;
    floor.name = "studio-floor";
    floor.position.y = ["volcano", "earthquake", "plates"].includes(id)
      ? -2.6
      : id === "contour"
        ? -3.6
        : id === "cube"
          ? -0.76
          : id === "ohm"
            ? -3.7
            : -1.45;
    if (id === "photosynthesis") floor.position.y = -0.99;
    if (id === "earthquake") floor.position.y = -1.75;
    if (id === "volcano") floor.position.y = -1.64;
    if (id === "solids") floor.position.y = -1.23;
    if (id === "incline") floor.position.y = -1.25;
    floor.receiveShadow = true;
    if (id === "ohm") {
      const texture = laboratorySurface("floor");
      floor.material.map = texture;
      floor.material.color.set("#ffffff");
      floor.userData.ownedTexture = texture;
    }
    if (id !== "molecule") scene.add(floor);
    else {
      floor.geometry.dispose();
      floor.material.dispose();
    }
    const grid = new THREE.GridHelper(
      30,
      60,
      dark ? "#314354" : "#bccac2",
      dark ? "#233342" : "#d1d9d0",
    );
    grid.position.y = floor.position.y + 0.003;
    grid.name = "studio-grid";
    grid.material.transparent = true;
    grid.material.opacity = id === "conics" ? 0.16 : 0.22;
    if (
      !glassLab &&
      ![
        "contour",
        "water",
        "microscope",
        "lens",
        "molecule",
        "biodiversity",
        "ohm",
      ].includes(id)
    )
      scene.add(grid);
    else {
      grid.geometry.dispose();
      grid.material.dispose();
    }
    scene.fog = new THREE.Fog(scene.background, 18, 45);
    const rim = new THREE.DirectionalLight(
      "#bddcfa",
      id === "contour" ? 0.35 : id === "biodiversity" ? 0.45 : 1,
    );
    rim.position.set(-6, 5, -7);
    if (
      [
        "lever",
        "buoyancy",
        "buoyancy-lift",
        "hydraulic",
        "pulley",
        "solids",
        "solid-volume",
        "communicating",
        "gas",
        "gear-drive",
        "incline",
        "ripple-interference",
        "molecule",
      ].includes(id)
    ) {
      rim.intensity = 1.72;
      rim.position.set(-4, 3, -5);
      scene.environmentIntensity = 0.36;
    }
    scene.add(rim);
  } else {
    const positions = [],
      colors = [];
    let seed = 53;
    const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 4400; i++) {
      const a = rand() * Math.PI * 2,
        y = 1 - rand() * 2,
        s = Math.sqrt(1 - y * y);
      const light = 0.05 + rand() ** 4;
      colors.push(light * 0.74, light * 0.84, light);
      positions.push(42 * Math.cos(a) * s, 42 * y, 42 * Math.sin(a) * s);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute(
      "position",
      new THREE.Float32BufferAttribute(positions, 3),
    );
    geo.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
    scene.add(
      new THREE.Points(
        geo,
        new THREE.PointsMaterial({
          vertexColors: true,
          toneMapped: false,
          size: 0.104,
          transparent: true,
          opacity: 0.7,
        }),
      ),
    );
  }
  return () => target?.dispose();
}

export { buildTerrainEcology as terrainDetails } from "./TerrainEcology.js";

export function atmosphere(parent, r) {
  // Rim-only glow: no bright transparent shell across the night hemisphere.
  const shell = new THREE.Mesh(
    new THREE.SphereGeometry(r * 1.025, 64, 48),
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.BackSide,
      uniforms: {},
      vertexShader: `varying vec3 n; varying vec3 v; void main(){vec4 p=modelViewMatrix*vec4(position,1.); n=normalize(normalMatrix*normal);v=normalize(-p.xyz);gl_Position=projectionMatrix*p;}`,
      fragmentShader: `varying vec3 n; varying vec3 v; void main(){float a=pow(1.-abs(dot(normalize(n),normalize(v))),3.);gl_FragColor=vec4(.18,.52,.9,a*.55);}`,
    }),
  );
  parent.add(shell);
  return shell;
}

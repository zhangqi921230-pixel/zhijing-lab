import DetailLens, { publishDetail } from "./DetailLens.jsx";
import { bindOrbitKeys, moveOrbit } from "./OrbitStudy.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { addLaboratorySoftboxes } from "./LaboratorySoftboxes.js";
import React, { useEffect, useRef, useState } from "react";
import * as T from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { useTheme } from "./Theme.jsx";
import { buildChemistryApparatus } from "./ChemistryApparatus.js";
import {
  chemistryOverview,
  chemistryCloseups,
  chemistryDetails,
} from "./chemistryViews.mjs";
export default function Chemistry3D({
  id,
  p,
  time,
  running,
  labels,
  onFallback,
}) {
  const host = useRef(),
    engine = useRef(),
    latest = useRef({ p, time, running, labels }),
    { theme } = useTheme();
  const [focusNote, showNote] = useState("");
  const [error, setError] = useState(false),
    [annotations, setAnnotations] = useState([]);
  latest.current = { p, time, running, labels };
  useEffect(() => {
    setError(false);
    let renderer;
    try {
      renderer = new T.WebGLRenderer({
        antialias: true,
        alpha: false,
        powerPreference: "low-power",
      });
    } catch {
      setError(true);
      return;
    }
    renderer.setPixelRatio(
      Math.min(
        Math.max(
          window.devicePixelRatio || 1,
          window.innerWidth < 550 ? 1.6 : 1,
        ),
        1.75,
      ),
    );
    renderer.setClearColor(
      theme === "dark" ? "#10191e" : id === "flame" ? "#263947" : "#b5c6cc",
    );
    renderer.outputColorSpace = T.SRGBColorSpace;
    renderer.toneMapping = T.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.92;
    const scene = new T.Scene(),
      camera = new T.PerspectiveCamera(38, 1, 0.1, 60);
    camera.position.set(5, 4.5, 7);
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 1.35, 0);
    controls.enableDamping = false;
    controls.minDistance = 4.5;
    controls.maxDistance = 14;
    controls.maxPolarAngle = Math.PI * 0.49;
    controls.enablePan = false;
    scene.add(new T.HemisphereLight("#f0f8ff", "#657366", 1.3));
    const key = new T.DirectionalLight("#fff1d8", 2.25);
    key.position.set(-3, 7, 5);
    scene.add(key);
    const rim = new T.DirectionalLight("#b5dcff", 1.8);
    rim.position.set(4, 3, -4);
    scene.add(rim);
    const model = buildChemistryApparatus(id);
    model.setTheme(theme === "dark");
    scene.add(model.root);
    const room = new RoomEnvironment();
    addLaboratorySoftboxes(room);
    const generator = new T.PMREMGenerator(renderer),
      environment = generator.fromScene(room, 0.025);
    room.dispose();
    generator.dispose();
    scene.environment = environment.texture;
    scene.environmentIntensity = 0.35;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = T.PCFSoftShadowMap;
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.normalBias = 0.009;
    key.shadow.bias = -0.00015;
    model.base.receiveShadow = true;
    model.root.traverse((o) => {
      if (
        o.isMesh &&
        o !== model.base &&
        !o.material.transparent &&
        !o.isInstancedMesh
      )
        o.castShadow = true;
    });
    setAnnotations(model.labels);
    const canvas = renderer.domElement;
    canvas.dataset.lesson = id;
    canvas.setAttribute(
      "aria-label",
      "可旋转的三维化学器材，拖动或方向键旋转，滚轮或加减键缩放，Home复位",
    );
    canvas.setAttribute("role", "img");
    canvas.tabIndex = 0;
    host.current.prepend(canvas);
    let frame = 0,
      visible = true,
      disposed = false,
      renderedState;
    const pos = new T.Vector3();
    function draw() {
      frame = 0;
      if (disposed || !visible || document.hidden) return;
      const state = latest.current;
      if (
        !renderedState ||
        renderedState.p !== state.p ||
        renderedState.time !== state.time ||
        renderedState.running !== state.running
      ) {
        model.update(state.p, state.time, state.running);
        renderedState = state;
      }
      controls.update();
      renderer.render(scene, camera);
      publishDetail(renderer.domElement);
      if (import.meta.env.DEV && window.parent !== window)
        window.dispatchEvent(new Event("paint-study"));
      renderer.domElement.dataset.renderFrames = String(
        renderer.info.render.frame,
      );
      const width = host.current.clientWidth,
        height = host.current.clientHeight;
      const occupied = [];
      const leaders = host.current.querySelectorAll(".chem-leader");
      host.current.querySelectorAll(".chem-3d-label").forEach((el, i) => {
        const l = model.labels[i];
        const leader = leaders[i];
        if (leader) leader.style.display = "none";
        if (!l) return;
        pos.set(...l.pos).project(camera);

        el.style.display =
          state.labels &&
          l.visible !== false &&
          pos.z > -1 &&
          pos.z < 1 &&
          Math.abs(pos.x) < 1 &&
          Math.abs(pos.y) < 1
            ? ""
            : "none";
        if (el.style.display === "none") return;
        const w = el.offsetWidth,
          h = el.offsetHeight;
        const scale = Math.min(1, width / 550);
        const ax = (pos.x * 0.5 + 0.5) * width,
          ay = (0.5 - pos.y * 0.5) * height;
        const right =
          (l.offset?.[0] ?? 0) > 0 || (!l.offset?.[0] && pos.x >= 0);
        const x =
          width < 540
            ? right
              ? width - w - 6
              : 6
            : T.MathUtils.clamp(
                ax +
                  (right ? 1 : -1) *
                    Math.max(55, Math.abs(l.offset?.[0] ?? 0)) -
                  (right ? 0 : w),
                5,
                width - w - 5,
              );
        const y = T.MathUtils.clamp(
          ay + (l.offset?.[1] ?? 0) * scale - h / 2,
          4,
          height - h - 4,
        );
        const top = [0, 1, -1, 2, -2, 3, -3]
          .map((i) => y + i * (h + 4))
          .find(
            (t) =>
              t >= 3 &&
              t + h <= height - 3 &&
              !occupied.some(
                (b) =>
                  x < b.right + 3 &&
                  x + w > b.x - 3 &&
                  t < b.bottom + 3 &&
                  t + h > b.top - 3,
              ),
          );
        if (top === undefined) {
          el.style.display = "none";
          return;
        }
        if (leader) {
          leader.style.display = "";
          const dx = T.MathUtils.clamp(ax, x + 4, x + w - 4),
            dy = top + h * 0.5;
          leader.setAttribute("d", "M" + ax + " " + ay + "L" + dx + " " + dy);
        }
        occupied.push({ x, top, right: x + w, bottom: top + h });
        el.style.transform = `translate(${x}px,${top}px)`;
      });
    }
    const invalidate = () => {
      if (!frame && !disposed && visible && !document.hidden)
        frame = requestAnimationFrame(draw);
    };
    const resize = new ResizeObserver(() => {
      if (!host.current) return;
      const w = host.current.clientWidth,
        h = host.current.clientHeight;
      if (w && h) {
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.fov = T.MathUtils.radToDeg(
          2 *
            Math.atan(
              Math.tan(T.MathUtils.degToRad(19)) *
                Math.max(1, 1.23 / camera.aspect),
            ),
        );
        camera.updateProjectionMatrix();
        invalidate();
      }
    });
    resize.observe(host.current);
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      invalidate();
    });
    observer.observe(host.current);
    const visibility = () => invalidate();
    document.addEventListener("visibilitychange", visibility);
    controls.addEventListener("change", invalidate);
    const lost = (e) => {
      e.preventDefault();
      setError(true);
    };
    canvas.addEventListener("webglcontextlost", lost);
    engine.current = {
      invalidate,
      camera,
      renderer,
      model,
      reset() {
        this.focus(chemistryOverview);
      },
      focus(view) {
        visible = true;
        camera.position.set(...view.position);
        controls.target.set(...view.target);
        controls.minDistance = view.minDistance;
        controls.update();
        invalidate();
      },
      move(action) {
        if (action === "reset") return this.reset();
        visible = true;
        moveOrbit(camera, controls, action);
        invalidate();
      },
    };
    const unbind = bindOrbitKeys(canvas, (action) =>
      engine.current?.move(action),
    );
    invalidate();
    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      resize.disconnect();
      observer.disconnect();
      document.removeEventListener("visibilitychange", visibility);
      controls.dispose();
      canvas.removeEventListener("webglcontextlost", lost);
      unbind();
      key.shadow.dispose();
      environment.dispose();
      model.dispose();
      renderer.dispose();
      canvas.remove();
      engine.current = null;
    };
  }, [id]);
  useEffect(() => {
    const e = engine.current;
    if (e) {
      e.renderer.setClearColor(
        theme === "dark" ? "#10191e" : id === "flame" ? "#263947" : "#b5c6cc",
      );
      e.model.setTheme(theme === "dark");
      e.invalidate();
    }
  }, [theme]);
  useEffect(
    () => engine.current?.invalidate(),
    [p, time, running, labels, annotations],
  );
  return (
    <div className="chem-study">
      <div className="chem-3d" ref={host}>
        <svg className="chem-leaders" aria-hidden="true">
          {annotations.map((_, i) => (
            <path className="chem-leader" key={i} />
          ))}
        </svg>
        {annotations.map((l, i) => (
          <span key={i} className="chem-3d-label" aria-hidden={!labels}>
            {l.text}
          </span>
        ))}
      </div>
      <DetailLens {...{ id, host, engine }} />
      <div className="chem-3d-tools">
        <button
          aria-label="放大器材"
          onClick={() => engine.current?.move("in")}
        >
          ＋
        </button>
        <button
          aria-label="缩小器材"
          onClick={() => engine.current?.move("out")}
        >
          −
        </button>
        {[
          ["left", "向左旋转", "←"],
          ["right", "向右旋转", "→"],
          ["up", "提高视点", "↑"],
          ["down", "降低视点", "↓"],
        ].map(([action, name, icon]) => (
          <button
            key={action}
            type="button"
            aria-label={name}
            title={name}
            onClick={() => engine.current?.move(action)}
          >
            {icon}
          </button>
        ))}
        <button
          onClick={() => {
            showNote("");
            engine.current?.reset();
          }}
        >
          复位视角
        </button>
        {chemistryCloseups[id] && (
          <button
            onClick={() => {
              showNote("");
              engine.current?.focus(chemistryCloseups[id]);
            }}
          >
            {chemistryCloseups[id].label}
          </button>
        )}
        {chemistryDetails[id]?.map(([title, position, target, detail]) => (
          <button
            type="button"
            key={title}
            onClick={() => {
              engine.current?.focus({ position, target, minDistance: 0.74 });
              showNote(detail);
            }}
          >
            {title}
          </button>
        ))}
      </div>
      {focusNote && (
        <p className="chem-focus-note" role="status">
          {focusNote}
        </p>
      )}
      <span className="chem-3d-hint">
        拖动或方向键旋转 · 滚轮/加减缩放 · Home 复位 · 器材结构示意
      </span>
      {error && (
        <div className="chem-3d-error" role="alert">
          当前设备无法显示三维器材。
          <button onClick={onFallback}>切换原理剖面</button>
        </div>
      )}
    </div>
  );
}

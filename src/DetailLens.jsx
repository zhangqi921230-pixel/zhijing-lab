import { useEffect, useRef, useState } from "react";
import "./field-inspection.css";
const details = {
  lever: "看力臂和重物悬点",
  ohm: "看表针与接线柱",
  cell: "看细胞结构的层次",
  microscope: "看物镜和载物台的间隙",
  molecule: "看原子的空间排列",
  contour: "看等高线的疏密",
  seasons: "看地轴的朝向",
  daynight: "看晨昏线和观测点",
  water: "看水流经过的地表",
  plates: "看板块交界处",
  solids: "看截面轮廓",
  incline: "看滑块和斜面的接触",
  biodiversity: "看样方中的生物",
  volcano: "看火山口和岩层",
  earthquake: "看波前与观测站",
  buoyancy: "看物体和水面的交界",
  moon: "看月面的明暗分界",
  gas: "看粒子与活塞",
  flame: "看焰心和外焰",
  displacement: "看金属表面的铜",
  electrolysis: "看液面与刻度",
  distillation: "看冷凝管和接收端",
  "gear-drive": "看齿轮啮合",
  "buoyancy-lift": "看测力计与液面",
  "thermal-length": "看两端间隙",
  "ripple-interference": "看水波叠加",
  hydraulic: "看两侧活塞",
  pulley: "看承重绳段",
  communicating: "看两侧液面",
  "solid-volume": "看容器与液位",
};
const targets = {
  moon: "lunar-orbit",
  incline: "incline-block",
  seasons: "orbit-earth",
  daynight: "earth-surface",
  earthquake: "seismic-focus",
  buoyancy: "submerged-solid",
  "buoyancy-lift": "submerged-solid",
  displacement: "displacement-original-metal",
  flame: "flame-outer-envelope",
  distillation: "distillation-inner-flow",
};
export function publishDetail(canvas) {
  if (canvas.dataset.detailLens)
    canvas.dispatchEvent(new Event("detail-frame"));
}
export default function DetailLens({ id, host, engine }) {
  const [open, toggle] = useState(false);
  return details[id] ? (
    <div className="detail-lens">
      <button type="button" aria-expanded={open} onClick={() => toggle(!open)}>
        {open ? "收起放大窗" : "局部放大 · " + details[id]}
      </button>
      {open && <Crop {...{ id, host, engine }} />}
    </div>
  ) : null;
}
function Crop({ id, host, engine }) {
  const [track, follow] = useState(!!targets[id]);
  const output = useRef(null),
    [x, setX] = useState(50),
    [y, setY] = useState(id === "electrolysis" ? 31 : 50),
    [scale, setScale] = useState(
      id === "moon" ? 3 : id === "incline" ? 1.5 : 2,
    );
  useEffect(() => {
    const canvas = host.current?.querySelector("canvas"),
      dest = output.current;
    if (!canvas || !dest) return;

    const e = engine.current;
    const root = e?.root ?? e?.model?.root;
    let object, pos;
    function paint() {
      const width = canvas.width,
        height = canvas.height;
      if (!width || !height || !dest.clientHeight) return;
      const ratio = dest.clientWidth / dest.clientHeight;
      const sw = Math.min(width, height * ratio) / scale,
        sh = sw / ratio;
      const dw = Math.min(1280, Math.round(dest.clientWidth * 2));
      if (!dw) return;
      if (dest.width !== dw || dest.height !== Math.round(dw / ratio)) {
        dest.width = dw;
        dest.height = Math.round(dw / ratio);
      }
      const context = dest.getContext("2d");
      context?.clearRect(0, 0, dest.width, dest.height);
      let left = ((width - sw) * x) / 100,
        top = ((height - sh) * y) / 100;
      if (track && targets[id] && (!object || !object.parent)) {
        object = root?.getObjectByName(targets[id]);
        pos = object?.position.clone();
      }
      if (pos && e.camera) {
        object.getWorldPosition(pos).project(e.camera);
        if (pos.z >= -1 && pos.z <= 1) {
          left = Math.min(
            width - sw,
            Math.max(0, ((1 + pos.x) * width) / 2 - sw / 2),
          );
          top = Math.min(
            height - sh,
            Math.max(0, ((1 - pos.y) * height) / 2 - sh / 2),
          );
        }
      }
      context?.drawImage(
        canvas,
        left,
        top,
        sw,
        sh,
        0,
        0,
        dest.width,
        dest.height,
      );
    }
    canvas.dataset.detailLens = "on";
    canvas.addEventListener("detail-frame", paint);
    engine.current?.invalidate();
    return () => {
      delete canvas.dataset.detailLens;
      canvas.removeEventListener("detail-frame", paint);
      if (canvas.dataset.detailRatio && canvas.isConnected)
        engine.current?.invalidate();
    };
  }, [id, host, engine, x, y, scale, track]);
  return (
    <div className="detail-window">
      <canvas ref={output} aria-label="同步局部画面" />
      <div>
        {[
          ["左右", x, setX],
          ["上下", y, setY],
        ].map(([label, value, set]) => (
          <label key={label}>
            {label}
            <input
              type="range"
              min="0"
              max="100"
              value={value}
              style={{ "--lens-value": value + "%" }}
              onChange={(e) => {
                follow(false);
                set(+e.target.value);
              }}
            />
          </label>
        ))}
        <div className="field-actions">
          {[1.5, 2, 3].map((s) => (
            <button
              type="button"
              aria-pressed={scale === s}
              key={s}
              onClick={() => setScale(s)}
            >
              {s}×
            </button>
          ))}
          <button
            type="button"
            onClick={() => {
              follow(false);
              setX(50);
              setY(50);
              setScale(2);
            }}
          >
            居中
          </button>
          {targets[id] && (
            <button
              type="button"
              aria-pressed={track}
              onClick={() => follow(!track)}
            >
              跟随主体
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

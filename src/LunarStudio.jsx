import React, { useState } from "react";
import {
  Pause,
  Play,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
} from "lucide-react";
import Scene from "./SceneLoader.jsx";
import LunarDisc from "./LunarDisc.jsx";
import { moonState } from "./explorationModels.mjs";
import "./LunarStudio.css";
function orbitAngle(e) {
  const b = e.currentTarget.getBoundingClientRect();
  return (
    (Math.round(
      (Math.atan2(
        b.top + b.height / 2 - e.clientY,
        e.clientX - b.left - b.width / 2,
      ) *
        180) /
        Math.PI,
    ) +
      360) %
    360
  );
}
function MapView({ angle, change, guides }) {
  const a = (angle * Math.PI) / 180,
    x = 180 + 118 * Math.cos(a),
    y = 180 - 118 * Math.sin(a);
  return (
    <svg
      className="lunar-map"
      viewBox="0 0 360 360"
      role="img"
      aria-label="北极上方轨道图，拖动设置月球位置"
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        change(orbitAngle(e));
      }}
      onPointerMove={(e) => {
        if (e.currentTarget.hasPointerCapture(e.pointerId))
          change(orbitAngle(e));
      }}
    >
      <circle
        cx="180"
        cy="180"
        r="118"
        fill="none"
        stroke="#7893aa"
        strokeDasharray="3 4"
      />
      {guides && (
        <>
          <path
            d={"M180 180L" + x + " " + y}
            stroke="#ffd080"
            strokeDasharray="6 5"
          />
          {[112, 180, 248].map((v) => (
            <path
              key={v}
              d={"M352 " + v + "h-68l10 -5m-10 5l10 5"}
              stroke="#ffcc78"
              fill="none"
            />
          ))}
        </>
      )}
      {[
        [180, 180, 39, "#4ba5cd"],
        [x, y, 19, "#ede6d5"],
      ].map(([cx, cy, r, c]) => (
        <g key={r} transform={"translate(" + cx + "," + cy + ")"}>
          <circle r={r} fill="#22394d" stroke={c} />
          <path
            d={"M0 " + -r + "A" + r + " " + r + " 0 0 1 0 " + r + "Z"}
            fill={c}
          />
        </g>
      ))}
      {["新月", "上弦", "满月", "下弦"].map((t, i) => (
        <text
          key={t}
          textAnchor="middle"
          x={[331, 180, 29, 180][i]}
          y={[157, 33, 157, 339][i]}
          fontSize="15"
          fill="#bcd2df"
        >
          {t}
        </text>
      ))}
    </svg>
  );
}
export default function LunarStudio({
  angle,
  change,
  running,
  toggle,
  reset,
  speed,
  setSpeed,
}) {
  const [view, setView] = useState("perspective"),
    [guides, show] = useState(true),
    [mark, pin] = useState(false),
    [outline, trace] = useState(false),
    [terrain, setTerrain] = useState(true),
    [revision, refresh] = useState(0);
  const q = moonState(angle);
  const select = (a) => change("angle", a);
  const waxing = q.angle < 180;
  const direction =
    q.angle === 0
      ? "向阳面背对地球，亮面几乎不可见。"
      : q.angle === 180
        ? "从地球看，朝向我们的半球几乎全部受光。"
        : waxing
          ? "右侧受光，继续前进，亮面会变大。"
          : "左侧受光，继续前进，亮面会变小。";
  return (
    <section className="lunar-studio" aria-label="月相观测台">
      <div className="lunar-tools">
        {[
          ["perspective", "三维轨道"],
          ["top", "北极俯视"],
          ["map", "拖动定位"],
          ["lunar", "近看月球"],
        ].map(([k, v]) => (
          <button
            key={k}
            aria-pressed={view === k}
            onClick={() => {
              if (k === "map") pin(false);
              setView(k);
              refresh((n) => n + 1);
            }}
          >
            {v}
          </button>
        ))}
      </div>
      <div className="lunar-stage">
        <div className="lunar-orbit">
          <div className="lunar-key">
            {view === "map"
              ? "沿圆轨道拖动月球"
              : view === "lunar"
                ? "拖动旋转 · 双指缩放"
                : "点轨道定位 · 拖动旋转"}
            {(guides || view === "lunar") && (
              <span>{view === "lunar" ? "跟随月球" : "金箭头 · 太阳光"}</span>
            )}
          </div>
          {view === "map" ? (
            <MapView angle={angle} guides={guides} change={select} />
          ) : (
            <Scene
              id="moon"
              onChange={change}
              view={view}
              p={{
                angle,
                mark,
                guides,
                close: view === "lunar",
                terrain,
                resetView: revision,
              }}
              onUseDiagram={() => {
                pin(false);
                setView("map");
              }}
            />
          )}
        </div>
        <div className="lunar-sky">
          <div className="lunar-key">
            从地球看<span>北向上</span>
          </div>
          <LunarDisc angle={angle} size={448} mark={mark} outline={outline} />
          <div className="lunar-name">
            <strong>{q.name}</strong>
            <span>亮面 {(100 * q.fraction).toFixed(1)}%</span>
          </div>
        </div>
      </div>
      <div className="lunar-transport">
        <button onClick={toggle} aria-label={running ? "暂停" : "播放月相循环"}>
          {running ? <Pause /> : <Play />}
        </button>
        <button
          onClick={() => select(Math.round(q.angle + 315) % 360)}
          aria-label="后退45度"
        >
          <ChevronLeft />
        </button>
        <input
          type="range"
          style={{ "--range-progress": angle / 3.6 + "%" }}
          min="0"
          max="360"
          step="1"
          value={angle}
          onChange={(e) => select(+e.target.value)}
          aria-label="月球轨道位置"
          aria-valuetext={angle.toFixed(1) + "度，" + q.name}
        />
        <button
          onClick={() => select(Math.round(q.angle + 45) % 360)}
          aria-label="前进45度"
        >
          <ChevronRight />
        </button>
        <button
          onClick={() => setSpeed(speed === 1 ? 0.25 : speed === 0.25 ? 2 : 1)}
          aria-label={"播放速度 " + speed + " 倍"}
        >
          {speed}×
        </button>
        <button
          aria-label="重做本节"
          onClick={() => {
            reset();
            refresh((n) => n + 1);
            setSpeed(1);
            setTerrain(true);
            setView("perspective");
            show(true);
            pin(false);
            trace(false);
          }}
        >
          <RotateCcw />
        </button>
      </div>
      <div className="lunar-story">
        <div>
          <b>月龄 {q.day.toFixed(1)} 天</b>
          <span>{angle.toFixed(1)}°</span>
        </div>
        {direction}
      </div>
      <div className="lunar-tools lunar-flags">
        {view === "lunar" ? (
          <button aria-pressed={terrain} onClick={() => setTerrain(!terrain)}>
            地形起伏
          </button>
        ) : (
          <button aria-pressed={guides} onClick={() => show(!guides)}>
            光线与视线
          </button>
        )}
        <button aria-pressed={outline} onClick={() => trace(!outline)}>
          勾勒亮面
        </button>
        <button
          aria-pressed={mark}
          onClick={() => {
            if (view === "map") setView("lunar");
            if (!mark) show(true);
            pin(!mark);
          }}
        >
          追踪同一面
        </button>
      </div>
      <p className="lunar-note">
        {view === "lunar"
          ? "近景可旋转查看背面。开关地形起伏，对照明暗交界处的山脊与坑缘。地球视角保持不变。"
          : mark
            ? "橙点标出朝向地球的月面中心。转动三维视角，观察它在公转中始终朝向地球。"
            : "月球约有一半受光。打开光线与视线后，金色虚线连接地球和月球。试着比较上弦月和下弦月。"}{" "}
      </p>
      <details>
        <summary>读图说明与纹理来源</summary>
        <p>
          轨道与天体大小经过缩放，初始太阳在右方。忽略轨道倾角、月食和天平动。月面按北向上显示，暗部已提亮，天空中的实际朝向随地点和时间变化。月龄按平均朔望月估算。
          <a
            href="https://svs.gsfc.nasa.gov/4720/"
            target="_blank"
            rel="noreferrer"
          >
            NASA’s Scientific Visualization Studio · LRO 月面地图
          </a>
          。近看模式采用 LOLA
          测高数据计算坡面明暗，未计算山体投影。地球使用静态海陆、云层和夜灯纹理，星空为示意。
        </p>
      </details>
    </section>
  );
}

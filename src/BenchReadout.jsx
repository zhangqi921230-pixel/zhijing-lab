import React from "react";
import { prismDisplay } from "./prismDisplay.mjs";
import { polarizationState } from "./comparisonLessons.mjs";
import { pinholeState } from "./opticalGeometryModels.mjs";
import { expansionState, lightSpots } from "./expansionLessons.mjs";
import { natureState } from "./natureModels.mjs";
import RevealControls from "./RevealControls.jsx";
import "./BenchReadout.css";

function PrismResult({ p, time, onCondition }) {
  const { first, last, span, count, blocked, expanded, gain, band, rays } =
    prismDisplay(p);
  const selected = blocked ? rays.filter((r) => !r.tir) : rays;
  const colors = band.length ? band : selected;
  const spectrum =
    colors.length > 1
      ? "linear-gradient(90deg," + colors.map((c) => c.color).join(",") + ")"
      : colors[0]?.color;
  return (
    <>
      <div className="bench-evidence prism-evidence">
        {time <= 4 ? (
          <strong>
            {time < 2
              ? "入射阶段 · 光从左侧射向棱镜"
              : "光线在棱镜内传播，4 秒后观察第二界面"}
          </strong>
        ) : !count ? (
          <strong>第二界面发生全反射，右侧没有出射光。</strong>
        ) : (
          <>
            <div className="prism-reading">
              <strong>
                {count === 1
                  ? first.wavelength +
                    (p.color === 0 ? " nm 附近透射" : " nm 单色出射")
                  : blocked
                    ? "部分光透射"
                    : p.color === 4
                      ? "红紫对照"
                      : "白光色散"}
              </strong>
              <span>
                {span > 0
                  ? "实际角差 " + span.toFixed(2) + "°"
                  : "偏向角 " + first.deviation.toFixed(2) + "°"}
              </span>
            </div>
            {count > 1 && (
              <div className="prism-scale">
                <span>{first.wavelength} nm</span>
                {p.color === 4 ? (
                  <div className="prism-pair" />
                ) : (
                  <div style={{ background: spectrum }} />
                )}
                <span>{last.wavelength} nm</span>
              </div>
            )}
            <p>
              {blocked ? "部分波长在镜内全反射。" : ""}
              {expanded
                ? "图中出射角差放大约 " + Number(gain.toFixed(1)) + " 倍。"
                : "光路按模型角度绘制。"}
              {count > 1 && !blocked
                ? expanded
                  ? "红光偏折小，紫光偏折大。"
                  : "色带较窄，切到“展宽示意”可分辨红紫两端。"
                : ""}
            </p>
          </>
        )}
      </div>
      <RevealControls
        id="prism"
        p={{ angle: p.angle, index: p.index, color: p.color }}
        onChange={onCondition}
      />
    </>
  );
}
export default function BenchReadout({
  id,
  p,
  time,
  spatial,
  onCondition,
  seek,
}) {
  if (id === "prism") return <PrismResult {...{ p, time, onCondition }} />;
  if (!spatial && !["cycloid", "additive-light", "polarization"].includes(id))
    return null;
  if (id === "polarization") {
    const q = polarizationState(p);
    return (
      <div className="bench-evidence">
        <div className="prism-reading">
          <strong>透射光强 · 入射光的 {(q.output * 100).toFixed(1)}%</strong>
          <span
            className="polar-sample"
            style={{
              backgroundColor:
                "rgb(" +
                [1, 0.82, 0.31]
                  .map((k) => Math.round(255 * (q.output * k) ** (1 / 2.2)))
                  .join(",") +
                ")",
            }}
          />
        </div>
        <p>
          {q.output === 0
            ? "透振方向正交，光屏变暗。"
            : !p.guides
              ? "改变相邻偏振片的夹角，比较光屏亮度。"
              : spatial
                ? "金线是透振方向，光屏亮度随夹角变化。"
                : "虚线表示透振方向，比较检偏片后的光强。"}
        </p>
        <div className="desk-tabs">
          {[
            [0, 0, "平行"],
            [90, 0, "正交"],
            [90, 1, "插入 45° 片"],
          ].map(([angle, insert, label]) => (
            <button
              key={label}
              type="button"
              aria-pressed={
                p.angle === angle &&
                p.insert === insert &&
                (!insert || p.middle === 45)
              }
              onClick={() => onCondition({ angle, insert, middle: 45 })}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
    );
  }
  if (id === "pinhole") {
    const q = pinholeState(p);
    return (
      <div className="bench-evidence">
        <div className="prism-reading">
          <strong>物高 {p.height} cm　↑</strong>
          <span>↓　像高 {Number(q.imageHeight.toFixed(2))} cm</span>
        </div>
        <div className="pinhole-compare" aria-label="物与倒像等比例对照">
          {[p.height, q.imageHeight].map((h, i) => (
            <div key={i}>
              <i
                style={{
                  height: Math.max(
                    6,
                    (48 * h) / Math.max(p.height, q.imageHeight),
                  ),
                }}
              />
            </div>
          ))}
        </div>
        <p>
          光线在小孔处交叉，物体上端落在光屏下方。屏距 ÷ 物距 ={" "}
          {Number(q.magnification.toFixed(2))}。
        </p>
      </div>
    );
  }
  if (id === "additive-light") {
    const active = lightSpots(time).map(
      ([x, y]) => Math.hypot(x - 450, y - 320) <= 130,
    );
    const rgb = expansionState(id, p).rgb.map((n, i) => (active[i] ? n : 0));
    return (
      <div className="bench-evidence">
        <div className="prism-reading">
          <strong>光屏中心</strong>
          <span>RGB {rgb.join(" · ")}</span>
          <i
            className="polar-sample"
            style={{ background: "rgb(" + rgb.join(",") + ")" }}
          />
        </div>
        <div className="desk-tabs">
          <button type="button" onClick={() => seek(0)}>
            分开光斑
          </button>
          <button type="button" onClick={() => seek(6)}>
            看重叠区
          </button>
        </div>
      </div>
    );
  }
  if (id === "filtration") {
    const q = natureState(id, p, time);
    return (
      <div className="bench-evidence">
        <div className="prism-reading">
          <strong>滤纸 · 泥沙 {q.sandHeld.toFixed(1)} 份</strong>
          <span>滤液 · 盐 {q.saltOut.toFixed(1)} 份</span>
        </div>
        <p>棕色颗粒表示泥沙。金点表示溶解的盐，真实盐水里看不到这些点。</p>
        <div className="desk-tabs">
          {["过滤前", "过滤中", "过滤后"].map((s, i) => (
            <button
              key={s}
              type="button"
              aria-pressed={time === 3 * i}
              onClick={() => seek(3 * i)}
            >
              {s}
            </button>
          ))}
        </div>
      </div>
    );
  }
  if (id === "cycloid")
    return (
      <div className="bench-evidence">
        <div className="prism-reading">
          <strong>已滚动 {Math.round(time * 60)}°</strong>
          <span>轮心前进 {((Math.PI * p.radius * time) / 3).toFixed(2)} m</span>
        </div>
        <div className="desk-tabs">
          {["起点", "半周", "一周"].map((s, i) => (
            <button
              type="button"
              key={s}
              aria-pressed={time === 3 * i}
              onClick={() => seek(3 * i)}
            >
              {s}
            </button>
          ))}
        </div>
      </div>
    );
  return null;
}

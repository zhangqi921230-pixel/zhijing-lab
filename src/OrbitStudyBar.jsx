import React from "react";
import {
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  ChevronDown,
  RotateCcw,
  ScanSearch,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import "./OrbitStudy.css";
export default function OrbitStudyBar({
  sideLight,
  toggleLight,
  run,
  inspect,
  onInspect,
  message,
  sky,
  onGrid,
  grid,
  guide,
  onGuide,
}) {
  return (
    <div className="orbit-study" role="group" aria-label="模型观察工具">
      <div className="orbit-actions">
        {[
          [ChevronLeft, "left", "向左旋转"],
          [ChevronRight, "right", "向右旋转"],
          [ChevronUp, "up", "提高视点"],
          [ChevronDown, "down", "降低视点"],
          [ZoomIn, "in", "放大三维场景"],
          [ZoomOut, "out", "缩小三维场景"],
        ].map(([Icon, id, title]) => (
          <button
            type="button"
            key={id}
            title={title}
            aria-label={title}
            onClick={() => run(id)}
          >
            <Icon size={18} />
          </button>
        ))}
      </div>
      <div className="orbit-options">
        <button type="button" aria-pressed={inspect} onClick={onInspect}>
          <ScanSearch size={16} />
          {inspect ? "取消选点" : "点选近看"}
        </button>
        <button type="button" onClick={() => run("reset")}>
          <RotateCcw size={16} />
          复位视角
        </button>
        {!sky && toggleLight && (
          <button
            type="button"
            aria-pressed={sideLight}
            onClick={toggleLight}
            title="从另一侧低角度照明，观察表面起伏。只改变展示光照"
          >
            侧光观察
          </button>
        )}
        {sky && (
          <button type="button" aria-pressed={grid} onClick={onGrid}>
            经纬网
          </button>
        )}
        {sky && (
          <button type="button" aria-pressed={guide} onClick={onGuide}>
            晨昏线
          </button>
        )}{" "}
      </div>
      {message && <p role="status">{message}</p>}
    </div>
  );
}

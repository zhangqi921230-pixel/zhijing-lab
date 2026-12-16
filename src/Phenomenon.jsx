import React from "react";
import { opticalState } from "./opticalModel.mjs";
import { ph, photo, solubility } from "./models.mjs";
import { precipitate, rc } from "./advancedModels.mjs";
import { reactionTiming } from "./precipitationDosing.mjs";
import "./Phenomenon.css";

function Track({ label, fraction, value, marker = false }) {
  const percent = Math.min(1, Math.max(0, fraction)) * 100 + "%";
  return (
    <div className="observed-scale">
      <span>{label}</span>
      <div aria-hidden="true" className={marker ? "neutral-point" : ""}>
        <i style={marker ? { left: percent } : { width: percent }} />
      </div>
      <b>{value}</b>
    </div>
  );
}

export function Phenomenon({ id, p, t, view, setView, seek, screenControl }) {
  let controls = [],
    content;
  switch (id) {
    case "dilution": {
      const before = p.water + p.solute,
        after = before + p.add;
      controls = [
        ["originalBalance", "原液称量"],
        ["balance", "稀释后称量"],
      ];
      content = (
        <>
          <Track
            label="原液"
            fraction={1}
            value={((100 * p.solute) / before).toFixed(2) + "%"}
          />
          <Track
            label="加水后"
            fraction={before / after}
            value={((100 * p.solute) / after).toFixed(2) + "%"}
          />
          溶质均为 {p.solute} g。横条按原液的质量分数作比较。
        </>
      );
      break;
    }
    case "acid": {
      const v = ph(p.acid, p.base, p.c);
      controls = [
        ["surface", "看液滴"],
        ["readout", "读仪表"],
      ];
      content = (
        <>
          <Track label="pH" fraction={v / 14} marker value={v.toFixed(2)} />
          {p.acid === p.base
            ? "恰好中和"
            : p.acid > p.base
              ? "酸过量"
              : "碱过量"}{" "}
          · 标尺从 0 到 14，中线为 7。未加指示剂时溶液仍无色。
        </>
      );
      break;
    }
    case "solubility": {
      const cap = (solubility(p.temp) * p.water) / 100,
        dissolved = Math.min(cap, p.mass);
      controls = [
        ["crystals", "看杯底"],
        ["thermometer", "看温度计"],
      ];
      content = (
        <>
          <Track
            label="已溶"
            fraction={dissolved / cap}
            value={dissolved.toFixed(1) + " g"}
          />
          {p.temp} ℃ 下最多溶解 {cap.toFixed(1)} g，
          {p.mass > cap
            ? "杯底固体 " + (p.mass - cap).toFixed(1) + " g"
            : p.mass === cap
              ? "刚好饱和"
              : "还可溶 " + (cap - p.mass).toFixed(1) + " g"}
          。
        </>
      );
      break;
    }
    case "precipitation": {
      const q = precipitate(p, t);
      const { firstImpact, end } = reactionTiming;
      controls = [
        ["dosing", "起点", 0],
        ["sediment", "滴加一半", (firstImpact + end) / 2],
        ["sediment", "滴完", end],
        ["sediment", "静置后", 20],
      ];
      content = (
        <>
          <Track
            label="已沉淀的铜"
            fraction={q.solid / (p.copper * 0.1 || 1)}
            value={q.solid.toFixed(2) + " mmol"}
          />
          已加入 {q.delivered.toFixed(1)} mL 碱液，生成 {q.mass.toFixed(3)} g
          氢氧化铜。
          {p.base === 0
            ? "未设置滴加量。"
            : t >= end
              ? "静置只改变分布，沉淀总量不变。"
              : q.cu < 1e-9
                ? "铜离子已耗尽。"
                : "留意蓝色絮状物。"}
        </>
      );
      break;
    }
    case "capacitor": {
      const q = rc(p, t);
      controls = [
        ["plates", "看极板"],
        ["selector", "看开关"],
      ];
      content = (
        <>
          <Track
            label="电容电压"
            fraction={q.voltage / (p.u || 1)}
            value={q.voltage.toFixed(2) + " V"}
          />
          {p.mode === 0 ? "充电" : "放电"} · 目标 {p.mode === 0 ? p.u : 0}{" "}
          V，已过 {(t / q.tau).toFixed(2)} 个时间常数。
        </>
      );
      break;
    }
    case "photosynthesis": {
      controls = [
        ["leaf", "看叶片"],
        ["readout", "看控制台"],
      ];
      const rate = photo(p);
      content = (
        <>
          <Track
            label="相对速率"
            fraction={rate / 100}
            value={rate.toFixed(1) + "%"}
          />
          固定两个条件，比较第三个条件对模型速率的影响。
        </>
      );
      break;
    }
    case "lens": {
      const { v, illuminated, focused, imageFitsScreen } = opticalState(p),
        offset = v - (p.screen ?? 15);
      controls = [["screen", "看光屏"]];
      content = !illuminated ? (
        "光源已关闭，点亮后再观察光屏。"
      ) : v === null ? (
        "出射光平行，有限距离内光屏接不到清晰像。"
      ) : v < 0 ? (
        "物体在焦点以内，正立虚像不能投到光屏上。"
      ) : (
        <>
          实像距透镜 {v.toFixed(2)} cm ·{" "}
          {screenControl &&
          (v < screenControl.min - 1e-9 || v > screenControl.max + 1e-9)
            ? "像面超出光屏行程"
            : focused
              ? imageFitsScreen
                ? "已对焦"
                : "已对焦，像超出屏面"
              : "光屏还需" +
                (offset > 0 ? "远离" : "靠近") +
                "透镜 " +
                Math.abs(offset).toFixed(2) +
                " cm"}
        </>
      );
      break;
    }
    default:
      return null;
  }
  return (
    <section className="phenomenon" aria-label="现场观察">
      <div>{content}</div>
      <div className="phenomenon-actions">
        {[...controls, ["perspective", "全景"]].map(([key, label, at]) => (
          <button
            key={label}
            type="button"
            disabled={at > 0 && p.base === 0}
            aria-pressed={view === key && (at === undefined || t === at)}
            onClick={() => {
              if (at !== undefined) seek(at);
              setView(key);
            }}
          >
            {label}
          </button>
        ))}
      </div>
    </section>
  );
}

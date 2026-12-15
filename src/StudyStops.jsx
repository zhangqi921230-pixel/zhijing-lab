import { opticalState } from "./opticalModel.mjs";
import React from "react";
import { incline, rc, precipitate, solidsState } from "./advancedModels.mjs";
import { photo, solubility } from "./models.mjs";
import { reactionTiming } from "./precipitationDosing.mjs";

export function observation(id, p, t) {
  const param = (key, options, note) => ({ key, options, note });
  const time = (options, note) => param("time", options, note);
  switch (id) {
    case "water":
      return param(
        "rain",
        [
          ["无降水", 0],
          ["降水 50 mm", 50],
          ["降水 150 mm", 150],
        ],
        "蓝线表示雨滴，浅蓝点沿河下行，金点表示蒸散。数量示意分配量，速度不代表实际用时。",
      );
    case "photosynthesis":
      return param(
        "light",
        [
          ["遮光", 0],
          ["弱光 15%", 15],
          ["强光 100%", 100],
        ],
        "蓝点表示吸收 CO₂，橙点表示释放 O₂。仅示意总光合，相对速率 " +
          photo(p).toFixed(1) +
          "%。遮光时呼吸仍可继续。",
      );
    case "incline": {
      const q = incline(p, t),
        end = q.impactTime;
      return Number.isFinite(end) && end <= 8
        ? time(
            [
              ["释放", 0],
              ["一半时间", end / 2],
              ["抵达挡板", end],
            ],
            "红点每 0.1 秒记录一次位置。已滑行 " +
              q.s.toFixed(2) +
              " m，速度 " +
              q.v.toFixed(2) +
              " m/s。",
          )
        : param(
            "angle",
            [
              ["缓坡 10°", 10],
              ["陡坡 45°", 45],
            ],
            "临界角约 " +
              q.criticalAngle.toFixed(1) +
              "°。红点每 0.1 秒记录一次，静止时不重复标点。",
          );
    }
    case "capacitor": {
      const q = rc(p, t);
      return time(
        [
          ["初始", 0],
          ["1 τ", q.tau],
          ["3 τ", 3 * q.tau],
          ["5 τ", 5 * q.tau],
        ],
        "时间常数 τ = " +
          Number(q.tau.toPrecision(4)) +
          " s。电容电压 " +
          q.voltage.toFixed(2) +
          " V，经过 1 τ 后与终值的差约剩 37%。",
      );
    }
    case "precipitation":
      return time(
        [
          ["滴加前", 0],
          ["滴入一半", (reactionTiming.end + reactionTiming.firstImpact) / 2],
          ["滴加结束", reactionTiming.end],
        ],
        "已滴入 " +
          precipitate(p, t).delivered.toFixed(1) +
          " mL。对比上清液颜色和沉淀量，滴加结束未必恰好完全反应。",
      );
    case "volcano":
      return time(
        [
          ["喷发前", 0],
          ["喷出", 4],
          ["流动", 9],
          ["后期", 18],
        ],
        "各阶段为教学时间。观察熔岩前缘和碎屑落点，颜色不能用来读出温度。",
      );
    case "biodiversity":
      return time(
        [
          ["初始", 0],
          ["观察 3 秒", 3],
          ["观察 6 秒", 6],
        ],
        "跟踪同一只昆虫或鸟的位置变化。移动不会改变样地的设定个体数。",
      );
    case "plates":
      return param(
        "progress",
        [
          ["初始", 0],
          ["中段", 50],
          ["末段", 100],
        ],
        "追踪边界两侧的标记线。位移为放大示意，进度不能换算成年数。",
      );
    case "conics":
      return param(
        "tilt",
        [
          ["水平切", 0],
          ["平行母线", 90 - p.alpha],
          ["竖直切", 90],
        ],
        p.offset === 0
          ? "截面经过顶点，可能退化为点或直线。"
          : "保持偏移量，比较平面倾角变化时截线的开口。",
      );
    case "solids": {
      const section = solidsState(p, t);
      return param(
        "slice",
        [
          ["25%", 25],
          ["50%", 50],
          ["75%", 75],
        ],
        "截面距底面 " +
          section.z.toFixed(2) +
          " cm。圆柱截面半径 " +
          p.radius +
          " cm，圆锥截面半径 " +
          section.sectionRadius.toFixed(2) +
          " cm，面积为圆柱截面的 " +
          ((100 * section.coneArea) / section.cylinderArea).toFixed(1) +
          "%。",
      );
    }
    case "cube":
      return param(
        "fold",
        [
          ["展开", 0],
          ["半折", 50],
          ["合拢", 100],
        ],
        "每道折痕已转过 " +
          Number((p.fold * 0.9).toFixed(1)) +
          "°。点选一个面，寻找合拢后与它相对的面。",
      );
    case "molecule":
      return param(
        "type",
        [
          ["水", 0],
          ["二氧化碳", 1],
          ["甲烷", 2],
          ["氨", 3],
        ],
        "从正面和侧面比较键角。球棍模型突出空间构型，球的边界不代表真实电子云边界。",
      );
    case "cell":
      return param(
        "cut",
        [
          ["外观", 0],
          ["半剖", 50],
          ["深入剖面", 100],
        ],
        "剖切只改变可见范围。颜色用于辨认结构，不代表显微镜下的天然颜色。",
      );
    case "acid":
      return param(
        "base",
        [
          ["滴加前", 0],
          ["半量", p.acid / 2],
          ["等量", p.acid],
        ],
        "本模型中酸碱浓度相同，等体积时恰好中和。对照 pH 读数。",
      );
    case "solubility":
      return param(
        "temp",
        [
          ["冷却到 0°C", 0],
          ["20°C", 20],
          ["加热到 80°C", 80],
        ],
        "当前最多溶解 " +
          ((solubility(p.temp) * p.water) / 100).toFixed(1) +
          " g。这里比较平衡状态，未模拟结晶等待时间。",
      );
    case "dilution":
      return param(
        "add",
        [
          ["加水前", 0],
          ["加 50 g", 50],
          ["加 150 g", 150],
        ],
        "对照两台天平。加入的水只增加溶液质量，溶质质量不变。",
      );
    case "ohm":
      return param(
        "closed",
        [
          ["断开", 0],
          ["闭合", 1],
        ],
        "比较开关和电流表。理想电路断开时支路电流为零。",
      );
    case "lens": {
      const image = opticalState(p);
      return param(
        "u",
        [
          ["焦距以内", Math.max(5, p.f - 2)],
          ["焦点", p.f],
          ["两倍焦距", 2 * p.f],
        ].filter(([name, u], i) => i || u < p.f),
        !image.illuminated
          ? "光源关闭，打开光源后比较光路。"
          : image.v === null
            ? "物体在焦点处，同一物点的出射光平行，无法在有限距离的光屏上聚焦。"
            : image.v < 0
              ? "出射光发散。虚线反向延长后相交，光屏不能承接虚像。"
              : "理想像距 " +
                image.v.toFixed(1) +
                " cm。" +
                (image.v > 80
                  ? "超出光屏行程。"
                  : image.focused
                    ? "光屏已接近清晰位置。"
                    : "改变光屏位置，让光束在屏上会聚。"),
      );
    }
    case "microscope":
      return param(
        "light",
        [
          ["弱照明", 20],
          ["中照明", 60],
          ["强照明", 100],
        ],
        p.power
          ? "比较通光亮度。照明强度改变不会改变物镜倍率。"
          : "照明电源已关闭，请先开启电源再比较。",
      );
  }
}
export default function StudyStops({
  id,
  p,
  t,
  onChange,
  onSeek,
  flow,
  setFlow,
}) {
  const data = observation(id, p, t);
  if (!data) return null;
  const { key, options, note } = data;
  return (
    <details
      className="study-stops"
      onToggle={(e) => {
        if (!e.currentTarget.open) setFlow(false);
      }}
    >
      <summary>
        分步观察 · {key === "time" ? "定位关键时刻" : "对比条件"}
      </summary>
      <div>
        {options.map(([title, value]) => (
          <button
            type="button"
            key={title}
            aria-pressed={
              Math.abs((key === "time" ? t : p[key]) - value) < 1e-6
            }
            onClick={() =>
              key === "time" ? onSeek(value) : onChange(key, value)
            }
          >
            {title}
          </button>
        ))}
        {id === "lens" && opticalState(p).v >= 5 && opticalState(p).v <= 80 && (
          <button
            type="button"
            onClick={() =>
              onChange("screen", Math.round(opticalState(p).v * 10) / 10)
            }
          >
            光屏移到像面
          </button>
        )}
        {["photosynthesis", "water"].includes(id) && (
          <>
            <button
              type="button"
              disabled={id === "water" ? p.rain === 0 : photo(p) === 0}
              aria-pressed={flow}
              onClick={() => setFlow(!flow)}
            >
              {flow ? "暂停流动" : "演示流动"}
            </button>
          </>
        )}
      </div>
      <p>
        {id === "lens" && p.rays !== 0
          ? "淡金色为箭头顶端发出光束的剖面示意。"
          : ""}
        {note}
      </p>
    </details>
  );
}

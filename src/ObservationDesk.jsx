import ProcessStops from "./ProcessStops.jsx";
import "./field-inspection.css";
import { observationTargets } from "./observationTargets.mjs";
import React, { useState, useRef } from "react";
import BenchReadout from "./BenchReadout.jsx";
import Scene from "./SceneLoader.jsx";
import { spatialNotes, benchTargets } from "./spatialLessons.mjs";
import "./ObservationDesk.css";

export const comparisons = {
  fractions: ["n", "固定分母，比较取出的份数与一个整体。", 0, 1, 3],
  pythagoras: [
    "arrange",
    "比较同一组直角三角形留下的空白，只在首尾两种拼法读面积。",
    0,
    50,
    100,
  ],
  linear: ["x", "横坐标每增加 1，纵坐标的变化量就是斜率。", -1, 0, 1],
  circle: [
    "parts",
    "保持半径不变，观察扇形越细，拼接边缘怎样变化。",
    8,
    16,
    48,
  ],
  refraction: [
    "angle",
    "从法线量角。试着将入射侧改成折射率更大的介质，再寻找临界角。",
    0,
    40,
    65,
  ],
  projectile: [
    "angle",
    "固定初速度，比较抛出角度。只有起落等高时互余角的水平距离才相等。",
    0,
    30,
    60,
  ],
  conservation: [
    "progress",
    "每一批次消耗两个氢分子和一个氧分子。对照反应前后的原子总数。",
    0,
    1,
    2,
  ],
  inheritance: [
    "parent1",
    "固定第二个亲本，比较第一亲本可能贡献的等位基因。",
    [0, "AA"],
    [1, "Aa"],
    [2, "aa"],
  ],
  foodweb: [
    "eff",
    "保持起点能量不变，比较相同营养级能获得多少能量。",
    10,
    15,
    20,
  ],
  functions: [
    "probe",
    "在原点两侧取对称横坐标，比较函数值。注意定义域。",
    -1,
    0,
    1,
  ],
  lever: ["l2", "比较右侧支点距离，释放杠杆前先预测下沉方向。", 0.5, 1, 2],
  waves: [
    "mode",
    "观察金色质点，比较振动和波形传播。",
    [0, "单列波"],
    [1, "同向"],
    [2, "相向"],
  ],
  buoyancy: [
    "mode",
    "受控时可指定浸入比例，解除约束后看密度决定的最终状态。",
    [0, "受控浸入"],
    [1, "最终平衡"],
  ],
  probability: [
    "p",
    "改变正面概率会清空本轮样本。重新抽样，比较实验频率和理论分布。",
    0.25,
    0.5,
    0.75,
  ],
  gas: ["volume", "固定温度与气体量，体积减半时比较压强示数。", 10, 20, 30],
  moon: [
    "angle",
    "从北极上方看轨道，再回到地球观察同一时刻的月相。",
    [0, "新月"],
    [90, "上弦"],
    [180, "满月"],
    [270, "下弦"],
  ],
  combustion: [
    "oxygen",
    "只改变供氧条件，比较其余条件相同时的燃烧现象。",
    [0, "隔绝供氧"],
    [1, "有氧"],
  ],
  filtration: [
    "sand",
    "滤纸截留不溶颗粒。比较滤液里的溶解物是否随沙量变化。",
    0,
    10,
    20,
  ],
  breathing: [
    "depth",
    "对照吸气和呼气两个阶段，观察胸腔变化的幅度。",
    20,
    60,
    100,
  ],
  germination: [
    "water",
    "对照同温度下种子是否吸水，注意空气条件。",
    [0, "缺水"],
    [1, "有水"],
  ],
  "sea-breeze": [
    "day",
    "对比近地面与高空气流的方向，注意哪一侧更热。",
    [1, "白天"],
    [0, "夜间"],
  ],
  "river-deposition": [
    "grain",
    "保持流量和坡度相同，比较不同粒径的搬运距离。",
    1,
    4,
    8,
  ],
  crystallization: [
    "evaporation",
    "减少水的质量，观察何时开始出现晶体。",
    0,
    50,
    80,
  ],
  rusting: [
    "coating",
    "在有水有氧时比较铁表面与环境接触的差异。",
    [0, "裸露"],
    [1, "涂层"],
  ],
  transpiration: [
    "humidity",
    "固定气孔开度，比较空气湿度对蒸腾的影响。",
    20,
    60,
    100,
  ],
  pollination: [
    "compatible",
    "先确认花粉到达，再比较与柱头的亲和性。",
    [0, "不亲和"],
    [1, "亲和"],
  ],
  "rain-shadow": [
    "height",
    "改变山高，比较山顶与凝结高度的相对位置。",
    500,
    1500,
    3000,
  ],
  "rock-cycle": [
    "process",
    "追踪起点和终点，岩石可以沿不同路径转化。",
    [1, "冷却凝固"],
    [2, "风化"],
    [3, "成岩"],
    [4, "变质"],
    [5, "熔融"],
  ],
  "vector-sum": [
    "angle",
    "两个向量长度不变，比较同向、垂直和反向的合向量。",
    0,
    90,
    180,
  ],
  "fence-area": [
    "share",
    "固定周长，把长宽互换，再比较正方形的面积。",
    25,
    50,
    75,
  ],
  "similar-area": ["scale", "长度变为原来的两倍，面积会变为几倍？", 0.5, 1, 2],
  polarization: [
    "angle",
    "改变检偏方向，留意插入中间偏振片对结果的影响。",
    0,
    45,
    90,
  ],
  "radian-arc": ["angle", "同一圆上比较弧长与半径的比值。", 90, 180, 360],
  "beat-frequency": [
    "difference",
    "观察包络峰的间隔，频差为零时没有拍。",
    0,
    0.5,
    1,
  ],
  "square-difference": [
    "b",
    "保持大正方形不变，比较切去的小正方形和拼成的矩形。",
    1,
    2,
    3,
  ],
  "ripple-interference": [
    "phase",
    "把探针放在两源中垂线上，比较同相与反相的合振幅。",
    0,
    90,
    180,
  ],
  "polygon-turn": [
    "sides",
    "边数改变时，每次转角和绕行一周的总转角怎样变化？",
    3,
    6,
    12,
  ],
  "thermal-length": [
    "delta",
    "比较冷却与升温时的伸缩量，注意图中变形经过放大。",
    -20,
    0,
    60,
  ],
  "gear-drive": [
    "driven",
    "固定主动轮和转速，观察从动轮齿数与转速的关系。",
    12,
    24,
    36,
  ],
  "buoyancy-lift": [
    "liquidDensity",
    "将物体完全浸没，比较不同液体中的测力计示数。",
    800,
    1000,
    1200,
  ],
  "cylinder-net": [
    "radius",
    "高度不变，观察展开宽度与底面半径的关系。",
    1,
    2,
    3,
  ],
  "additive-light": [
    "red",
    "固定绿、蓝通道，在光斑重叠处比较混色。",
    0,
    50,
    100,
  ],
  "shadow-height": [
    "angle",
    "同一光照下比较两物体的高度比与影长比。",
    25,
    45,
    65,
  ],
  "circular-motion": [
    "speed",
    "半径和质量不变，比较速率翻倍前后的向心力。",
    1,
    2,
    4,
  ],
  "solid-volume": [
    "height",
    "固定底面半径，比较圆锥与圆柱体积的比值。",
    3,
    4,
    6,
  ],
  "water-pressure": [
    "density",
    "在同一深度比较不同液体的表压。",
    800,
    1000,
    1200,
  ],
  "resistor-network": [
    "r2",
    "保持电源电压与第一只电阻不变，观察总电流变化。",
    5,
    20,
    60,
  ],
  prism: ["angle", "先看第一面折射，再判断光能否从第二面射出。", 30, 50, 65],
  "circle-area": ["sectors", "观察扇形变细时交错拼接后的上下边缘。", 8, 24, 64],
  pinhole: ["screen", "物距保持不变，把光屏移远，比较倒像高度。", 5, 10, 20],
  "inscribed-angle": [
    "central",
    "找出同弧所对的圆心角和圆周角。",
    60,
    120,
    180,
  ],
  "pythagoras-proof": [
    "b",
    "固定一条直角边，比较斜边正方形与另外两块的面积和。",
    2,
    4,
    6,
  ],
  "plane-mirror": ["distance", "比较物与像到镜面的垂直距离。", 2, 4, 6],
  "triangle-angles": [
    "offset",
    "水平移动顶点，观察三个内角怎样互相补偿。",
    1,
    2,
    3,
  ],
  communicating: [
    "ratio",
    "保持初始液面高度，比较不同管径下的共同液位。",
    1,
    2,
    4,
  ],
  "area-cut": ["shear", "保持底和高不变，比较剪切前后的面积。", 0, 1, 2],
  hydraulic: ["ratio", "比较面积比增大后，输出力和行程如何反向变化。", 1, 4, 8],
  symmetry: [
    "mode",
    "选一个点，比较翻折与旋转后的对应位置。",
    [0, "轴对称"],
    [1, "旋转"],
  ],
  pulley: [
    "mode",
    "提升相同高度，比较拉力和需要拉出的绳长。",
    [0, "定滑轮"],
    [1, "动滑轮组"],
  ],
  lissajous: ["phase", "固定两个频率，比较相位差变化时的轨迹。", 0, 90, 180],
  standing: ["mode", "固定两端，比较振动模式与波节数。", 1, 2, 3],
  polar: [
    "shape",
    "在相同极角下比较极径，注意负极径的方向。",
    [0, "圆"],
    [1, "心形线"],
    [2, "玫瑰线"],
  ],
  ballistics: [
    "gravity",
    "起始条件相同时比较重力加速度与滞空时间。",
    1.6,
    9.8,
    12,
  ],
  cycloid: ["ratio", "比较描点在轮内、轮缘和轮外时的轨迹。", 0.5, 1, 1.5],
  doppler: [
    "mach",
    "对比静止和两种移动方向，观察接收端波面到达的间隔。",
    -0.5,
    0,
    0.5,
  ],
};
// Only compare scalar readouts with identical units. Never parse formulae,
// mixed quantities or names as measurements.
export function difference(before, after) {
  const parse = (x) =>
    String(x)
      .trim()
      .match(
        /^([+−-]?\d+(?:\.\d+)?)\s*([a-zA-Z°%²³Ωμ℃·⁻/]*|份泥沙|份盐|米|次|个)$/u,
      );
  const a = parse(before),
    b = parse(after);
  if (!a || !b || a[2] !== b[2]) return "";
  const number = (m) => Number(m[1].replace("−", "-"));
  const delta = number(b) - number(a);
  if (!Number.isFinite(delta) || !delta) return "";
  const digits = Math.min(
    8,
    Math.max(...[a, b].map((m) => m[1].split(".")[1]?.length || 0)),
  );
  const amount = Number(delta.toFixed(digits));
  return amount
    ? (amount > 0 ? "+" : "") + amount + (a[2] === "%" ? " 个百分点" : a[2])
    : "";
}
export function Compare({ lesson, p, change, result }) {
  const [saved, pin] = useState(null);
  const data =
    lesson.id === "gas" && lesson.active === "temperature"
      ? [
          "temperature",
          "固定体积与气体量，比较绝对温度变化前后的压强。",
          250,
          300,
          600,
        ]
      : lesson.id === "gas" && lesson.active === "amount"
        ? ["amount", "同温同体积，气体量与压强怎样变化？", 0.25, 0.5, 1]
        : comparisons[lesson.id];
  if (!data) return null;
  const [key, note, ...choices] = data;
  const field = lesson.params.find((f) => f.key === key);
  if (!field) return null;
  const formatChoice = (value) =>
    choices.find((item) => Array.isArray(item) && item[0] === value)?.[1] ??
    value + (field.unit || "");
  const limit =
    lesson.id === "conservation"
      ? Math.min(Math.floor(p.h2 / 2), p.o2)
      : Infinity;
  return (
    <section className="compare-control">
      <strong>{field.label.split(/[：（]/)[0]}</strong>
      <div>
        {choices.map((item) => {
          const [v, label] = Array.isArray(item)
            ? item
            : [item, item + (field.unit || "")];
          return (
            <button
              type="button"
              key={v}
              disabled={v > limit}
              aria-pressed={v === p[key]}
              onClick={() => change(key, v)}
            >
              {label}
            </button>
          );
        })}
      </div>
      <p>{note}</p>
      {result && (
        <>
          <button
            type="button"
            onClick={() => pin(saved ? null : { result, value: p[key] })}
          >
            {saved ? "清除对照" : "记下对照"}
          </button>
          {saved && (
            <table className="desk-pair">
              <thead>
                <tr>
                  <th>观察量</th>
                  <th>记录</th>
                  <th>现在</th>
                </tr>
              </thead>
              <tbody>
                {[
                  [
                    field.label,
                    formatChoice(p[key]),
                    formatChoice(saved.value),
                  ],
                  ...result,
                ].map(([k, v, old], i) => {
                  const previous =
                    old ??
                    saved.result.find(([label]) => label === k)?.[1] ??
                    "—";
                  const diff = difference(previous, v);
                  return (
                    <tr key={i}>
                      <th scope="row">{k}</th>
                      <td>{previous}</td>
                      <td>
                        {v}
                        {diff && <small className="desk-delta">{diff}</small>}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </>
      )}
    </section>
  );
}

export function Desk({
  id,
  p,
  time,
  chapter,
  children,
  seek,
  toggle,
  running,
  readings,
  onExpand,
  onCondition,
  duration = 6,
}) {
  const spatial = !!spatialNotes[id];
  const features =
    id === "shadow-height" && chapter === 1
      ? [
          ["小三角形", 20, 53],
          ["大三角形", 68, 45],
        ]
      : id === "gear-drive"
        ? [
            ["主动轮", 50 - p.driven * 0.4, 49],
            ["啮合区", 50 + (p.driver - p.driven) * 0.4, 49],
            ["从动轮", 50 + p.driver * 0.4, 49],
          ]
        : observationTargets[id];
  const [mode, setMode] = useState("fit"),
    [view, setView] = useState("perspective"),
    [reset, refresh] = useState(0);
  const [magnification, magnify] = useState(2);
  const scroller = useRef(null);
  React.useEffect(() => {
    setMode((current) => (current === "zoom" ? "fit" : current));
  }, [id, chapter]);
  const set = (v) => {
    if (seek) seek(time);
    setMode(v);
    if (scroller.current) {
      scroller.current.scrollTop = 0;
      scroller.current.scrollLeft = 0;
    }
  };
  return (
    <div className="lesson-desk" data-experiment={id}>
      <div className="desk-tabs" role="group" aria-label="观察视图">
        {spatial && (
          <button
            type="button"
            aria-pressed={mode === "space"}
            onClick={() => set("space")}
          >
            三维实验台
          </button>
        )}
        <button
          type="button"
          aria-pressed={mode === "fit"}
          onClick={() => set("fit")}
        >
          全图
        </button>
        <button
          type="button"
          aria-pressed={mode === "zoom"}
          onClick={() => set("zoom")}
        >
          放大图解
        </button>
      </div>
      {features && mode !== "space" && (
        <div
          className="desk-tabs feature-targets"
          role="group"
          aria-label="放大关键部位"
        >
          {features.map(([label, x, y]) => (
            <button
              type="button"
              key={label}
              onClick={() => {
                if (seek) seek(time);
                setMode("zoom");
                magnify(2);
                requestAnimationFrame(() => {
                  const el = scroller.current;
                  if (el) {
                    el.scrollLeft =
                      (el.scrollWidth * x) / 100 - el.clientWidth / 2;
                    el.scrollTop =
                      (el.scrollHeight * y) / 100 - el.clientHeight / 2;
                    el.focus({ preventScroll: true });
                    const box = el.getBoundingClientRect();
                    if (box.bottom > window.innerHeight || box.top < 0)
                      el.scrollIntoView({
                        block: "center",
                        behavior: "instant",
                      });
                  }
                });
              }}
            >
              {label}
            </button>
          ))}
        </div>
      )}
      {id === "prism" && (
        <div className="desk-tabs" role="group" aria-label="光路显示">
          <button
            type="button"
            aria-pressed={p.expand !== false}
            onClick={() => onExpand(true)}
          >
            展宽示意
          </button>
          <button
            type="button"
            aria-pressed={p.expand === false}
            onClick={() => onExpand(false)}
          >
            实际角度
          </button>
          <button type="button" onClick={() => seek(6)}>
            看结果
          </button>
        </div>
      )}
      {mode === "space" ? (
        <div className="bench-view">
          <div className="desk-tabs">
            {[
              ["perspective", "立体"],
              ["front", id === "circular-motion" ? "斜侧视" : "正视"],
              ["top", id === "prism" ? "斜俯视" : "俯视"],
              ...(id === "pinhole" ? [["image", "看倒像"]] : []),
              ...(benchTargets[id]
                ? [
                    [
                      "detail",
                      {
                        prism: "出射界面",
                        cycloid: "跟随滚轮",
                        pinhole: "小孔特写",
                        polarization: "透振方向",
                        filtration: "看滤渣",
                        "additive-light": "混色特写",
                        "gear-drive": "啮合特写",
                      }[id] || "局部特写",
                    ],
                  ]
                : []),
            ].map(([k, n]) => (
              <button
                type="button"
                key={k}
                aria-pressed={view === k}
                onClick={() => {
                  setView(k);
                  refresh((x) => x + 1);
                }}
              >
                {n}
              </button>
            ))}
          </div>
          <Scene
            id={id}
            p={{ ...p, chapter, displayView: view, resetView: reset }}
            view={view}
            t={time}
            onUseDiagram={() => set("fit")}
          />
        </div>
      ) : (
        <>
          <div
            ref={scroller}
            className="desk-scroll"
            tabIndex={0}
            data-zoom={mode === "zoom"}
            aria-label={
              mode === "zoom" ? "放大图解，可用方向键移动" : "课程图解"
            }
            style={{ "--desk-zoom": magnification }}
          >
            <div>{children}</div>
          </div>
          {mode === "zoom" && (
            <div className="desk-tabs">
              {[1.5, 2, 3].map((scale) => (
                <button
                  type="button"
                  key={scale}
                  aria-pressed={magnification === scale}
                  onClick={() => {
                    const el = scroller.current;
                    const ratio =
                      (el.scrollLeft + el.clientWidth / 2) / el.scrollWidth;
                    const fy =
                      (el.scrollTop + el.clientHeight / 2) / el.scrollHeight;
                    magnify(scale);
                    requestAnimationFrame(() => {
                      if (el.isConnected)
                        el.scrollTop =
                          fy * el.scrollHeight - el.clientHeight / 2;
                      if (el.isConnected)
                        el.scrollLeft =
                          el.scrollWidth * ratio - el.clientWidth / 2;
                    });
                  }}
                >
                  {scale}×
                </button>
              ))}
              {["左侧", "中间", "右侧"].map((v, i) => (
                <button
                  type="button"
                  key={v}
                  onClick={() => {
                    const el = scroller.current;
                    el.scrollLeft = ((el.scrollWidth - el.clientWidth) * i) / 2;
                  }}
                >
                  {v}
                </button>
              ))}
            </div>
          )}
        </>
      )}
      {onCondition && (
        <ControlComparison id={id} p={p} onCondition={onCondition} />
      )}
      {onCondition && (
        <BenchReadout
          {...{ id, p, time, onCondition, seek }}
          spatial={mode === "space"}
        />
      )}
      {seek && duration === 6 && (
        <ProcessStops {...{ id, p, chapter, time, seek }} />
      )}
      {seek && (
        <div className="desk-scrub">
          <button type="button" onClick={toggle}>
            {running ? "暂停" : "播放"}
          </button>
          <output>{time.toFixed(2)} s</output>
          <button type="button" onClick={() => seek(Math.max(0, time - 0.25))}>
            退一格
          </button>
          <input
            aria-label="画面时间"
            style={{ "--range-progress": (time / duration) * 100 + "%" }}
            type="range"
            min={0}
            max={duration}
            step=".01"
            value={time}
            onChange={(e) => seek(+e.target.value)}
          />
          <button
            type="button"
            onClick={() => seek(Math.min(duration, time + 0.25))}
          >
            进一格
          </button>
          {readings &&
            duration === 6 &&
            [
              "river-deposition",
              "fence-area",
              "germination",
              "pollination",
              "crystallization",
              "rusting",
              "thermal-length",
              "vector-sum",
              "radian-arc",
              "similar-area",
              "cylinder-net",
              "solid-volume",
              "square-difference",
              "circle-area",
              "pythagoras-proof",
              "triangle-angles",
              "area-cut",
              "symmetry",
              "polar",
              "ballistics",
            ].includes(id) && (
              <button type="button" onClick={() => seek(time === 6 ? 0 : 6)}>
                {time === 6 ? "回起点" : "看终态"}
              </button>
            )}
        </div>
      )}
      {readings}
      {mode === "space" && <p className="bench-note">{spatialNotes[id]}</p>}
    </div>
  );
}

function ControlComparison({ id, p, onCondition }) {
  let note, options;
  if (id === "combustion") {
    const missing = [
      ["fuel", "可燃物"],
      ["oxygen", "氧气"],
      ["heat", "达到着火点的温度"],
    ].filter(([key]) => !p[key]);
    if (!missing.length) return null;
    note =
      "不能持续燃烧。还缺少" +
      missing.map(([, name]) => name).join("、") +
      "。每次只恢复一个条件。";
    options = missing.map(([key, name]) => [
      key === "heat" ? "升至着火点" : "恢复" + name,
      key,
      1,
    ]);
  } else if (id === "transpiration" && (!p.opening || p.humidity === 100)) {
    note = !p.opening
      ? "气孔关闭，模型中的气孔蒸腾停止。这里忽略角质层失水。"
      : "叶片与空气同温，空气已饱和，模型中没有水汽压差。";
    options = !p.opening
      ? [["打开气孔至 70%", "opening", 70]]
      : [["湿度降到 40%", "humidity", 40]];
  } else if (id === "pollination" && (!p.pollen || !p.compatible)) {
    note = !p.pollen
      ? "柱头上没有花粉，观察不到花粉管。"
      : "花粉已经到达，但不相容。本例中花粉管无法完成向胚珠的生长。";
    options = !p.pollen
      ? [["让花粉到达柱头", "pollen", 1]]
      : [["换成相容花粉", "compatible", 1]];
  } else if (id === "communicating" && p.left === p.right) {
    note = "同种液体，两端都通大气。液面等高时，底部同一高度处没有压强差。";
    options =
      p.left <= 24
        ? [["左侧起点升高 4 cm", "left", p.left + 4]]
        : [["左侧起点降低 4 cm", "left", p.left - 4]];
  } else return null;
  return (
    <div className="field-inspection condition-contrast">
      <strong>为什么画面保持不变？</strong>
      <span>{note}</span>
      <div className="field-actions">
        {options.map(([label, key, value]) => (
          <button
            type="button"
            key={key}
            onClick={() => onCondition({ [key]: value }, 0)}
          >
            {label}
          </button>
        ))}
      </div>
      <small>切换后从起点播放，比较变化。</small>
    </div>
  );
}

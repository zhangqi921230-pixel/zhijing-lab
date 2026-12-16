import {
  flameSamples,
  electrolysisState,
  boilingTime,
} from "./chemistryTopics.mjs";
import "./field-inspection.css";

export default function ChemEvidence({
  id,
  p,
  gas,
  metal,
  water,
  change,
  seek,
  duration,
}) {
  if (id === "flame")
    return (
      <div className="field-inspection">
        <strong>洁净样品的参考焰色</strong>
        <div className="field-actions">
          {Object.entries(flameSamples).map(([key, v]) => (
            <button
              type="button"
              aria-pressed={key === p.sample}
              key={key}
              onClick={() => change("sample", key)}
            >
              <i style={{ background: v.color }} />
              {v.name}
            </button>
          ))}
        </div>
        {p.contamination > 0 ? (
          <button type="button" onClick={() => change("contamination", 0)}>
            去掉钠污染，比较焰色
          </button>
        ) : (
          "选取样品，对照外焰颜色。屏幕颜色为示意。"
        )}
      </div>
    );
  const gasMode = id === "electrolysis",
    deposit = id === "displacement";
  const boil =
    id === "distillation"
      ? Math.ceil(boilingTime(p.power) * 10) / 10
      : Infinity;
  const bars = gasMode
    ? [
        ["阴极 H₂", gas.hydrogen],
        ["阳极 O₂", gas.oxygen],
      ]
    : deposit
      ? [
          ["消耗 Cu²⁺", metal.extent * 1000],
          ["剩余 Cu²⁺", metal.remaining * 1000],
        ]
      : [
          ["汽化的水", water.evaporated],
          ["收集的水", water.collected],
          ["逸出的水", water.lost],
        ];
  const max = gasMode
    ? Math.max(
        5,
        Math.ceil(electrolysisState(p.current, duration).hydrogen / 5) * 5,
      )
    : deposit
      ? 10
      : 60;
  return (
    <div className="field-inspection">
      <strong>
        {gasMode
          ? "同温同压下的气体体积"
          : deposit
            ? "溶液里的铜离子"
            : "汽化的水去了哪里？"}
      </strong>
      {deposit && p.metal === "copper" && (
        <div className="field-actions">
          铜片放入硫酸铜溶液，没有净置换反应。换用相同质量的铁片，再观察铜离子读数。
          <button type="button" onClick={() => change("metal", "iron")}>
            换铁片对照
          </button>
        </div>
      )}
      {id === "distillation" && (
        <div>
          <div className="field-measure">
            <span>水温</span>
            <div>
              <div
                style={{
                  width: water.temperature + "%",
                  background: "#c25a25",
                }}
              />
            </div>
            <b>{water.temperature.toFixed(1)} °C</b>
          </div>
          {!water.boiling && (
            <span>
              本模型忽略沸腾前的少量蒸发。按当前功率，从 20 °C 加热到沸腾约需{" "}
              {Math.round(boil)} 秒。
            </span>
          )}
          {boil > duration && (
            <div className="field-actions">
              演示结束时仍未沸腾。
              <button type="button" onClick={() => change("power", 400)}>
                改用 400 W 对照
              </button>
            </div>
          )}
        </div>
      )}
      {bars.map(([name, v], i) => (
        <div className="field-measure" key={name}>
          <span>{name}</span>
          <div>
            <div
              style={{
                width: (100 * v) / max + "%",
                background: ["#167772", "#ba661e", "#526b93"][i],
              }}
            />
          </div>
          <b>
            {v.toFixed(2)} {gasMode ? "mL" : deposit ? "mmol" : "g"}
          </b>
        </div>
      ))}
      <div>
        {gasMode
          ? "两条共用刻度，上限 " +
            max +
            " mL。颜色只区分读数，两种气体均无色。"
          : deposit
            ? metal.extent > 0
              ? "每消耗 1 mmol 铜离子，析出 1 mmol 铜。"
              : "观察金属表面，再看蓝色有没有变浅。"
            : "瓶内还剩 " +
              water.remaining.toFixed(2) +
              " g 水，盐仍留在瓶中。"}
      </div>
      <div className="field-actions">
        <button type="button" onClick={() => seek(0)}>
          初始状态
        </button>
        {!gasMode && !deposit && boil <= duration ? (
          <button type="button" onClick={() => seek(boil)}>
            刚沸腾
          </button>
        ) : (
          <button type="button" onClick={() => seek(duration / 2)}>
            {duration / 2} {deposit ? "示意秒" : "秒"}
          </button>
        )}
        <button type="button" onClick={() => seek(duration)}>
          {duration} {deposit ? "示意秒" : "秒"}
        </button>
      </div>
    </div>
  );
}

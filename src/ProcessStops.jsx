import { lissajousCycle } from "./oscillationModels.mjs";
// Seconds refer to the teaching timeline. These are points to inspect, not
// physical durations of growth, reactions, or ideal geometric transformations.
const stages = {
  breathing: [
    [0, "吸气前"],
    [1.5, "吸气中"],
    [3, "最大扩张"],
    [4.5, "呼气中"],
  ],
  germination: [
    [0, "种子"],
    [1.4, "观察胚根"],
    [3.2, "观察幼芽"],
    [6, "对比两组"],
  ],
  rusting: [
    [0, "初始表面"],
    [2.5, "局部锈斑"],
    [6, "比较两支"],
  ],
  "rock-cycle": [
    [0, "起始物质"],
    [3, "转化过程"],
    [6, "转化结果"],
  ],
  "square-difference": [
    [0, "去掉小方块"],
    [2, "移开"],
    [4, "旋转后"],
    [6, "拼成长方形"],
  ],
  "area-cut": [
    [0, "剪切线"],
    [1.5, "移出"],
    [4.5, "右移"],
    [6, "拼合"],
  ],
  "circle-area": [
    [0, "等分圆"],
    [3, "扇形交错"],
    [6, "观察长边"],
  ],
  "triangle-angles": [
    [0, "原来的角"],
    [3, "移动中"],
    [6, "拼成平角"],
  ],
  "inscribed-angle": [
    [0, "初始顶点"],
    [1.5, "沿弧移动"],
    [4.5, "反向移动"],
  ],
  "buoyancy-lift": [
    [2, "刚接触水"],
    [3, "半浸没"],
    [4, "刚好浸没"],
    [6, "继续下移"],
  ],
  "thermal-length": [
    [0, "初始缝宽"],
    [3, "温差一半"],
    [6, "比较余缝"],
  ],
  hydraulic: [
    [0, "活塞起点"],
    [3, "半程"],
    [6, "比较行程"],
  ],
  pulley: [
    [0, "初始位置"],
    [3, "提升一半"],
    [6, "比较位移"],
  ],
};
export function processStops(id, p, chapter) {
  switch (id) {
    case "area-cut":
      return p.shear ? stages[id] : null;
    case "thermal-length":
      return p.delta ? stages[id] : null;
    case "pollination":
      return p.pollen && p.compatible
        ? [
            [0, "柱头"],
            [2.4, "花粉管伸长"],
            [4.1, "到达胚珠"],
            [6, "果实与种子"],
          ]
        : null;
    case "crystallization": {
      if (!p.evaporation) return null;
      const sat = (6 * (100 - p.salt / 0.36)) / p.evaporation;
      return [
        [0, "初始溶液"],
        ...(sat > 0.05 && sat < 5.95 ? [[sat, "刚好饱和"]] : [[3, "蒸发中途"]]),
        [6, "核对盐量"],
      ];
    }
    case "communicating":
      return p.left === p.right
        ? null
        : [
            [0, "初始液面"],
            [3, "液面靠近"],
            [6, "等高"],
          ];
    case "similar-area":
      return p.scale === 1
        ? null
        : [
            [0, "同样大"],
            [3, "比较边长"],
            [6, "比较面积"],
          ];
    case "fence-area":
      return p.share === 10
        ? null
        : [
            [0, "窄长形"],
            ...(p.share > 50
              ? [[240 / (p.share - 10), "正方形"]]
              : [[3, "中间形状"]]),
            [6, "目标形状"],
          ];
    case "solid-volume":
      return chapter === 1
        ? [
            [2, "一份"],
            [4, "两份"],
            [6, "三份"],
          ]
        : chapter === 5
          ? null
          : [
              [0, "底面"],
              [3, "一半高度"],
              [6, "顶端"],
            ];
    case "gear-drive":
      return [
        [0, "起始标记"],
        [15 / p.rpm, "主动轮转 ¼ 圈"],
        [30 / p.rpm, "转半圈"],
      ];
    case "polygon-turn":
      return [
        [4.2 / p.sides, "抵达顶点"],
        [6 / p.sides, "转过一个外角"],
        [6, "走完一周"],
      ];
    case "symmetry":
      return [
        [0, "原图"],
        [3, p.mode ? "旋转一半" : "侧立投影"],
        [6, "对应点"],
      ];
    case "plane-mirror":
      return [
        [0, "物点出发"],
        [(6 * p.distance) / (p.distance + p.eyeDistance), "到达镜面"],
        [6, "进入眼睛"],
      ];
    case "ripple-interference":
      return [
        [0, "起始相位"],
        [p.wavelength / 80, "过 ¼ 周期"],
        [p.wavelength / 40, "过半周期"],
      ];
    case "lissajous": {
      const t = lissajousCycle(p).period;
      return [
        [0, "起点"],
        [t / 4, "¼ 周期"],
        [t / 2, "半周期"],
        [t, "闭合轨迹"],
      ];
    }
    default:
      return stages[id];
  }
}
export default function ProcessStops({ id, p, chapter, time, seek }) {
  const stops = processStops(id, p, chapter);
  if (!stops) return null;
  return (
    <div
      className="desk-tabs process-stops"
      role="group"
      aria-label="定位关键时刻"
    >
      {stops.map(([at, name]) => (
        <button
          key={name}
          type="button"
          aria-pressed={Math.abs(time - at) < 0.005}
          onClick={() => seek(at)}
        >
          {name}
        </button>
      ))}
    </div>
  );
}

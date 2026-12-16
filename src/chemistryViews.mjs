export const chemistryOverview = {
  position: [5, 4.5, 7],
  target: [0, 1.35, 0],
  minDistance: 4.5,
};
export const displacementSurfaceView = {
  position: [0.65, 1.25, 2.5],
  target: [0, 0.9, 0],
  minDistance: 1.5,
};

export const chemistryCloseups = {
  flame: {
    label: "观察焰色",
    position: [0.45, 1.95, 2.55],
    target: [0, 1.68, 0],
    minDistance: 1.25,
  },
  displacement: { label: "观察金属表面", ...displacementSurfaceView },
  electrolysis: {
    label: "对比两管液面",
    position: [0, 2.25, 4.35],
    target: [0, 2.15, 0],
    minDistance: 2.2,
  },
  distillation: {
    label: "观察滴落",
    position: [1.96, 1.08, 2.15],
    target: [1.88, 0.68, 0],
    minDistance: 1.2,
  },
};

export const chemistryDetails = {
  flame: [
    [
      "看取样环",
      [0.54, 1.88, 1.33],
      [0, 1.7, 0],
      "观察环附近的颜色，再切换样品比较。",
    ],
    [
      "看样品架",
      [-1.18, 1.34, 2.43],
      [-1.65, 0.45, 0.6],
      "样品瓶仅示意存放位置，焰色请在火焰中比较。",
    ],
  ],
  displacement: [
    [
      "观察杯底",
      [0.5, 0.72, 2.03],
      [0, 0.32, 0],
      "比较附着与沉降的铜。颗粒大小和数量为示意。",
    ],
    [
      "正视溶液",
      [0, 1.44, 3.94],
      [0, 1.18, 0],
      "比较金属片和溶液的变化，颜色深浅只作定性示意。",
    ],
  ],
  electrolysis: [
    [
      "看气泡起点",
      [0.37, 1.38, 2.93],
      [0, 0.79, 0],
      "注意气泡从电极附近上升。用两管的液面变化比较气体体积。",
    ],
    [
      "看管顶",
      [0.1, 2.86, 3.29],
      [0, 2.44, 0],
      "等截面的集气管里，气体增多时液面下降。",
    ],
  ],
  distillation: [
    [
      "看冷凝管",
      [0.43, 2.42, 4.28],
      [0.25, 1.94, 0],
      "比较内管和外套的流向，冷却水从低端进入、高端流出。",
    ],
    [
      "看烧瓶",
      [-1.39, 1.67, 2.86],
      [-1.7, 1.37, 0],
      "对照加热前后的液面。温度计感温部位位于支管口附近。",
    ],
  ],
};

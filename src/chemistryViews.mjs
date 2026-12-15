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

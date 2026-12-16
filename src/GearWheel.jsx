import React, { memo, useMemo, useId } from "react";
export function teachingGearPath(teeth, r) {
  return (
    Array.from({ length: teeth * 4 }, (_, i) => {
      const a = (i * Math.PI * 2) / (teeth * 4);
      const radius = r + ([0, 3].includes(i % 4) ? -3 : 3);
      return `${i ? "L" : "M"}${Math.cos(a) * radius},${Math.sin(a) * radius}`;
    }).join(" ") + "Z"
  );
}
// Rotation belongs to the parent; wheel geometry changes only with tooth count.
export default memo(function GearWheel({ teeth, r, color, driver }) {
  const uid = useId();
  const outline = useMemo(() => teachingGearPath(teeth, r), [teeth, r]);
  return (
    <g>
      <defs>
        <radialGradient id={uid}>
          <stop stopColor={color} />
          <stop offset=".36" stopColor="#f8f6e9" />
          <stop offset=".49" stopColor={color} />
          <stop offset=".79" stopColor={color} />
          <stop offset=".88" stopColor="#f9f2df" />
          <stop offset="1" stopColor={color} />
        </radialGradient>
      </defs>
      <path d={outline} fill={color} opacity=".35" />
      <path
        d={outline}
        fill={`url(#${uid})`}
        fillOpacity=".58"
        stroke={color}
        strokeWidth="2"
      />
      <circle
        r={r - 7}
        fill="none"
        stroke={color}
        strokeOpacity=".6"
        strokeWidth="2"
      />
      {[0, 60, 120, 180, 240, 300].map((angle) => (
        <g key={angle} transform={`rotate(${angle})`}>
          <circle
            cx={r * 0.6}
            r={r * 0.12}
            fill="var(--ui-paper)"
            stroke={color}
            strokeWidth="1.5"
          />
          <path
            d={`M${r * 0.27} 0H${r * 0.34}`}
            stroke={color}
            strokeWidth="3"
          />
        </g>
      ))}
      <circle r="18" fill="var(--ui-surface)" stroke={color} strokeWidth="3" />
      <circle r="10" fill="var(--ui-paper)" stroke={color} strokeWidth="1.5" />
      <path d="M-3 -9v5h6v-5" fill="none" stroke={color} strokeWidth="1.5" />
      {driver ? (
        <circle
          cx={r * 0.82}
          r="7"
          stroke="var(--ui-paper)"
          strokeWidth="2"
          fill="#192d3a"
        />
      ) : (
        <path
          d={`M${r * 0.82 - 7} -8l16 8-16 8Z`}
          fill="#662513"
          stroke="var(--ui-paper)"
          strokeWidth="2"
        />
      )}
    </g>
  );
});

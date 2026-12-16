import React from "react";
import PrismDiagram from "./PrismDiagram.jsx";
import { circleAreaState } from "./revealModels.mjs";
const ink = "var(--ui-ink)",
  gold = "var(--ui-gold)",
  green = "var(--ui-primary)",
  line = "var(--ui-line)";
const mix = (a, b, t) => a + (b - a) * t;
export default function RevealScene({ id, p, time, guides = true }) {
  const f = Math.max(0, Math.min(1, time / 6));
  if (id === "prism") return <PrismDiagram p={p} time={time} guides={guides} />;
  const q = circleAreaState(p);
  const cx = 450,
    cy = 290;
  const R = p.radius * 34,
    a = Math.PI / p.sectors;
  const w = 2 * R * Math.sin(a),
    h = R * Math.cos(a);
  const ease = f * f * (3 - 2 * f);
  const left = cx - ((p.sectors / 2 - 0.5) * w) / 2;
  return (
    <svg
      className="motion-diagram"
      viewBox="0 0 900 600"
      role="img"
      aria-label="圆的扇形等积拼接与极限长方形"
      style={{
        width: "100%",
        display: "block",
        fill: ink,
        fontFamily: "Microsoft YaHei, sans-serif",
        fontSize: 18,
      }}
    >
      <rect width="900" height="600" fill="var(--ui-paper)" />

      <>
        <text x="32" y="38">
          等积拼接 · {p.sectors} 块扇形
        </text>
        <text x="868" y="38" textAnchor="end">
          每块 {q.sectorAngle.toFixed(1)}°
        </text>
        {guides && f > 0.5 && (
          <rect
            x={cx - (Math.PI * R) / 2}
            y={cy - R / 2}
            width={Math.PI * R}
            height={R}
            fill="none"
            stroke={ink}
            strokeDasharray="7 6"
            opacity=".85"
            strokeWidth="2.5"
          />
        )}
        {Array.from({ length: p.sectors }, (_, i) => {
          const up = i % 2 === 0;
          const targetX = left + Math.floor(i / 2) * w + (up ? 0 : w / 2);
          const targetY = cy + (up ? h / 2 : -h / 2);
          const originalAngle = (i * 360) / p.sectors;
          const targetAngle = up ? 0 : 180;
          const rotation =
            originalAngle +
            (((targetAngle - originalAngle + 540) % 360) - 180) * ease;
          return (
            <path
              key={i}
              data-sector={i}
              transform={`translate(${mix(cx, targetX, ease)} ${mix(cy, targetY, ease)}) rotate(${rotation})`}
              d={`M0 0 L${-R * Math.sin(a)} ${-h} A${R} ${R} 0 0 1 ${R * Math.sin(a)} ${-h} Z`}
              fill={up ? gold : green}
              fillOpacity=".88"
              stroke="var(--ui-paper)"
              strokeWidth={p.sectors > 64 ? 0.5 : 1.5}
            />
          );
        })}
        {guides && (
          <>
            {f < 0.3 ? (
              <>
                <path d={`M450 290v${-R}`} stroke={ink} strokeWidth="4" />
                <text
                  x="460"
                  y={cy - R / 2}
                  style={{
                    paintOrder: "stroke",
                    stroke: "var(--ui-paper)",
                    strokeWidth: 5,
                  }}
                >
                  r = {p.radius} cm
                </text>
              </>
            ) : (
              <>
                <path
                  d={`M${cx - (Math.PI * R) / 2} 435v10H${cx + (Math.PI * R) / 2}v-10`}
                  fill="none"
                  stroke={ink}
                />
                <text x="450" y="476" textAnchor="middle">
                  长趋近 πr = {q.halfCircumference.toFixed(2)} cm
                </text>
                <text x="755" y="295" textAnchor="middle">
                  宽趋近 r
                </text>
                <text x="755" y="326" textAnchor="middle">
                  {p.radius} cm
                </text>
              </>
            )}
          </>
        )}
        <path d="M32 510H868" stroke={line} />
        <text x="32" y="548">
          S = π × {p.radius}² = {q.area.toFixed(2)} cm²
        </text>
        <text x="32" y="580" fontSize="16">
          有限等分仍有弧边 · 增加等分数后逐渐趋近长方形
        </text>
      </>
    </svg>
  );
}

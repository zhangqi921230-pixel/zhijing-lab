import React, { useId } from "react";
import { prismDisplay, progressPoint } from "./prismDisplay.mjs";

export default function PrismDiagram({ p, time, guides = true }) {
  const uid = useId().replace(/:/g, "");
  const url = (name) => "url(#" + uid + name + ")";
  const { light, rays, band, expanded, count, blocked, white } =
    prismDisplay(p);
  const first = rays[0],
    entry = first.entry;
  const tilt = 30 - p.angle,
    a = (tilt * Math.PI) / 180;
  const source = [entry[0] - 232 * Math.cos(a), entry[1] - 232 * Math.sin(a)];
  const t = time / 2,
    inside = t - 1,
    out = t - 2;
  const single = rays.length === 1;
  const beam = (from, to, color, f, name, w) => {
    const end = progressPoint(from, to, f);
    return (
      <g key={name} data-ray={name} opacity={f > 0 ? 1 : 0}>
        <path
          d={"M" + from + "L" + end}
          stroke={color}
          strokeWidth={w * 3.2}
          opacity=".14"
          strokeLinecap="round"
        />
        <path
          d={"M" + from + "L" + end}
          stroke={color}
          strokeWidth={w}
          strokeLinecap="round"
        />
        {f > 0 && f < 1 && (
          <circle cx={end[0]} cy={end[1]} r="5" fill={color} />
        )}
      </g>
    );
  };
  const tip = (r) => progressPoint(r.exit, r.tip, out);
  const status = !count
    ? "第二界面全反射"
    : blocked
      ? "部分波长全反射"
      : expanded
        ? "出射光展宽示意"
        : "实际角度";
  return (
    <svg
      className="motion-diagram prism-diagram"
      viewBox="0 0 900 490"
      role="img"
      aria-label={"三棱镜分光 · " + status}
    >
      <defs>
        <radialGradient id={uid + "night"} cx=".5" cy=".52" r=".68">
          <stop stopColor="#193956" />
          <stop offset="1" stopColor="#06111e" />
        </radialGradient>
        <linearGradient id={uid + "glass"} x1="0" y1=".2" x2="1" y2=".7">
          <stop stopColor="#b1faff" stopOpacity=".43" />
          <stop offset=".25" stopColor="#367ab2" stopOpacity=".18" />
          <stop offset=".7" stopColor="#6ecbfc" stopOpacity=".08" />
          <stop offset="1" stopColor="#91eaff" stopOpacity=".36" />
        </linearGradient>
        <linearGradient id={uid + "metal"} x2="0" y2="1">
          <stop stopColor="#1e3349" />
          <stop offset=".32" stopColor="#b3cbda" />
          <stop offset=".54" stopColor="#51687c" />
          <stop offset=".9" stopColor="#122336" />
        </linearGradient>
      </defs>
      <rect width="900" height="490" fill={url("night")} />
      <g style={{ fill: "#d0e8fb" }}>
        <text
          x="32"
          y="49"
          style={{ fill: "#dbedf9", fontSize: 32, fontWeight: 600 }}
        >
          {single ? first.name + "光" : white ? "白光" : "红紫对照"} · {p.angle}
          ° 入射
        </text>
        <text
          x="867"
          y="49"
          textAnchor="end"
          style={{ fill: "#ace8ee", fontSize: 30 }}
        >
          {status}
        </text>
      </g>
      <g transform={"translate(" + source + ") rotate(" + tilt + ")"}>
        <rect
          x="-94"
          y="-23"
          width="93"
          height="46"
          rx="7"
          fill={url("metal")}
        />
        {[-77, -65, -53, -28].map((x) => (
          <rect
            key={x}
            x={x}
            y="-24"
            width="6"
            height="48"
            rx="2"
            fill="#172c3f"
          />
        ))}
        <ellipse rx="5" ry="18" fill={light} />
        <rect x="-14" y="-23" width="6" height="46" fill="#d19f5a" />
      </g>
      <ellipse
        cx="449"
        cy="430"
        rx="230"
        ry="22"
        fill="#040c16"
        opacity=".64"
      />
      <path
        d="M270 422L450 110L630 422Z"
        fill={url("glass")}
        stroke="#b4eeff"
        strokeWidth="3"
      />
      <path
        d="M282 415L450 124L618 415Z"
        stroke="#8ce7ff"
        fill="none"
        opacity=".54"
        strokeWidth="2"
      />
      <path d="M274 422H628L611 431H289Z" fill="#72b5dc" opacity=".47" />
      {guides && (
        <>
          <path
            d="M423 157Q450 172 477 157"
            fill="none"
            stroke="#9dd7ee"
            strokeWidth="2"
          />
          <text
            x="450"
            y="191"
            textAnchor="middle"
            style={{ fill: "#c5dfea", fontSize: 27 }}
          >
            60°
          </text>
          {[entry, first.exit].map(([x, y], i) => (
            <path
              key={i}
              d={
                "M" +
                (x - 76) +
                " " +
                (y + (i ? 44 : -44)) +
                "l152 " +
                (i ? -88 : 88)
              }
              stroke="#d3ecf9"
              strokeDasharray="8 7"
              opacity=".74"
              strokeWidth="2"
            />
          ))}
        </>
      )}
      {beam(source, entry, light, t, "入射", 5)}
      {rays.map((r) =>
        beam(
          entry,
          r.exit,
          white ? "#e1faff" : light,
          inside,
          r.name + "-内部",
          white ? 2 : 4,
        ),
      )}
      {out > 0 && band.length > 1 && (
        <g data-spectrum="visible">
          {band.slice(1).map((r, i) => (
            <path
              key={i}
              d={
                "M" +
                band[i].exit +
                "L" +
                tip(band[i]) +
                "L" +
                tip(r) +
                "L" +
                r.exit +
                "Z"
              }
              stroke={r.color}
              strokeWidth="1.3"
              fill={r.color}
            />
          ))}
        </g>
      )}
      {rays.map((r) =>
        beam(
          r.exit,
          r.tip,
          white && !count ? light : r.color,
          out,
          r.name + (r.tir ? "-全反射" : "-出射"),
          !white || r.tir || count <= 1 ? 4 : 1.5,
        ),
      )}
      {guides && out >= 0.95 && expanded && !blocked && (
        <g>
          <text x="687" y="104" style={{ fill: "#ff9995", fontSize: 30 }}>
            红端
          </text>
          <text x="687" y="459" style={{ fill: "#d7b0ff", fontSize: 30 }}>
            紫端
          </text>
          <path
            d={"M711 115L" + tip(rays[0])}
            stroke="#ff9995"
            strokeDasharray="4 6"
            opacity=".75"
          />
          <path
            d={"M711 435L" + tip(white ? band.at(-1) : rays.at(-1))}
            stroke="#d1b2ff"
            strokeDasharray="4 6"
            opacity=".75"
          />
        </g>
      )}
    </svg>
  );
}

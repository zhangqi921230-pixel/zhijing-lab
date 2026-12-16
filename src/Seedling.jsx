import { useId } from "react";
export default function Seedling({ x, growth: g, wet }) {
  const id = useId(),
    root = Math.min(1, g * 1.65),
    shoot = Math.max(0, (g - 0.25) / 0.75),
    leaf = Math.max(0, (g - 0.56) / 0.44);
  const y = -128 * shoot,
    opening = Math.min(1, shoot * 3);
  const path = "M0 0Q-38 12 -18 47T-6 118";
  return (
    <g transform={`translate(${x} 343)`}>
      <defs>
        <linearGradient id={id + "soil"} x2="0" y2="1">
          <stop stopColor={wet ? "#614533" : "#ac8457"} />
          <stop offset="1" stopColor={wet ? "#30221d" : "#765232"} />
        </linearGradient>
        <radialGradient id={id + "bean"} cx=".36" cy=".24" r=".8">
          <stop stopColor="#edc17c" />
          <stop offset=".5" stopColor="#b76138" />
          <stop offset="1" stopColor="#6d311b" />
        </radialGradient>
        <linearGradient id={id + "leaf"} x2=".2" y2="1">
          <stop stopColor="#9bc636" />
          <stop offset="1" stopColor="#21683f" />
        </linearGradient>
        <pattern
          id={id + "loam"}
          width="82"
          height="49"
          patternUnits="userSpaceOnUse"
        >
          {Array.from({ length: 32 }, (_, i) => (
            <ellipse
              key={i}
              cx={(i * 17) % 79}
              cy={(i * i * 23) % 47}
              rx={1 + (i % 5)}
              ry={1 + (i % 3)}
              fill={["#211719", "#f5ca8c", "#a47754"][i % 3]}
              opacity=".38"
            />
          ))}
        </pattern>
      </defs>
      <path
        d="M-158 -50H158L142 115Q141 124 125 124H-125Q-141 124 -142 115Z"
        fill="#a3d6de"
        fillOpacity=".13"
        stroke="#729797"
        strokeWidth="3"
      />
      <path
        d="M-151 -18Q-100 -24 -40 -17T60 -18T151 -19L137 119H-137Z"
        fill={`url(#${id}soil)`}
      />
      <path
        d="M-151 -18Q-100 -24 -40 -17T60 -18T151 -19L137 119H-137Z"
        fill={`url(#${id}loam)`}
      />
      <path
        d="M-143 -33L-129 109M144 -33L130 109"
        fill="none"
        stroke="#fff"
        strokeOpacity=".34"
        strokeWidth="7"
      />
      {root > 0 && (
        <g fill="none" stroke="#fff5d0" strokeLinecap="round">
          <path
            d={path}
            strokeWidth="7"
            pathLength="1"
            strokeDasharray={root + " 1"}
          />
          {Array.from({ length: 10 }, (_, i) => {
            const v = 0.21 + i * 0.071,
              r = Math.max(0, Math.min(1, (root - v) * 3.8)),
              dir = i % 2 ? 1 : -1;
            const u = v < 0.5 ? 2 * v : 2 * v - 1,
              a =
                v < 0.5
                  ? -76 * u * (1 - u) - 18 * u * u
                  : -18 * (1 - u) ** 2 + 4 * u * (1 - u) - 6 * u * u,
              b =
                v < 0.5
                  ? 24 * u * (1 - u) + 47 * u * u
                  : 47 * (1 - u) ** 2 + 164 * u * (1 - u) + 118 * u * u;
            return r > 0 ? (
              <g
                key={i}
                transform={`translate(${a} ${b}) scale(${dir * r} ${r})`}
              >
                <path d="M0 0Q20 -3 36 14T72 30" strokeWidth="3" />
                <path
                  d="M15 1l9 12M30 9q18 -4 25 2M47 23l6 10"
                  strokeWidth="1.6"
                />
              </g>
            ) : null;
          })}
        </g>
      )}
      {shoot > 0 && (
        <g fill="none" strokeLinecap="round">
          <path
            d={`M0 0Q${45 * (1 - opening)} ${y - 17 * (1 - opening)} 0 ${y}`}
            stroke="#35773b"
            strokeWidth="12"
          />
          <path
            d={`M-2 0Q${45 * (1 - opening)} ${y - 17 * (1 - opening)} -2 ${y}`}
            stroke="#a1c658"
            strokeWidth="5"
          />
        </g>
      )}
      {[-1, 1].map((d) => (
        <g key={d} transform={`scale(${d} 1)`}>
          <g transform={`translate(0 ${y * 0.68}) rotate(${-opening * 47})`}>
            <path
              d="M0 -21C35 -28 50 21 9 21Q-2 21 0 -21"
              fill={opening > 0.7 ? "#9da948" : `url(#${id}bean)`}
              stroke="#724830"
              strokeWidth="1.7"
            />
            <path
              d="M4 -17Q-1 2 5 17"
              stroke="#f4e2b6"
              strokeWidth="4"
              fill="none"
            />
          </g>
          {leaf > 0 && (
            <g
              transform={`translate(0 ${y}) scale(${leaf * (d > 0 ? 1 : 0.84)}) rotate(${(1 - leaf) * -45})`}
            >
              <path
                d="M0 0Q37 -50 107 -12Q48 29 0 0Z"
                fill={`url(#${id}leaf)`}
                stroke="#356539"
                strokeWidth="2"
              />
              <path
                d="M0 0Q41 -13 100 -12M22 -5l13 -15M44 -9l15 -13M62 -11l14 -8M23 -5l18 11M46 -9l18 11M70 -11l12 6"
                fill="none"
                stroke="#d6e690"
                strokeWidth="1.8"
              />
            </g>
          )}
        </g>
      ))}
    </g>
  );
}

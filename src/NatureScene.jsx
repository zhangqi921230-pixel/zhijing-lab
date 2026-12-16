import Seedling from "./Seedling.jsx";
import NatureExtensionScene from "./NatureExtensionScene.jsx";
import { isExtension } from "./natureExtension.mjs";
import React, { useId } from "react";
import { natureState } from "./natureModels.mjs";
import "./NatureScene.css";
const green = "var(--ui-primary)",
  ink = "var(--ui-ink)",
  gold = "var(--ui-gold)",
  line = "var(--ui-line)";
export default function NatureScene(props) {
  return isExtension(props.id) ? (
    <NatureExtensionScene {...props} />
  ) : (
    <OriginalNatureScene {...props} />
  );
}
function OriginalNatureScene({ id, p, time, guides = true }) {
  const uid = useId().replace(/:/g, "");
  const q = natureState(id, p, time);
  const arrow = (x, y, ex, ey, color = green) => {
    const a = Math.atan2(ey - y, ex - x);
    return (
      <g
        stroke={color}
        strokeLinecap="round"
        strokeWidth={id === "sea-breeze" ? 6 : 4}
        fill={color}
      >
        <path fill="none" d={`M${x} ${y}L${ex} ${ey}`} />
        <path
          d={`M${ex} ${ey}l${-16 * Math.cos(a - 0.5)} ${-16 * Math.sin(a - 0.5)}M${ex} ${ey}l${-16 * Math.cos(a + 0.5)} ${-16 * Math.sin(a + 0.5)}`}
        />
      </g>
    );
  };
  const txt = (x, y, s, size = 18) => (
    <text
      x={x}
      y={y}
      fontSize={
        ["sea-breeze", "river-deposition"].includes(id)
          ? Math.max(22, size)
          : size
      }
      fill={ink}
    >
      {s}
    </text>
  );
  const bedY = (u) => 360 - (55 + 13 * p.slope) * (1 - u) ** 1.64;
  const riverPath =
    id === "river-deposition"
      ? Array.from(
          { length: 81 },
          (_, i) =>
            (i ? "L" : "M") + (40 + (820 * i) / 80) + " " + bedY(i / 80),
        ).join("")
      : "";
  const title = {
    combustion: "三个条件，决定火焰能否维持",
    filtration: "留下泥沙，盐仍随水通过",
    breathing: "膈肌、胸廓与气流的协同",
    germination: "对照组与实验组：只改变一个条件",
    "sea-breeze": "沿着一圈空气，理解海陆风",
    "river-deposition": "从奔流到沉积，追踪一粒砂",
  }[id];
  return (
    <svg
      className="nature-scene"
      viewBox="0 0 900 560"
      role="img"
      aria-label={title}
    >
      <defs>
        <linearGradient id={`${uid}glass`} x1="0" x2="1">
          <stop stopColor="#70b9c5" stopOpacity=".12" />
          <stop offset=".5" stopColor="#d6f0ef" stopOpacity=".4" />
          <stop offset="1" stopColor="#568da1" stopOpacity=".25" />
        </linearGradient>
        <linearGradient id={`${uid}flame`} x2="0" y2="1">
          <stop stopColor="#f5d278" />
          <stop offset="1" stopColor="#d75d36" />
        </linearGradient>
        <linearGradient id={`${uid}land`} x2="0" y2="1">
          <stop stopColor="#94ac65" />
          <stop offset="1" stopColor="#516b4c" />
        </linearGradient>
        <radialGradient id={uid + "lung"} cx=".32" cy=".3" r=".76">
          <stop stopColor="#fdd2bf" />
          <stop offset=".62" stopColor="#df8e87" />
          <stop offset="1" stopColor="#a94452" />
        </radialGradient>
        <radialGradient id={uid + "seed"} cx=".34" cy=".25" r=".8">
          <stop stopColor="#ffe2ab" />
          <stop offset=".6" stopColor="#c68d49" />
          <stop offset="1" stopColor="#804026" />
        </radialGradient>
        <linearGradient id={uid + "sprout"} x2=".4" y2="1">
          <stop stopColor="#b6d365" />
          <stop offset="1" stopColor="#317042" />
        </linearGradient>
        <linearGradient id={uid + "wax"}>
          <stop stopColor="#b79b77" />
          <stop offset=".25" stopColor="#ffefd1" />
          <stop offset=".72" stopColor="#e5d6ba" />
          <stop offset="1" stopColor="#ac855d" />
        </linearGradient>
      </defs>
      <text x="32" y="38" fill={ink} fontSize="24" fontWeight="600">
        {title}
      </text>
      <path d="M32 60H868" stroke={line} />
      {id === "combustion" && (
        <>
          <ellipse
            cx="310"
            cy="438"
            rx="160"
            ry="22"
            fill={ink}
            opacity=".08"
          />
          <path d="M170 422H450L430 446H190Z" fill="#707d7c" />
          {p.fuel === 1 && (
            <g>
              <rect
                x="277"
                y="305"
                width="66"
                height="117"
                rx="7"
                fill={`url(#${uid}wax)`}
              />
              <ellipse cx="310" cy="307" rx="33" ry="10" fill="#f1e7ce" />
              <path d="M310 306V280" stroke="#393d3b" strokeWidth="5" />
              {[290, 318, 331].map((x, i) => (
                <path
                  key={x}
                  d={`M${x} 315v${25 + i * 10}`}
                  stroke="#eee3ce"
                  strokeWidth="5"
                />
              ))}
            </g>
          )}
          {q.burning && (
            <g
              transform={`translate(310 283) scale(${1 + 0.04 * Math.sin(time * 13)} ${1 + 0.07 * Math.cos(time * 11)})`}
            >
              <ellipse cy="-45" rx="65" ry="100" fill="#e9b657" opacity=".08" />
              <path
                d="M0 0C-65-30-34-83 0-150C-8-85 61-52 26-13Q12 4 0 0"
                fill={`url(#${uid}flame)`}
              />
              <path
                d="M-26 -17Q-36 -51 0 -103Q-4 -70 25 -28Q17 -7 0 -4Z"
                fill="#ffad31"
              />
              <path d="M0-4Q-23-20 1-67Q35-22 0-4" fill="#fff0b4" />
            </g>
          )}
          {p.oxygen === 0 && (
            <g>
              <path
                d="M200 423V180Q200 140 240 140H380Q420 140 420 180V423"
                fill={`url(#${uid}glass)`}
                stroke="#6c9da4"
                strokeWidth="3"
              />
              <ellipse
                cx="310"
                cy="140"
                rx="70"
                ry="9"
                fill="#a4c6c9"
                opacity=".5"
              />
            </g>
          )}
          {[
            ["可燃物", p.fuel],
            ["氧气接触", p.oxygen],
            ["达到着火点", p.heat],
          ].map(([s, on], i) => (
            <g key={s}>
              <rect
                x="540"
                y={155 + i * 78}
                width="280"
                height="55"
                rx="10"
                fill={on ? green : line}
                opacity=".15"
              />
              {txt(560, 190 + i * 78, `${on ? "✓" : "—"} ${s}`)}
            </g>
          ))}
          {txt(
            540,
            430,
            q.burning ? "现象：持续燃烧" : "现象：不能持续燃烧",
            22,
          )}
        </>
      )}
      {id === "filtration" && (
        <>
          <path
            d="M120 150L280 150L280 295Q200 315 120 295Z"
            fill={`url(#${uid}glass)`}
            stroke="#6997a0"
            strokeWidth="3"
          />
          <path
            d={`M125 ${295 - 110 * (1 - q.passed)}H275V292Q200 310 125 292Z`}
            opacity={q.passed === 1 ? 0 : 0.52}
            fill={p.sand ? "#89ac9c" : "#72b9ce"}
          />
          {Array.from({ length: p.salt }, (_, i) => (
            <circle
              key={`salt-${i}`}
              cx={143 + ((i * 27) % 120)}
              cy={292 - (10 + ((i * 17) % 85)) * (1 - q.passed)}
              r="3"
              fill={gold}
              opacity={1 - q.passed}
            />
          ))}
          {Array.from({ length: p.sand }, (_, i) => (
            <circle
              key={i}
              cx={137 + ((i * 31) % 120)}
              cy={292 - (10 + ((i * 13) % 85)) * (1 - q.passed)}
              r="4"
              fill="#9c764e"
              opacity={1 - q.passed}
            />
          ))}
          <path
            d="M360 145H580L495 300V355H445V300Z"
            fill={`url(#${uid}glass)`}
            stroke="#68949e"
            strokeWidth="3"
          />
          <path
            d="M375 157L470 280L565 157"
            fill="#f1e4c7"
            stroke="#b59e73"
            strokeWidth="3"
          />
          {Array.from({ length: p.sand }, (_, i) => (
            <circle
              key={i}
              cx={454 + ((i * 13) % 32)}
              cy={249 - Math.floor(i / 5) * 8}
              r="4"
              fill="#97744a"
              opacity={q.passed}
            />
          ))}
          <path
            d="M385 367V478Q470 498 555 478V367"
            fill={`url(#${uid}glass)`}
            stroke="#68949e"
            strokeWidth="3"
          />
          <path
            d={`M390 ${478 - 85 * q.passed}H550V475Q470 493 390 475Z`}
            fill="#72b9ce"
            opacity={q.passed > 0 ? 0.45 : 0}
          />
          {q.passed > 0 &&
            q.passed < 1 &&
            [0, 1, 2].map((i) => (
              <ellipse
                key={i}
                cx="470"
                cy={335 + ((time * 80 + i * 20) % 55)}
                rx="4"
                ry="7"
                fill="#6fb7c9"
              />
            ))}
          {Array.from({ length: p.salt }, (_, i) => (
            <circle
              key={i}
              cx={405 + ((i * 23) % 130)}
              cy={468 - ((i * 11) % Math.max(1, 70 * q.passed))}
              r="3"
              fill={gold}
              opacity={q.passed}
            />
          ))}
          {guides && (
            <>
              {arrow(285, 205, 375, 175)}
              {txt(
                115,
                346,
                "待过滤 " + Math.round(100 * (1 - q.passed)) + "%",
              )}
              {txt(115, 386, "泥沙 " + q.sandIn.toFixed(1) + " 份")}
              {txt(115, 419, "盐 " + q.saltIn.toFixed(1) + " 份")}
              {txt(110, 123, "混合液")}
              {txt(610, 193, "滤纸截留泥沙")}
              {txt(610, 230, `滤渣：${q.sandHeld.toFixed(1)} 份`)}
              {txt(610, 390, "滤液仍含溶解盐")}
              {txt(610, 427, `盐：${q.saltOut.toFixed(1)} 份`)}
              <path d="M570 190H600M550 420H600" stroke={line} />
            </>
          )}
        </>
      )}
      {id === "breathing" && (
        <>
          <path
            d="M300 116Q205 130 185 290L205 440Q355 490 505 440L525 290Q505 130 410 116"
            fill={`url(#${uid}glass)`}
            stroke="#839e9b"
            strokeWidth="3"
          />
          {[0, 1, 2, 3, 4].map((i) => (
            <path
              key={i}
              d={`M210 ${190 + i * 44}Q355 ${145 + i * 44} 500 ${190 + i * 44}`}
              fill="none"
              stroke={ink}
              opacity=".12"
              strokeWidth="5"
            />
          ))}
          <g
            transform={`translate(355 290) scale(${0.84 + (0.16 * q.cycle * p.depth) / 100}) translate(-355 -290)`}
          >
            <path
              d="M331 183C310 144 253 177 232 245Q210 320 237 380Q255 404 334 366Q348 267 331 183Z"
              fill={`url(#${uid}lung)`}
              opacity=".8"
              stroke="#b46d70"
              strokeWidth="2"
            />
            <path
              d="M378 183C405 146 457 187 476 251Q502 322 473 381Q450 403 389 370Q430 333 379 295Q364 225 378 183Z"
              fill={`url(#${uid}lung)`}
              opacity=".8"
              stroke="#b46d70"
              strokeWidth="2"
            />
            {[-1, 1].map((sign) => (
              <g
                key={sign}
                transform={"translate(355 216) scale(" + sign + " 1)"}
                fill="none"
                strokeLinecap="round"
              >
                <path
                  d="M0 0Q28 26 56 42T86 144M51 40Q67 4 73 -11"
                  stroke="#9c5553"
                  strokeWidth="13"
                  opacity=".45"
                />
                <path
                  d="M0 0Q28 26 56 42T86 144M51 40Q67 4 73 -11"
                  stroke="#ffdac2"
                  strokeWidth="9"
                />
                <path
                  d="M66 9L52 -15M58 25L93 6M57 42L108 34M76 73L113 71M80 98L112 115M83 108L68 141"
                  stroke="#fbe5ca"
                  strokeWidth="5"
                />
                <path
                  d="M54 -12L42 -10M58 -6L64 -24M76 15L99 20M89 36L96 23M96 35L102 49M95 73L111 58M93 73L107 85M99 109L114 104M105 112L104 131M84 125L95 149M74 127L63 123"
                  stroke="#fff0d8"
                  strokeWidth="2.6"
                />
              </g>
            ))}
          </g>
          <path
            d={
              "M355 95V" +
              (290 - 74 * (0.84 + (0.16 * q.cycle * p.depth) / 100))
            }
            stroke="#4a777b"
            strokeWidth="23"
            strokeLinecap="round"
          />
          <path
            d={
              "M355 95V" +
              (290 - 74 * (0.84 + (0.16 * q.cycle * p.depth) / 100))
            }
            stroke="#aececa"
            strokeWidth="15"
          />
          {[110, 125, 140, 155, 170, 185].map((y) => (
            <path key={y} d={`M346 ${y}h18`} stroke="#b6caca" strokeWidth="3" />
          ))}
          <path
            d={`M210 420Q355 ${345 + (68 * q.cycle * p.depth) / 100} 500 420`}
            stroke="#c09562"
            strokeWidth="11"
            fill="none"
          />
          {q.cycle > 0.001 &&
            q.cycle < 0.999 &&
            (q.inhale
              ? arrow(355, 112, 355, 190, gold)
              : arrow(355, 190, 355, 112, gold))}
          {guides && (
            <path
              d="M210 420Q355 345 500 420"
              stroke="#8e6d4a"
              strokeWidth="3"
              strokeDasharray="8 6"
              fill="none"
            />
          )}
          {[0, 1, 2].map((i) => (
            <circle
              key={i}
              cx="355"
              cy={107 + ((q.cycle * 90 + i * 30) % 90)}
              r="5"
              fill="#fffbce"
              stroke="#77451f"
            />
          ))}
          {txt(
            580,
            180,
            q.cycle === 1
              ? "吸气末"
              : q.cycle === 0
                ? "呼气末"
                : q.inhale
                  ? "吸气"
                  : "呼气",
            32,
          )}
          {txt(
            580,
            225,
            q.cycle === 1
              ? "膈肌处于最低位"
              : q.cycle === 0
                ? "膈肌处于最高位"
                : q.inhale
                  ? "膈肌收缩 · 下降"
                  : "膈肌舒张 · 上升",
          )}
          {txt(
            580,
            265,
            q.cycle === 1
              ? "容积最大 · 气流换向"
              : q.cycle === 0
                ? "容积最小 · 即将吸气"
                : q.inhale
                  ? "胸廓扩大 · 空气进入"
                  : "胸廓回缩 · 空气排出",
          )}
          {guides && (
            <>
              {txt(580, 365, "气流经过气管和支气管")}
              {txt(580, 400, "肺随胸廓被动扩张与回缩", 16)}
            </>
          )}
        </>
      )}
      {id === "germination" &&
        [q.growth, q.experiment].map((growth, i) => {
          const x = 235 + i * 420;
          const shoot = Math.max(0, (growth - 0.25) / 0.75);
          return (
            <g key={i}>
              <Seedling {...{ x, growth }} wet={!i || p.water === 1} />
              {txt(x - 100, 125, i ? "实验组" : "对照组", 25)}
              {txt(
                x - 145,
                165,
                i
                  ? `${p.water ? "适量水" : "干燥"} · ${p.air ? "空气充足" : "缺少空气"} · ${p.temperature}°C`
                  : "适量水 · 空气充足 · 25°C",
                17,
              )}
              {txt(
                x - 95,
                505,
                shoot > 0.1
                  ? "幼根先出，幼芽生长"
                  : growth > 0
                    ? "胚根先突破种皮"
                    : "尚未出现萌发现象",
                17,
              )}
            </g>
          );
        })}
      {id === "sea-breeze" && (
        <>
          <rect
            x="30"
            y="76"
            width="838"
            height="304"
            fill={q.day ? "#94cce5" : "#34507d"}
            opacity=".17"
          />
          {p.contrast > 0 &&
            [220, 670].map((x, i) => (
              <ellipse
                key={x}
                cx={x}
                cy="351"
                rx="165"
                ry="25"
                fill={Boolean(i) === q.day ? "#ec9646" : "#529bd9"}
                opacity={0.024 * p.contrast}
              />
            ))}
          <path d="M30 375H450V478H30Z" fill="#619dad" opacity=".45" />
          {[0, 1, 2, 3].map((i) => (
            <path
              key={i}
              d={`M35 ${395 + i * 20}q35-10 70 0t70 0t70 0t70 0t70 0t70 0`}
              fill="none"
              stroke="#8fc3cf"
              opacity=".65"
            />
          ))}
          <path
            d="M450 375Q520 350 575 360L660 335L868 365V478H450Z"
            fill={`url(#${uid}land)`}
          />
          {[590, 640, 750, 810].map((x, i) => (
            <g key={x}>
              <path d={`M${x} 360v-25`} stroke="#715a41" strokeWidth="4" />
              <path
                d={`M${x - 17} 344l17-45 17 45Z`}
                fill={i % 2 ? "#547750" : "#738b55"}
              />
            </g>
          ))}
          <circle
            cx="786"
            cy="123"
            r="29"
            fill={q.day ? "#e8bc65" : "#bac9d4"}
          />
          {txt(
            100,
            525,
            p.contrast ? "海洋 · " + (q.day ? "较凉" : "较暖") : "海洋",
            20,
          )}
          {txt(
            635,
            525,
            p.contrast ? "陆地 · " + (q.day ? "较暖" : "较凉") : "陆地",
            20,
          )}
          <path
            d="M220 330L670 330L670 190L220 190Z"
            stroke={line}
            strokeDasharray="6 8"
            fill="none"
          />
          {p.contrast > 0 && (
            <>
              {q.day ? (
                <>
                  {arrow(300, 330, 550, 330)}
                  {arrow(670, 305, 670, 210, gold)}
                  {arrow(550, 190, 300, 190)}
                  {arrow(220, 210, 220, 305)}
                </>
              ) : (
                <>
                  {arrow(550, 330, 300, 330)}
                  {arrow(220, 305, 220, 210, gold)}
                  {arrow(300, 190, 550, 190)}
                  {arrow(670, 210, 670, 305)}
                </>
              )}
              {Array.from({ length: 10 }, (_, i) => {
                let a = ((q.phase * q.strength + i / 10) % 1) * 1180;
                if (!q.day) a = 1180 - a;
                const x =
                  a < 450
                    ? 220 + a
                    : a < 590
                      ? 670
                      : a < 1040
                        ? 670 - (a - 590)
                        : 220;
                const y =
                  a < 450
                    ? 330
                    : a < 590
                      ? 330 - (a - 450)
                      : a < 1040
                        ? 190
                        : 190 + (a - 1040);
                return (
                  <circle
                    key={i}
                    cx={x}
                    cy={y}
                    r="7"
                    fill={gold}
                    stroke="white"
                    strokeWidth="2"
                  />
                );
              })}
            </>
          )}
          {guides && (
            <>
              {txt(
                290,
                300,
                p.contrast === 0
                  ? "无热力差异驱动"
                  : q.day
                    ? "近地面：海风 →"
                    : "近地面：← 陆风",
                20,
              )}
              {txt(
                265,
                150,
                p.contrast === 0
                  ? "无热力环流"
                  : q.day
                    ? "高空回流：陆 → 海"
                    : "高空回流：海 → 陆",
                18,
              )}
            </>
          )}
        </>
      )}
      {id === "river-deposition" && (
        <>
          <path d={riverPath + "V470H40Z"} fill={`url(#${uid}land)`} />
          {[37, 52, 76, 90].map((y, i) => (
            <path
              key={i}
              d={riverPath}
              fill="none"
              transform={"translate(0 " + y + ")"}
              stroke={i % 2 ? "#d5bf8a" : "#735039"}
              opacity=".45"
              strokeWidth={i % 2 ? 10 : 19}
            />
          ))}
          <path
            d={riverPath}
            fill="none"
            stroke="#397995"
            strokeWidth={26 + p.flow * 0.37}
          />
          {[-1, 0, 1].map((i) => (
            <path
              key={i}
              d={riverPath}
              transform={"translate(0 " + i * 9 + ")"}
              fill="none"
              stroke="#c2ebeb"
              strokeDasharray="27 18 9 5"
              strokeDashoffset={-time * p.flow + i * 6}
              opacity=".62"
              strokeWidth="2"
            />
          ))}
          {Array.from({ length: 16 }, (_, index) => {
            const i = 15 - index;
            const u =
              i === 0
                ? Math.min(q.transport ? 1 : 0.36, time / 6)
                : q.transport
                  ? (time / 6 + i / 16) % 1
                  : Math.min(0.36 + 0.015 * i, time / 6 + i / 57);
            const y =
              bedY(u) +
              (q.transport
                ? Math.sin(9 * i) * 6
                : Math.min(1, time / 1.72) *
                  (9 + p.flow * 0.185 - (i % 2) * 5));
            return (
              <g key={i}>
                {i === 0 && (
                  <>
                    <circle
                      cx={40 + 820 * u}
                      cy={y}
                      r={14 + p.grain}
                      fill="none"
                      stroke="#fff"
                      strokeWidth="6"
                    />
                    <circle
                      cx={40 + 820 * u}
                      cy={y}
                      r={14 + p.grain}
                      fill="none"
                      stroke="#422a1b"
                      strokeWidth="3"
                    />
                    <path
                      d={`M${40 + 820 * u} ${y + 14 + p.grain}V428H${Math.max(125, Math.min(775, 40 + 820 * u))}`}
                      stroke="#412613"
                      strokeWidth="3"
                      fill="none"
                    />
                    <text
                      x={Math.max(125, Math.min(775, 40 + 820 * u))}
                      y="458"
                      textAnchor="middle"
                      style={{ fill: "#18352f", fontSize: 25, fontWeight: 700 }}
                      stroke="#fffdf1"
                      strokeWidth="8"
                      paintOrder="stroke"
                    >
                      {time === 0
                        ? "追踪橙色颗粒"
                        : !q.transport && u >= 0.36
                          ? "停积"
                          : "随水搬运"}
                    </text>
                  </>
                )}
                <circle
                  cx={40 + 820 * u}
                  cy={y}
                  r={(i ? 2 : 6) + p.grain}
                  fill={i ? "#e3c38f" : "#ff7532"}
                  stroke="#714e33"
                  strokeWidth="1.4"
                />
              </g>
            );
          })}
          {txt(70, 137, "上游 · 较陡", 22)}
          {txt(620, 253, "下游 · 较缓", 22)}
          {guides && (
            <>
              {txt(
                80,
                505,
                q.transport
                  ? "颗粒沿河道继续搬运"
                  : "搬运能力不足，颗粒停留在河床",
                21,
              )}
              {txt(
                80,
                98,
                `坡度 ${p.slope} · 水量 ${p.flow} · 粒径 ${p.grain}（均为示意指数）`,
                16,
              )}
            </>
          )}
        </>
      )}
    </svg>
  );
}

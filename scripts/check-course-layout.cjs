// Install Playwright (npm install --no-save --package-lock=false playwright) and Chrome.
// node scripts/check-course-layout.cjs https://example.org/lab/ [375x812] [courseId ...]
// With no size, run every viewport. Set LAYOUT_REPORT to a new JSON output path
// for a single size. A failing layout, missing chapter, or page error fails the run.
const { chromium } = require("playwright");
const fs = require("node:fs");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const [base = "http://127.0.0.1:4173/", sizeArg, ...pick] =
  process.argv.slice(2);
const url = new URL(base);
url.hash = "";
const sizes = sizeArg
  ? [sizeArg]
  : [
      "375x812",
      "1366x820",
      "820x1024",
      "1920x1080",
      "320x640",
      "1024x768",
      "1199x768",
      "768x1024",
      "844x390",
      "1280x600",
      "414x896",
    ];
const report = process.env.LAYOUT_REPORT?.replace("{size}", sizes[0]);
if (report && (sizes.length !== 1 || fs.existsSync(report)))
  throw Error("Choose one size and a new report path");
function sample({ hit = true } = {}) {
  const issues = {};
  let targets = 0,
    tested = 0,
    covered = 0,
    contrastChecks = 0;
  const visible = (e) =>
    e.getClientRects().length &&
    e.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true }) &&
    e.getBoundingClientRect().width > 2 &&
    e.getBoundingClientRect().height > 2;
  const key = (e) =>
    e?.getAttribute("class")?.trim().split(" ").slice(0, 2).join(".") ||
    e?.localName;
  const path = (e) => key(e.parentElement) + ">" + key(e);
  const tag = (e) =>
    (e.getAttribute("aria-label") || e.textContent || e.title || "")
      .trim()
      .replace(/\s+/g, " ")
      .slice(0, 19);
  const put = (type, k, ...args) => {
    // The fixed mobile toolbar masks scrolling content. Test access after scrolling below.
    if (
      (type === "text" || type === "layer") &&
      k.includes("mobile-learning-nav>")
    )
      return;
    issues[type + " " + k] ??= args;
  };
  const rect = (r) => [r.left, r.top, r.right, r.bottom];
  const delta = (a, b) => [
    Math.min(a[2], b[2]) - Math.max(a[0], b[0]),
    Math.min(a[3], b[3]) - Math.max(a[1], b[1]),
  ];
  const clips = new Map();
  function bounds(e) {
    if (!e || e === document.body) return [-1e6, -1e6, 1e6, 1e6];
    if (!clips.has(e)) {
      const b = bounds(e.parentElement).slice(),
        c = getComputedStyle(e);
      if (c.overflowX !== "visible" || c.overflowY !== "visible") {
        const a = rect(e.getBoundingClientRect());
        if (c.overflowX !== "visible") {
          b[0] = Math.max(b[0], a[0]);
          b[2] = Math.min(b[2], a[2]);
        }
        if (c.overflowY !== "visible") {
          b[1] = Math.max(b[1], a[1]);
          b[3] = Math.min(b[3], a[3]);
        }
      }
      clips.set(e, b);
    }
    return clips.get(e);
  }
  const clip = (e, a) => {
    let b = bounds(e.parentElement);
    return [
      Math.max(a[0], b[0]),
      Math.max(a[1], b[1]),
      Math.min(a[2], b[2]),
      Math.min(a[3], b[3]),
    ];
  };
  const text = [],
    panels = [],
    buttons = [];
  const ctrl =
    'button,summary,a[href],input:not([type=hidden]),textarea,select,[role="button"],[role="tab"]';
  const layers =
    ".microscope-field,.microscope-quality,.microscope-parts,.orbit-study,.orbit-hint,.study-stops,.scene-legend,.scene-zoom,.advanced-caption,.reagent-annotation,.conic-plot-host,.geo-map,.geo-title,.geo-views,.geo-level-chip,.geo-surface-legend,.terrain-compass,.plate-layer-controls,.stage-tools,.bench-readout,.topic-picker,.mobile-chapter-picker,.stage-bar,.motion-transport,.chem-playbar";
  const all = [...document.querySelectorAll("body *")];
  for (const e of all) {
    if (
      [
        "path",
        "g",
        "line",
        "polyline",
        "svg",
        "rect",
        "circle",
        "ellipse",
        "polygon",
        "defs",
        "option",
        "script",
        "style",
        "symbol",
        "use",
        "br",
        "stop",
        "tspan",
        "title",
        "img",
        "canvas",
      ].includes(e.localName)
    )
      continue;
    const isSvg = e instanceof SVGElement;
    const control = e.matches(ctrl),
      panel = e.matches(layers);
    const has =
      e.localName === "text" ||
      [...e.childNodes].some((n) => n.nodeType === 3 && n.data.trim());
    if (!has && !control && !panel) continue;
    if (!visible(e) || getComputedStyle(e).clipPath.startsWith("inset(50%"))
      continue;
    const r = e.getBoundingClientRect();
    if (panel || control) {
      const a = clip(e, rect(r));
      if (
        !isSvg &&
        e.scrollWidth > e.clientWidth + 4 &&
        e.clientWidth > 10 &&
        !e.matches("input,textarea,select") &&
        getComputedStyle(e).overflowX !== "auto"
      )
        put("overflow", path(e), tag(e), e.clientWidth, e.scrollWidth);
      if (panel) panels.push({ e, a });
      if (
        control &&
        !isSvg &&
        !e.matches(":disabled,[aria-disabled=true]") &&
        getComputedStyle(e).pointerEvents !== "none"
      ) {
        buttons.push({ e, a });
      }
    }
    if (!has) continue;
    if (isSvg) {
      if (e.localName === "text" && tag(e))
        text.push({ e, a: clip(e, rect(r)), t: tag(e), svg: true });
    } else
      for (let n of e.childNodes) {
        if (n.nodeType !== 3 || !n.data.trim()) continue;
        let range = new Range();
        range.selectNodeContents(n);
        for (let box of range.getClientRects()) {
          if (box.width < 3 || box.height < 4) continue;
          const a = clip(e, rect(box));
          if (a[2] - a[0] < 3 || a[3] - a[1] < 4) continue;
          text.push({ e, a, t: n.data.trim().slice(0, 14), svg: false });
        }
      }
  }
  const bgs = new Map();
  function rgb(s) {
    return s.match(/[.\d]+/g)?.map(Number);
  }
  function luminance(c) {
    return c
      .slice(0, 3)
      .reduce(
        (sum, v, i) =>
          sum +
          [0.2126, 0.7152, 0.0722][i] *
            (v <= 10 ? v / 3294.6 : ((v / 255 + 0.055) / 1.055) ** 2.4),
        0.05,
      );
  }
  function base(e) {
    if (!e) return null;
    if (!bgs.has(e)) {
      const s = getComputedStyle(e),
        c = rgb(s.backgroundColor);
      bgs.set(
        e,
        s.backgroundImage !== "none" || !c
          ? null
          : c.length === 3
            ? luminance(c)
            : c[3] === 0
              ? base(e.parentElement)
              : null,
      );
    }
    return bgs.get(e);
  }
  for (let { e, t, svg } of text) {
    if (svg || e.closest(':disabled,[aria-disabled="true"]')) continue;
    const bg = base(e),
      s = getComputedStyle(e),
      c = rgb(s.color);
    if (!bg || c?.length !== 3) continue;
    contrastChecks++;
    const fg = luminance(c),
      contrast = Math.max(bg, fg) / Math.min(bg, fg);
    if (
      contrast <
      (parseFloat(s.fontSize) >= 24 ||
      (parseFloat(s.fontSize) >= 18.66 && +s.fontWeight >= 700)
        ? 3
        : 4.5)
    )
      put(
        "contrast",
        path(e),
        t,
        +contrast.toFixed(2),
        c.join(","),
        Math.round(100 * bg),
      );
  }
  text.sort((a, b) => a.a[1] - b.a[1]);
  for (let i = 0; i < text.length; i++) {
    const { a, e, t, svg } = text[i];
    for (let j = i + 1; j < text.length && text[j].a[1] < a[3] - 2; j++) {
      let { a: b, e: f, t: u, svg: y } = text[j];
      if (e === f || e.contains(f) || f.contains(e)) continue;
      const [w, h] = delta(a, b);
      if (w < 2 || h < 3 || w * h < 16) continue;
      if (svg && y && e.ownerSVGElement !== f.ownerSVGElement) continue;
      put(
        svg && y ? "svg" : "text",
        path(e) + " / " + path(f),
        t,
        u,
        Math.round(w),
        Math.round(h),
      );
    }
  }
  for (let { e, a } of panels)
    for (let { e: f, a: b } of [...buttons, ...panels]) {
      if (e === f || e.contains(f) || f.contains(e)) continue;
      const [w, h] = delta(a, b);
      if (w > 2 && h > 2)
        put(
          "layer",
          path(e) + " / " + path(f),
          tag(e),
          tag(f),
          Math.round(w),
          Math.round(h),
        );
    }
  for (const e of document.querySelectorAll(
    ".stage,.motion-stage,.motion-main,.exploration-stage,.chem-apparatus,.control-panel,.geo-stage,.three-wrap,.science-article,.science-workspace,.science-scene,.stage-tools,.chem-notes,.motion-notes,.lab-main,.lesson-nav,.geo-chapters,.exploration-notes",
  )) {
    if (
      e.clientWidth &&
      e.scrollWidth > e.clientWidth + 4 &&
      !["auto", "scroll"].includes(getComputedStyle(e).overflowX)
    )
      put("crop", path(e), e.clientWidth, e.scrollWidth);
  }
  if (document.documentElement.scrollWidth > innerWidth + 2)
    put("page", "width", document.documentElement.scrollWidth);
  if (hit) {
    const initial = new Map(),
      sx = scrollX,
      sy = scrollY;
    for (const { e } of buttons) {
      targets++;
      let r = e.getBoundingClientRect(),
        x = r.x + r.width / 2,
        y = r.y + r.height / 2;
      function accepts() {
        const f = document.elementFromPoint(x, y);
        return f && e.contains(f);
      }
      if (!accepts()) {
        for (
          let n = e.parentElement;
          n && n !== document.body;
          n = n.parentElement
        )
          if (
            (n.scrollHeight > n.clientHeight ||
              n.scrollWidth > n.clientWidth) &&
            !initial.has(n)
          )
            initial.set(n, [n.scrollLeft, n.scrollTop]);
        e.scrollIntoView({
          block: "center",
          inline: "nearest",
          behavior: "instant",
        });
        r = e.getBoundingClientRect();
        x = r.x + r.width / 2;
        y = r.y + r.height / 2;
        if (!accepts()) {
          const f = document.elementFromPoint(x, y);
          if (
            ![0.18, 0.82].some((a) =>
              [0.2, 0.8].some((b) =>
                e.contains(
                  document.elementFromPoint(
                    r.x + r.width * a,
                    r.y + r.height * b,
                  ),
                ),
              ),
            )
          ) {
            put(
              "blocked",
              path(e) + " / " + (f ? path(f) : "out"),
              tag(e),
              Math.round(x),
              Math.round(y),
            );
            covered++;
            continue;
          }
          put(
            "partial",
            path(e) + " / " + (f ? path(f) : "out"),
            tag(e),
            Math.round(x),
            Math.round(y),
          );
        }
      }
      tested++;
    }
    for (const [e, [l, t]] of initial)
      if (e.scrollTop !== t || e.scrollLeft !== l)
        e.scrollTo({ top: t, left: l, behavior: "instant" });
    window.scrollTo({ top: sy, left: sx, behavior: "instant" });
  }
  return {
    issues,
    contrastChecks,
    targets,
    tested,
    covered,
    labels: text.length,
    theme: document.documentElement.dataset.theme,
  };
}
async function main() {
  const courses = (
    await import(
      pathToFileURL(path.join(__dirname, "../src/courseCatalog.mjs"))
    )
  ).allExperiments.map((x) => x.id);
  const catalog = pick.length ? pick : courses;
  if (!catalog.length || catalog.some((id) => !courses.includes(id)))
    throw Error("Invalid course selection");
  const b = await chromium.launch({
    channel: "chrome",
    headless: true,
    args: ["--enable-unsafe-swiftshader"],
  });
  try {
    for (const size of sizes) {
      if (!/^\d+x\d+$/.test(size)) throw Error("Expected WIDTHxHEIGHT");
      const [width, height] = size.split("x").map(Number);
      const p = await b.newPage({
        viewport: { width, height },
        reducedMotion: "reduce",
      });
      p.setDefaultTimeout(20000);
      p.on("pageerror", (e) => {
        console.error("ERR", p.url(), e.message);
        process.exitCode = 1;
      });
      const L = (s) => p.locator(s).first();

      await p.goto(url + "#" + catalog[0], { waitUntil: "domcontentloaded" });
      await p.addStyleTag({
        content: "*{transition:none!important;scroll-behavior:auto!important}",
      });
      console.log("version", await L("script[src]").getAttribute("src"));
      const data = {};
      for (let id of catalog) {
        try {
          await p.evaluate((id) => (location.hash = id), id);
          const nav = L(".mobile-chapter-picker select");
          await nav.waitFor({ state: "attached", timeout: 25000 });
          await L(
            ".stage .scene-loading,.geo-stage .scene-loading,.motion-stage .scene-loading",
          ).waitFor({ state: "hidden" });
          const n = await nav.evaluate((e) => e.options.length);
          for (let i = 0; i < n; i++) {
            await nav.evaluate((e, i) => {
              e.selectedIndex = i;
              e.dispatchEvent(new Event("change", { bubbles: true }));
            }, i);
            await p.evaluate(() => {
              for (let e of document.querySelectorAll(
                ".stage details,.control-panel details,.motion-notes details,.exploration-notes details,.chem-notes details",
              ))
                e.open = true;
            });
            for (const t of ["light", "dark"]) {
              await p.evaluate((t) => {
                document
                  .querySelectorAll(".theme-switch button")
                  [t === "light" ? 0 : 1].click();
              }, t);
              await p.waitForTimeout(30);
              let r = await p.evaluate(sample, { hit: true });
              if (r.covered || Object.keys(r.issues).length) {
                await p.waitForTimeout(100);
                r = await p.evaluate(sample, { hit: true });
              }
              if (
                r.theme !== t ||
                !r.targets ||
                (await nav.evaluate((e, i) => e.selectedIndex !== i, i))
              )
                throw Error("chapter/theme " + i + " " + t);
              data[id + "_" + i + "_" + t] = r;
              if (Object.keys(r.issues).length) {
                process.exitCode = 1;
                console.log("ISSUE", size, id, i, t, r.issues);
              }
            }
          }
          const home =
            width <= 760
              ? L(".mobile-learning-nav button")
              : p.getByRole("button", { name: /返回探索馆/ }).first();
          await home.click({ timeout: 30000 });
          await L(".library").waitFor();
          if (await p.evaluate(() => location.hash))
            throw Error("home not cleared");
          console.log(id, n, "ok");
        } catch (e) {
          process.exitCode = 1;
          console.log("FAIL", id, e.message.slice(0, 220));
          await p.goto(url.href, { waitUntil: "domcontentloaded" });
        }
      }

      if (report)
        fs.writeFileSync(report, JSON.stringify(data), { flag: "wx" });
      console.log("Checked", size, Object.keys(data).length, "states");
      await p.close();
    }
  } finally {
    await b.close();
  }
}
main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});

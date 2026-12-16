// Run against a Vite preview or Pages URL with Playwright and Chrome installed.
// node scripts/check-scene-layout.cjs http://127.0.0.1:4173/
const { chromium } = require("playwright");
const assert = require("node:assert/strict");
// Install with npm install --no-save --package-lock=false playwright if needed.
const base = process.argv[2] || "http://127.0.0.1:4173/";
const sizes = [
  [1920, 1080],
  [1366, 820],
  [1199, 768],
  [1024, 768],
  [820, 1024],
  [375, 812],
  [320, 640],
];
const scenes = {
  microscope:
    ".microscope-field,.microscope-parts,.field-stage-controls,.field-fine-controls",
  conics: ".conic-plot-host",
  plates: ".plate-layer-controls",
  capacitor: ".advanced-caption",
  contour:
    ".geo-views,.geo-map,.geo-title,.geo-level-chip,.geo-surface-legend,.terrain-compass,.geo-scale-note",
  ohm: ".scene-legend",
  solubility: ".scene-legend",
  cell: ".cell-view-controls",
  conservation: ".conservation-ledger",
};

function collisions(extra) {
  const selectors = [
    extra,
    ".microscope-quality",
    ".scene-legend",
    ".orbit-hint",
    ".orbit-study",
    ".study-stops",
    ".stage-tools",
    ".advanced-caption",
  ].join(",");
  const nodes = [...document.querySelectorAll(selectors)].filter(
    (e) => e.getClientRects().length,
  );
  const problems = [];
  for (const [i, a] of nodes.entries()) {
    const r = a.getBoundingClientRect();
    if (
      a.scrollWidth > a.clientWidth + 2 ||
      r.left < -2 ||
      r.right > innerWidth + 2
    )
      problems.push(a.className + " overflows horizontally");
    for (const b of nodes.slice(i + 1)) {
      if (a.contains(b) || b.contains(a)) continue;
      // A scrollable eyepiece can have controls outside its visible area.
      // Its outer border is checked separately against the other panels.
      if (
        a.parentElement.closest(".microscope-field") ||
        b.parentElement.closest(".microscope-field")
      )
        continue;
      const s = b.getBoundingClientRect();
      const w = Math.min(r.right, s.right) - Math.max(r.left, s.left);
      const h = Math.min(r.bottom, s.bottom) - Math.max(r.top, s.top);
      if (w > 1 && h > 1)
        problems.push(
          a.className +
            " overlaps " +
            b.className +
            " by " +
            Math.round(w) +
            " x " +
            Math.round(h),
        );
    }
  }
  const stage = document.querySelector(".stage");
  if (stage && stage.scrollWidth > stage.clientWidth + 2)
    problems.push("stage clips content");
  return problems;
}

async function check() {
  const browser = await chromium.launch({
    channel: "chrome",
    args: ["--enable-unsafe-swiftshader"],
  });
  try {
    const page = await browser.newPage({ reducedMotion: "reduce" });
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    const el = (selector) => page.locator(selector).first();
    const click = (selector) => el(selector).click();
    page.setDefaultTimeout(15000);
    for (const [id, extra] of Object.entries(scenes)) {
      await page.goto(base + "#" + id, { waitUntil: "domcontentloaded" });
      await el(extra.split(",")[0]).waitFor();
      if (id !== "conservation") await el(".three-host canvas").waitFor();
      for (const [width, height] of sizes) {
        await page.setViewportSize({ width, height });
        const verify = async (state) => {
          await page.evaluate(
            () =>
              new Promise((resolve) =>
                requestAnimationFrame(() =>
                  requestAnimationFrame(() => resolve()),
                ),
              ),
          );
          const issues = await page.evaluate(collisions, extra);
          for (const issue of issues)
            errors.push([id, width, state, issue].join(" "));
        };
        for (const theme of ["light", "dark"]) {
          await page
            .locator(".theme-switch button")
            .nth(theme === "light" ? 0 : 1)
            .evaluate((e) => e.click());
          await page.locator(`html[data-theme="${theme}"]`).waitFor();
          await verify(theme);
        }
        if (id === "microscope") {
          // Real clicks must reach the intended control, including after a resize.
          await click('button[aria-label="玻片向右一步"]');
          await click(".field-stage-controls button:last-child");
          const focus = el(".field-fine-controls output");
          const start = Number(await focus.textContent());
          await click(".field-fine-controls button:last-of-type");
          assert.equal(Number(await focus.textContent()), start + 1);
          await click(".field-fine-controls button:first-of-type");
          await click(".microscope-quality button:first-child");
          await click(".microscope-quality button:last-child");
          await click(".microscope-quality button:nth-last-child(2)");
          await click(".microscope-parts > button");
          await click(".field-expand");
          await verify("expanded");
          const pin = page.getByRole("button", { name: "固定当前视野作对照" });
          await pin.click();
          await el(".microscope-pinned-field img").waitFor();
          await verify("comparison");
          await page.getByRole("button", { name: "清除对照图" }).click();
          await click(".field-expand");
          await click(".microscope-parts > button");
        } else if (id === "conics") {
          await click(".conic-plot-expand");
          await verify("expanded");
          await click(".conic-plot-expand");
        } else if (id === "plates") {
          await click(".plate-layer-controls button:last-child");
          await click(".microscope-quality button:last-child");
          await verify("layers");
        } else if (id === "contour") {
          await el(".mobile-chapter-picker select").evaluate((e) => {
            e.selectedIndex = 3;
            e.dispatchEvent(new Event("change", { bubbles: true }));
          });
          await el(".geo-surface-legend").waitFor();
          await click(".geo-map header button");
          await verify("expanded map");
          await click(".geo-map header button");
        }
      }
      console.log(
        id,
        sizes.length,
        "viewport checks,",
        errors.length,
        "issues so far",
      );
    }
    assert.deepEqual([...new Set(errors)], []);
  } finally {
    await browser.close();
  }
}
check().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});

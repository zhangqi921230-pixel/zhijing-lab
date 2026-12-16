import React from "react";

// Native selection keeps every chapter reachable without horizontal swiping.
export function MobileChapterPicker({ chapters, chapter, onSelect }) {
  return (
    <label className="mobile-chapter-picker">
      学习章节 · {chapter + 1} / {chapters.length}
      <select
        aria-label="选择学习章节"
        value={chapter}
        onChange={(e) => onSelect(Number(e.target.value))}
      >
        {chapters.map((item, index) => (
          <option key={index} value={index}>
            {index + 1}. {Array.isArray(item) ? item[0] : item.title}
          </option>
        ))}
      </select>
    </label>
  );
}

const destinations = {
  scene:
    ".geo-stage, .motion-stage, .chem-apparatus, .exploration-stage, .stage",
  controls:
    ".photon-controls, .stage-tools, .motion-stage .desk-scrub, .motion-transport, .chem-playbar, .lunar-transport, .exploration-stage > .exploration-actions, .geo-scan",
  settings:
    ".control-panel, .motion-notes, .chem-notes, .exploration-notes, .geo-panel",
  chapters:
    ".geo-chapters, .lesson-nav, .motion-nav, .chem-nav, .exploration-nav",
};
export default function MobileLearningNav({ goHome }) {
  function jump(key) {
    const visible = (selector) =>
      [...document.querySelectorAll(selector)].find(
        (e) => e.getClientRects().length,
      );
    // The mobile toolbar precedes some diagrams and can fill the viewport.
    // Jump directly to the visible experiment, keeping the playback state.
    const subject =
      key === "scene" &&
      visible(
        ".stage .three-host, .stage .linear-workspace, .stage .proof-boards, .radius-scale-canvas, .stage .energy-chain, .stage .gamete-journey-scroll, .stage .genetics-grid, .stage .condition-grid, .photon-stage, .stage .conservation-canvas, .stage .projectile-workspace, .lunar-orbit .three-host, .geo-stage .three-host",
      );
    const target =
      subject || visible(destinations[key]) || visible(destinations.settings);
    if (!target) return;
    target.scrollIntoView({
      block:
        subject && target.clientHeight < window.innerHeight - 100
          ? "center"
          : target.matches(".desk-scrub")
            ? "end"
            : "start",
      behavior: "instant",
    });
    if (subject) return;
    const control = target.querySelector(
      "button:not(:disabled), select, input:not(:disabled)",
    );
    control?.focus({ preventScroll: true });
  }
  return (
    <nav className="mobile-learning-nav" aria-label="课堂快捷导航">
      <button aria-label="返回首页" onClick={goHome}>
        首页
      </button>
      <button onClick={() => jump("chapters")}>选章节</button>
      <button onClick={() => jump("scene")}>看实验</button>
      <button className="mobile-play-entry" onClick={() => jump("controls")}>
        播放 / 操作
      </button>
      <button onClick={() => jump("settings")}>调参数</button>
    </nav>
  );
}

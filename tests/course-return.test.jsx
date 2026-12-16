// @vitest-environment jsdom
import React, { act } from "react";
import { createRoot } from "react-dom/client";
import { expect, it, vi } from "vitest";
import App from "../src/App.jsx";
import { THEME_KEY } from "../src/Theme.jsx";
import { loadLaboratory } from "../src/LaboratoryLoader.jsx";

vi.mock("../src/SvgScene.jsx", async (original) => ({
  ...(await original()),
  ContourMap: () => null,
}));
vi.mock("../src/SceneLoader.jsx", () => ({ default: () => null }));
vi.mock("../src/SpatialPreview.jsx", () => ({ default: () => null }));
vi.mock("../src/AnimatedPreview.jsx", async (original) => ({
  ...(await original()),
  default: () => null,
}));

it.each(["contour", "fractions"])(
  "%s keeps history shortcuts and a home action available in class",
  async (id) => {
    globalThis.IS_REACT_ACT_ENVIRONMENT = true;
    vi.stubGlobal("scrollTo", vi.fn());
    vi.stubGlobal(
      "ResizeObserver",
      class {
        observe() {}
        disconnect() {}
      },
    );
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => ({
        ok: true,
        json: async () => ({ likes: {}, entries: [] }),
      })),
    );
    const scroll = Element.prototype.scrollIntoView;
    Element.prototype.scrollIntoView = vi.fn();
    const host = document.createElement("div");
    document.body.append(host);
    const root = createRoot(host);
    try {
      localStorage.clear();
      history.replaceState(null, "", "#" + id);
      await act(async () => {
        if (id === "fractions") await loadLaboratory();
        else await import("../src/GeographyLab.jsx");
        root.render(<App />);
      });
      await act(async () => {
        await vi.dynamicImportSettled();
      });
      await act(() =>
        host.querySelector(".theme-switch button:last-child").click(),
      );
      const key = (target, altKey) => {
        const event = new KeyboardEvent("keydown", {
          key: "ArrowRight",
          bubbles: true,
          cancelable: true,
          altKey,
        });
        target.dispatchEvent(event);
        return event.defaultPrevented;
      };
      if (id === "contour") {
        const chapter = () => host.querySelector(".geo-chapter[aria-current]");
        const initial = chapter();
        await act(() => {
          expect(key(initial, true)).toBe(false);
        });
        expect(chapter()).toBe(initial);
        await act(() => {
          expect(key(initial, false)).toBe(true);
        });
        expect(chapter()).not.toBe(initial);
        await act(() => host.querySelectorAll(".geo-chapter")[7].click());
        const profile = () => host.querySelector(".terrain-profile svg");
        expect(profile().getAttribute("aria-label")).toContain("地形剖面");
        const curve = profile().querySelector('path[stroke="var(--ui-gold)"]');
        expect(curve).toBeTruthy();
        for (const mode of ["first", "last"]) {
          await act(() =>
            host.querySelector(`.theme-switch button:${mode}-child`).click(),
          );
          expect(document.documentElement.dataset.theme).toBe(
            mode === "first" ? "light" : "dark",
          );
          expect(profile().contains(curve)).toBe(true);
        }
        await act(() =>
          host
            .querySelector(".mobile-learning-nav [aria-label='返回首页']")
            .click(),
        );
      } else {
        const knob = host.querySelector('[role="slider"]');
        expect(knob).toBeTruthy();
        await act(() => {
          expect(key(knob, true)).toBe(false);
        });
        await act(() => host.querySelector(".lab-heading .btn").click());
        await act(() =>
          host.querySelector(".presentation .breadcrumb button").click(),
        );
      }
      expect(location.hash).toBe("");
      expect(host.querySelector(".library")).toBeTruthy();
      expect(localStorage.getItem(THEME_KEY)).toBe("dark");
    } finally {
      await act(() => root.unmount());
      host.remove();
      if (scroll) Element.prototype.scrollIntoView = scroll;
      else delete Element.prototype.scrollIntoView;
      vi.unstubAllGlobals();
      localStorage.clear();
    }
  },
  20000,
);

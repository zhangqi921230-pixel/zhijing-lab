// @vitest-environment jsdom
import React, { act } from "react";
import { createRoot } from "react-dom/client";
import { it, expect, vi } from "vitest";
import {
  CommunityProvider,
  LikeButton,
  CommunityNotice,
} from "../src/Community.jsx";

it.each(["html", "empty"])(
  "keeps the lesson available on a 200 %s fallback",
  async (kind) => {
    vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
    vi.stubGlobal("fetch", async () => ({
      ok: true,
      async json() {
        if (kind === "html") throw new SyntaxError("HTML fallback");
        return {};
      },
    }));
    const host = document.createElement("div");
    const root = createRoot(host);
    try {
      await act(async () =>
        root.render(
          <CommunityProvider>
            <LikeButton topic="earthquake" />
            <CommunityNotice />
          </CommunityProvider>,
        ),
      );
      expect(host.querySelector(".topic-like")?.disabled).toBe(true);
      expect(host.textContent).toContain("共建服务暂不可用");
    } finally {
      await act(async () => root.unmount());
      vi.unstubAllGlobals();
    }
  },
);

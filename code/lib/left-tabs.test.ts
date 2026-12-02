// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { describe, expect, it } from "vitest";
import { SIDEBAR_ELEMENTS } from "./constants";
import { LEFT_TABS, leftTabOf } from "./left-tabs";

describe("leftTabOf", () => {
  it("puts the libraries in the assets", () => {
    for (const panel of [
      SIDEBAR_ELEMENTS.images,
      SIDEBAR_ELEMENTS.videos,
      SIDEBAR_ELEMENTS.frames,
      SIDEBAR_ELEMENTS.templates,
      SIDEBAR_ELEMENTS.colorTokens,
      SIDEBAR_ELEMENTS.guides,
    ]) {
      expect(leftTabOf(panel)).toBe("assets");
    }
  });

  it("gives the comments and the chat their own tab", () => {
    expect(leftTabOf(SIDEBAR_ELEMENTS.comments)).toBe("comments");
    expect(leftTabOf(SIDEBAR_ELEMENTS.aiChat)).toBe("agent");
  });

  it("is the file for the rest", () => {
    expect(leftTabOf(SIDEBAR_ELEMENTS.nodeProperties)).toBe("file");
    expect(leftTabOf(SIDEBAR_ELEMENTS.nodesTree)).toBe("file");
    expect(leftTabOf(null)).toBe("file");
  });
});

describe("what a tab opens", () => {
  it("is the library the user was in, or the images", () => {
    expect(LEFT_TABS.assets.open(SIDEBAR_ELEMENTS.frames)).toBe(
      SIDEBAR_ELEMENTS.frames,
    );
    expect(LEFT_TABS.assets.open(SIDEBAR_ELEMENTS.comments)).toBe(
      SIDEBAR_ELEMENTS.images,
    );
    expect(LEFT_TABS.assets.open(null)).toBe(SIDEBAR_ELEMENTS.images);
  });

  it("is the one panel of the others", () => {
    expect(LEFT_TABS.file.open(SIDEBAR_ELEMENTS.images)).toBe(
      SIDEBAR_ELEMENTS.nodeProperties,
    );
    expect(LEFT_TABS.comments.open(null)).toBe(SIDEBAR_ELEMENTS.comments);
    expect(LEFT_TABS.agent.open(null)).toBe(SIDEBAR_ELEMENTS.aiChat);
  });
});

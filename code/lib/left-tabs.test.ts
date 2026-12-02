// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { describe, expect, it } from "vitest";
import { SIDEBAR_ELEMENTS } from "./constants";
import { LEFT_TABS, LEFT_TAB_ORDER, leftTabOf } from "./left-tabs";

describe("leftTabOf", () => {
  it("puts only the images and the videos in the assets", () => {
    expect(leftTabOf(SIDEBAR_ELEMENTS.images)).toBe("assets");
    expect(leftTabOf(SIDEBAR_ELEMENTS.videos)).toBe("assets");
  });

  it("gives each of the others a tab of its own", () => {
    expect(leftTabOf(SIDEBAR_ELEMENTS.frames)).toBe("frames");
    expect(leftTabOf(SIDEBAR_ELEMENTS.guides)).toBe("guides");
    expect(leftTabOf(SIDEBAR_ELEMENTS.templates)).toBe("templates");
    expect(leftTabOf(SIDEBAR_ELEMENTS.colorTokens)).toBe("colors");
    expect(leftTabOf(SIDEBAR_ELEMENTS.comments)).toBe("comments");
    expect(leftTabOf(SIDEBAR_ELEMENTS.aiChat)).toBe("agent");
  });

  it("is the room for the rest", () => {
    expect(leftTabOf(SIDEBAR_ELEMENTS.nodeProperties)).toBe("room");
    expect(leftTabOf(SIDEBAR_ELEMENTS.nodesTree)).toBe("room");
    expect(leftTabOf(null)).toBe("room");
  });
});

describe("what a tab opens", () => {
  it("is the image or the video the user was in, or the images", () => {
    expect(LEFT_TABS.assets.open(SIDEBAR_ELEMENTS.videos)).toBe(
      SIDEBAR_ELEMENTS.videos,
    );
    expect(LEFT_TABS.assets.open(SIDEBAR_ELEMENTS.frames)).toBe(
      SIDEBAR_ELEMENTS.images,
    );
    expect(LEFT_TABS.assets.open(null)).toBe(SIDEBAR_ELEMENTS.images);
  });

  it("is the one panel of the others", () => {
    expect(LEFT_TABS.room.open(SIDEBAR_ELEMENTS.images)).toBe(
      SIDEBAR_ELEMENTS.nodeProperties,
    );
    expect(LEFT_TABS.frames.open(null)).toBe(SIDEBAR_ELEMENTS.frames);
    expect(LEFT_TABS.guides.open(null)).toBe(SIDEBAR_ELEMENTS.guides);
    expect(LEFT_TABS.templates.open(null)).toBe(SIDEBAR_ELEMENTS.templates);
    expect(LEFT_TABS.colors.open(null)).toBe(SIDEBAR_ELEMENTS.colorTokens);
    expect(LEFT_TABS.comments.open(null)).toBe(SIDEBAR_ELEMENTS.comments);
    expect(LEFT_TABS.agent.open(null)).toBe(SIDEBAR_ELEMENTS.aiChat);
  });

  it("are in the order of the strip", () => {
    expect(LEFT_TAB_ORDER).toEqual([
      "room",
      "assets",
      "frames",
      "guides",
      "templates",
      "colors",
      "comments",
      "agent",
    ]);
  });
});

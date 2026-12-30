// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { beforeEach, describe, expect, it, vi } from "vitest";

// the part of the SDK that is used: a deep merge into a new object
const { merge } = vi.hoisted(() => {
  type Plain = Record<string, unknown>;
  const merge = (a: Plain, b: Plain): Plain => {
    const out: Plain = {};
    for (const key of new Set([...Object.keys(a), ...Object.keys(b)])) {
      const x = a[key];
      const y = b[key];
      out[key] =
        x && y && typeof x === "object" && typeof y === "object"
          ? merge(x as Plain, y as Plain)
          : (y ?? (x && typeof x === "object" ? merge(x as Plain, {}) : x));
    }
    return out;
  };
  return { merge };
});

vi.mock("@inditextech/weave-sdk", () => ({ mergeExceptArrays: merge }));
vi.mock("@/store/store", () => ({
  BACKGROUND_COLOR: { WHITE: "#ffffff", GRAY: "#d6d6d6" },
}));

import { getSessionConfig, setSessionConfig } from "./session-config";

describe("getSessionConfig", () => {
  beforeEach(() => localStorage.clear());

  it("starts a room from the defaults", () => {
    const config = getSessionConfig("a");
    expect(config.grid.enabled).toBe(false);
    expect(config.ui.diagnostics.visible).toBe(false);
    expect(config.ui.usersPointers.visible).toBe(true);
  });

  it("starts with the guides shown and round grid dots", () => {
    const config = getSessionConfig("a");
    expect(config.ui.guides.visible).toBe(true);
    expect(config.grid.dotsKind).toBe("circle");
  });

  it("starts with the prompt of the AI chat hidden", () => {
    expect(getSessionConfig("a").ai.prompt.hidden).toBe(true);
  });

  it("keeps the prompt shown or hidden as the room left it", () => {
    localStorage.setItem(
      "weave.js_a_config",
      JSON.stringify({ ai: { prompt: { hidden: false } } }),
    );
    expect(getSessionConfig("a").ai.prompt.hidden).toBe(false);
  });

  it("does not read the old name, which said the opposite", () => {
    localStorage.setItem(
      "weave.js_a_config",
      JSON.stringify({ ai: { prompt: { visible: false } } }),
    );
    expect(getSessionConfig("a").ai.prompt.hidden).toBe(true);
  });

  it("does not carry what one room changed to the next", () => {
    const first = getSessionConfig("a");
    first.grid.enabled = true;
    first.ui.diagnostics.visible = true;
    setSessionConfig("a", first);

    const second = getSessionConfig("b");
    expect(second.grid.enabled).toBe(false);
    expect(second.ui.diagnostics.visible).toBe(false);
  });

  it("keeps what a room changed, with the keys it did not have filled in", () => {
    localStorage.setItem(
      "weave.js_a_config",
      JSON.stringify({ grid: { enabled: true } }),
    );
    const config = getSessionConfig("a");
    expect(config.grid.enabled).toBe(true);
    expect(config.grid.type).toBe("lines");
    expect(config.ui.diagnostics.visible).toBe(false);
  });
});

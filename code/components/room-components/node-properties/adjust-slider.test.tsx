// SPDX-FileCopyrightText: 2026 2026 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { AdjustSlider } from "./adjust-slider";

const onChange = vi.fn();
const saturation = (value: number) => {
  render(
    <AdjustSlider
      label="Saturation"
      value={value}
      neutral={100}
      min={0}
      max={400}
      step={1}
      onChange={onChange}
    />,
  );
  return screen.getByRole("slider");
};
const position = (slider: HTMLElement) =>
  Number(slider.getAttribute("aria-valuenow")) /
  Number(slider.getAttribute("aria-valuemax"));

describe("AdjustSlider", () => {
  beforeAll(() => {
    globalThis.ResizeObserver = class {
      observe() {}
      unobserve() {}
      disconnect() {}
    };
  });
  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it.each([
    [0, 0],
    [100, 0.5],
    [250, 0.75],
    [400, 1],
  ])("puts saturation %d%% at %d of the track", (value, expected) => {
    expect(position(saturation(value))).toBe(expected);
  });

  it("reports real values at both ends", () => {
    const slider = saturation(100);

    fireEvent.keyDown(slider, { key: "End" });
    expect(onChange).toHaveBeenLastCalledWith(400);
    fireEvent.keyDown(slider, { key: "Home" });
    expect(onChange).toHaveBeenLastCalledWith(0);
  });
});

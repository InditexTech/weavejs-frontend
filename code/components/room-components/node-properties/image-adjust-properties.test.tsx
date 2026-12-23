// SPDX-FileCopyrightText: 2026 2026 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";

let availability: Record<string, unknown>;
let adjustingNodeId: string | null = null;
const setValues = vi.fn();
let session: Record<string, unknown> = {};

vi.mock("@inditextech/weave-react", () => ({
  useWeave: (selector: (s: unknown) => unknown) =>
    selector({ selection: { node: { key: "n1" } }, connection: {} }),
}));
vi.mock("@/store/store", () => {
  const state = () => ({
    adjustingNodeId,
    setAdjustingNodeId: vi.fn(),
    copyMode: false,
  });
  const hook = (selector: (s: unknown) => unknown) => selector(state());
  hook.getState = state;
  return { useCollaborationRoom: hook };
});
vi.mock("../hooks/use-adjust-availability", () => ({
  useAdjustAvailability: () => availability,
}));
vi.mock("../hooks/use-image-adjustments", () => ({
  useImageAdjustments: () => session,
}));
vi.mock("../inputs/input-color", () => ({ InputColor: () => null }));
vi.mock("../inputs/input-number", () => ({
  InputNumber: ({ label, disabled }: { label: string; disabled: boolean }) => (
    <input aria-label={label} disabled={disabled} readOnly />
  ),
}));
vi.mock("./adjust-slider", () => ({ AdjustSlider: () => null }));
vi.mock("./image-tools-properties", () => ({
  ImageOperations: () => <button type="button">Flip</button>,
}));

import { ImageAdjustProperties } from "./image-adjust-properties";
import { NEUTRAL_ADJUSTMENTS } from "@/lib/image-adjustments/constants";

const node = { props: { imageURL: "/a" } };
const button = (name: string) =>
  screen.getByRole("button", { name }) as HTMLButtonElement;
const adjusting = (values = NEUTRAL_ADJUSTMENTS, changed = false) => {
  availability = { adjustable: true, node };
  adjustingNodeId = "n1";
  session = { values, changed, setValues, applying: false };
  render(<ImageAdjustProperties />);
};

describe("ImageAdjustProperties", () => {
  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
    adjustingNodeId = null;
  });

  it("shows the controls without opening anything", () => {
    adjusting();

    expect(button("Warm")).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Apply" })).toBeNull();
    expect(
      screen.queryByRole("button", { name: "Back to original" }),
    ).toBeNull();
  });

  it("offers to apply or cancel once changed", () => {
    adjusting({ ...NEUTRAL_ADJUSTMENTS, brightness: 10 }, true);

    expect(button("Apply").disabled).toBe(false);
    expect(button("Cancel").disabled).toBe(false);
  });

  it("goes back to the original once adjusted", () => {
    const reset = vi.fn();
    availability = {
      adjustable: true,
      node: { props: { imageURL: "/b", adjustments: NEUTRAL_ADJUSTMENTS } },
    };
    session = { values: NEUTRAL_ADJUSTMENTS, setValues, reset };
    render(<ImageAdjustProperties />);

    fireEvent.click(button("Back to original"));
    expect(reset).toHaveBeenCalled();
  });

  it("says why it cannot be adjusted", () => {
    availability = {
      adjustable: true,
      node,
      reason: "Color adjustments don't work on animated GIFs",
    };
    render(<ImageAdjustProperties />);

    expect(
      screen.getByText("Color adjustments don't work on animated GIFs"),
    ).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Warm" })).toBeNull();
  });

  it("dims saturation and temperature under a recolour", () => {
    adjusting({ ...NEUTRAL_ADJUSTMENTS, recolor: { type: "sepia" } }, true);

    const slider = (name: string) =>
      screen.getByRole("textbox", { name }) as HTMLInputElement;
    expect(slider("Saturation").disabled).toBe(true);
    expect(slider("Temperature").disabled).toBe(true);
    expect(slider("Brightness").disabled).toBe(false);
  });

  it("offers the image operations, even if it cannot be adjusted", () => {
    availability = {
      adjustable: true,
      node: { props: { nodeType: "image" } },
      reason: "Color adjustments don't work on animated GIFs",
    };
    render(<ImageAdjustProperties />);

    expect(button("Flip")).toBeTruthy();
  });

  it("toggles negate on top of any color effect", () => {
    const negate = () => screen.getByRole("button", { name: "Invert colors" });
    adjusting();

    fireEvent.click(negate());
    expect(setValues).toHaveBeenLastCalledWith({ negate: true });
    fireEvent.click(button("Grayscale"));
    expect(setValues).toHaveBeenLastCalledWith({
      recolor: { type: "grayscale" },
    });
    cleanup();

    adjusting({ ...NEUTRAL_ADJUSTMENTS, negate: true }, true);
    expect(button("None").getAttribute("aria-pressed")).toBe("true");
    fireEvent.click(button("None"));
    expect(setValues).toHaveBeenLastCalledWith({ recolor: null });
    fireEvent.click(negate());
    expect(setValues).toHaveBeenLastCalledWith({ negate: false });
  });

  it("applies a preset, keeping the recolour", () => {
    adjusting();

    fireEvent.click(button("Warm"));
    expect(setValues).toHaveBeenCalledWith({
      ...NEUTRAL_ADJUSTMENTS,
      temperature: 5000,
    });
  });

  it("resets the sliders only once one has moved", () => {
    adjusting();
    expect(screen.queryByRole("button", { name: "Reset sliders" })).toBeNull();
    cleanup();

    adjusting({ ...NEUTRAL_ADJUSTMENTS, brightness: 10 }, true);
    fireEvent.click(button("Reset sliders"));
    expect(setValues).toHaveBeenCalledWith({
      sharpness: 0,
      brightness: 0,
      contrast: 0,
      saturation: 100,
      temperature: 6500,
    });
  });
});

// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render } from "@testing-library/react";

let actualAction: string | undefined = "fuzzyMaskTool";

vi.mock("@inditextech/weave-react", () => ({
  useWeave: (selector: (s: unknown) => unknown) =>
    selector({ instance: undefined, actions: { actual: actualAction } }),
}));
vi.mock("@/components/ui/slider", () => ({ Slider: () => null }));

import { MaskSlider } from "./mask-slider";
import { useIAChat } from "@/store/ia-chat";

const bottom = (container: HTMLElement) =>
  (container.firstElementChild as HTMLElement).style.bottom;

describe("MaskSlider", () => {
  afterEach(() => {
    cleanup();
    actualAction = "fuzzyMaskTool";
    useIAChat.setState({ promptHeight: 0 });
  });

  it("is there only for the mask tool", () => {
    actualAction = "selectionTool";
    const { container } = render(<MaskSlider />);
    expect(container.firstElementChild).toBeNull();
  });

  it("sits 72px above the bottom", () => {
    const { container } = render(<MaskSlider />);
    expect(bottom(container)).toBe("72px");
  });

  it("sits above the AI prompt, with a gap", () => {
    useIAChat.setState({ promptHeight: 124 });
    const { container } = render(<MaskSlider />);
    expect(bottom(container)).toBe("204px");
  });
});

// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";

vi.mock("@inditextech/weave-react", () => ({
  useWeave: (selector: (s: unknown) => unknown) =>
    selector({ selection: { active: false } }),
}));
vi.mock("../hooks/use-is-touch-device", () => ({
  useIsTouchDevice: () => true,
}));

import { labelName, ToolbarButton } from "./toolbar-button";

const Icon = () => <svg data-testid="icon" />;

describe("labelName", () => {
  it("is the title of the tooltip, without the shortcut next to it", () => {
    expect(
      labelName(
        <div className="flex gap-3">
          <p>Zoom in</p>
          ⇧↓
        </div>,
      ),
    ).toBe("Zoom in");
  });

  it("reads a title that depends on the state", () => {
    const shown = false;
    expect(labelName(<p>{shown ? "Hide grid" : "Show grid"}</p>)).toBe(
      "Show grid",
    );
  });

  it("falls back to all the text, and to nothing", () => {
    expect(labelName("Undo")).toBe("Undo");
    expect(labelName(<span>Redo</span>)).toBe("Redo");
    expect(labelName(undefined)).toBeUndefined();
    expect(labelName(<div />)).toBeUndefined();
  });
});

describe("ToolbarButton", () => {
  afterEach(cleanup);

  it("is named by its tooltip", () => {
    render(
      <ToolbarButton
        icon={<Icon />}
        label={
          <div>
            <p>Fit to screen</p>⇧1
          </div>
        }
        onClick={() => {}}
      />,
    );
    expect(screen.getByRole("button", { name: "Fit to screen" })).toBeTruthy();
  });

  it("takes the name it is given over the tooltip", () => {
    render(
      <ToolbarButton
        icon={<Icon />}
        label={<p>Long tooltip</p>}
        ariaLabel="Close panel"
        onClick={() => {}}
      />,
    );
    expect(screen.getByRole("button", { name: "Close panel" })).toBeTruthy();
  });

  it("says whether a toggle is pressed, and only a toggle", () => {
    const { rerender } = render(
      <ToolbarButton icon={<Icon />} ariaLabel="Move" onClick={() => {}} />,
    );
    expect(screen.getByRole("button").hasAttribute("aria-pressed")).toBe(false);

    rerender(
      <ToolbarButton
        icon={<Icon />}
        ariaLabel="Move"
        pressed
        onClick={() => {}}
      />,
    );
    expect(screen.getByRole("button").getAttribute("aria-pressed")).toBe(
      "true",
    );

    rerender(
      <ToolbarButton
        icon={<Icon />}
        ariaLabel="Move"
        pressed={false}
        onClick={() => {}}
      />,
    );
    expect(screen.getByRole("button").getAttribute("aria-pressed")).toBe(
      "false",
    );
  });

  it("is 28px to hit when small and 40px when medium", () => {
    const { rerender } = render(
      <ToolbarButton icon={<Icon />} ariaLabel="A" onClick={() => {}} />,
    );
    expect(screen.getByRole("button").className).toContain("h-[28px]");
    expect(screen.getByRole("button").className).toContain("min-w-[28px]");

    rerender(
      <ToolbarButton
        icon={<Icon />}
        ariaLabel="A"
        size="medium"
        onClick={() => {}}
      />,
    );
    expect(screen.getByRole("button").className).toContain("h-[40px]");
  });
});

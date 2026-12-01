// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";

let actualAction = "brushTool";
let flag = true;

vi.mock("@inditextech/weave-react", () => ({
  useWeave: (selector: (s: unknown) => unknown) =>
    selector({
      instance: {},
      selection: { node: undefined, nodes: [] },
      actions: { actual: actualAction },
    }),
}));
vi.mock("@/store/store", () => ({
  useCollaborationRoom: (selector: (s: unknown) => unknown) =>
    selector({
      nodeProperties: { action: "create", createProps: {} },
    }),
}));
vi.mock("@/lib/pens-eraser/availability", () => ({
  get PENS_AND_ERASER_AVAILABLE() {
    return flag;
  },
}));
vi.mock("../inputs/input-color", () => ({
  InputColor: ({ label }: { label: string }) => <div>{label}</div>,
}));
vi.mock("./../inputs/input-color", () => ({
  InputColor: ({ label }: { label: string }) => <div>{label}</div>,
}));

import { FillProperties } from "./fill-properties";

describe("FillProperties with the pens", () => {
  afterEach(() => {
    cleanup();
    actualAction = "brushTool";
    flag = true;
  });

  it("is not shown for the brush: the pen section has its colour", () => {
    render(<FillProperties />);
    expect(screen.queryByText("Fill color (#RGBA)")).toBeNull();
  });

  it("is shown for the brush when the pens are off", () => {
    flag = false;
    render(<FillProperties />);
    expect(screen.getByText("Fill color (#RGBA)")).toBeTruthy();
  });

  it("is shown for a rectangle", () => {
    actualAction = "rectangleTool";
    render(<FillProperties />);
    expect(screen.getByText("Fill color (#RGBA)")).toBeTruthy();
  });
});

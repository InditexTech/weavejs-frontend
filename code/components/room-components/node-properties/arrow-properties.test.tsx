// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";

type Node = { key: string; type: string; props: Record<string, unknown> };

let node: Node | undefined;
let actualAction: string | undefined = "selectionTool";
let propertiesAction: "update" | "create" = "update";

vi.mock("@inditextech/weave-react", () => ({
  useWeave: (selector: (s: unknown) => unknown) =>
    selector({
      instance: {},
      selection: { node },
      actions: { actual: actualAction },
    }),
}));
vi.mock("@/store/store", () => ({
  useCollaborationRoom: (selector: (s: unknown) => unknown) =>
    selector({
      nodeProperties: { action: propertiesAction, createProps: {} },
    }),
}));
vi.mock("../inputs/input-color", () => ({
  InputColor: ({ label }: { label: string }) => <div>{label}</div>,
}));
vi.mock("../inputs/input-select", () => ({
  default: ({ label }: { label: string }) => <div>{label}</div>,
}));

import { ArrowProperties, hasTips } from "./arrow-properties";

const selected = (type: string): Node => ({ key: "n1", type, props: {} });

describe("ArrowProperties", () => {
  afterEach(() => {
    cleanup();
    node = undefined;
    actualAction = "selectionTool";
    propertiesAction = "update";
  });

  it("is not shown for a rectangle, which has no tips to style", () => {
    node = selected("rectangle");
    render(<ArrowProperties />);
    expect(screen.queryByText("Start")).toBeNull();
    expect(screen.queryByText("End")).toBeNull();
    expect(screen.queryByText("Color")).toBeNull();
  });

  it.each(["ellipse", "star", "frame", "group", "sticky-note", "video"])(
    "is not shown for a %s",
    (type) => {
      node = selected(type);
      render(<ArrowProperties />);
      expect(screen.queryByText("Start")).toBeNull();
    },
  );

  it("is shown for a line, with its start and its end", () => {
    node = selected("stroke-single");
    render(<ArrowProperties />);
    expect(screen.getByText("Start")).toBeTruthy();
    expect(screen.getByText("End")).toBeTruthy();
  });

  it("is shown while a connector is being created", () => {
    propertiesAction = "create";
    actualAction = "connectorTool";
    render(<ArrowProperties />);
    expect(screen.getByText("Start")).toBeTruthy();
  });

  it.each(["strokeTool", "arrowTool"])(
    "is shown while %s draws, as it is once drawn",
    (tool) => {
      propertiesAction = "create";
      actualAction = tool;
      render(<ArrowProperties />);
      expect(screen.getByText("Start")).toBeTruthy();
      expect(screen.getByText("End")).toBeTruthy();
    },
  );

  it("is not shown while any other tool creates a shape", () => {
    propertiesAction = "create";
    actualAction = "rectangleTool";
    render(<ArrowProperties />);
    expect(screen.queryByText("Start")).toBeNull();
  });
});

describe("hasTips", () => {
  it("lets the lines and the arrows through, and what is being created", () => {
    expect(hasTips({ key: "a", type: "stroke-single" })).toBe(true);
    expect(hasTips({ key: "a", type: "arrow" })).toBe(true);
    expect(hasTips({ key: "creating", type: "undefined" })).toBe(true);
    expect(hasTips({ key: "a", type: "rectangle" })).toBe(false);
    expect(hasTips({ key: "a", type: "connector" })).toBe(false);
  });
});

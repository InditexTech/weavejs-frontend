// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { afterEach, describe, expect, it } from "vitest";
import { toolHint, useToolHint } from "./tool-hint";

describe("toolHint", () => {
  afterEach(() => useToolHint.setState({ hint: null }));

  it("shows what a tool asks, and takes it away when the tool is done", () => {
    const id = toolHint.show("Add a rectangle", "Click to add it.");
    expect(useToolHint.getState().hint).toMatchObject({
      title: "Add a rectangle",
      description: "Click to add it.",
    });

    toolHint.dismiss(id);
    expect(useToolHint.getState().hint).toBeNull();
  });

  it("shows one hint at a time: the last", () => {
    toolHint.show("Add a rectangle");
    toolHint.show("Add an ellipse");
    expect(useToolHint.getState().hint?.title).toBe("Add an ellipse");
  });

  it("does not let a tool take away the hint of the next one", () => {
    const rectangle = toolHint.show("Add a rectangle");
    toolHint.show("Add an ellipse");

    toolHint.dismiss(rectangle);
    expect(useToolHint.getState().hint?.title).toBe("Add an ellipse");
  });

  it("gives every hint its own id", () => {
    const first = toolHint.show("One");
    const second = toolHint.show("Two");
    expect(second).not.toBe(first);
  });
});

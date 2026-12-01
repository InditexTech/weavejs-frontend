// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { afterEach, describe, expect, it } from "vitest";
import { act, cleanup, render, screen } from "@testing-library/react";
import { useContextBar } from "@/store/context-bar";
import { ContextBarSlot } from "./context-bar-slot";

const rowElement = () => {
  const element = document.createElement("div");
  document.body.appendChild(element);
  return element;
};

describe("ContextBarSlot", () => {
  afterEach(() => {
    cleanup();
    useContextBar.setState({
      rows: { hint: null, main: null, format: null },
      occupied: { hint: 0, main: 0, format: 0 },
    });
    document.body.innerHTML = "";
  });

  it("shows nothing while the bar has no row for it", () => {
    render(
      <ContextBarSlot row="main">
        <p>Remove</p>
      </ContextBarSlot>,
    );
    expect(screen.queryByText("Remove")).toBeNull();
  });

  it("shows what it is given in the row of the bar", () => {
    const main = rowElement();
    const format = rowElement();
    act(() => {
      useContextBar.getState().setRow("main", main);
      useContextBar.getState().setRow("format", format);
    });

    render(
      <ContextBarSlot row="format">
        <p>Bold</p>
      </ContextBarSlot>,
    );

    expect(format.textContent).toBe("Bold");
    expect(main.textContent).toBe("");
  });

  it("passes what it is given to the element that holds the children", () => {
    const format = rowElement();
    act(() => useContextBar.getState().setRow("format", format));

    render(
      <ContextBarSlot row="format" data-weave-text-edit-keep="">
        <p>Bold</p>
      </ContextBarSlot>,
    );

    expect(format.querySelector("[data-weave-text-edit-keep]")).not.toBeNull();
  });

  it("counts the row as occupied while it is mounted", () => {
    const main = rowElement();
    act(() => useContextBar.getState().setRow("main", main));
    const occupied = () => useContextBar.getState().occupied;

    const first = render(
      <ContextBarSlot row="main">
        <p>One</p>
      </ContextBarSlot>,
    );
    const second = render(
      <ContextBarSlot row="main">
        <p>Two</p>
      </ContextBarSlot>,
    );
    expect(occupied()).toEqual({ hint: 0, main: 2, format: 0 });

    first.unmount();
    expect(occupied()).toEqual({ hint: 0, main: 1, format: 0 });
    second.unmount();
    expect(occupied()).toEqual({ hint: 0, main: 0, format: 0 });
  });
});

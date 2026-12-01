// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { describe, expect, it } from "vitest";
import { inspectorOnSelection } from "./inspector-auto";

const base = {
  hadSelection: false,
  hasSelection: false,
  open: false,
  autoOpened: false,
};

describe("inspectorOnSelection", () => {
  it("opens with the properties when something gets selected", () => {
    expect(inspectorOnSelection({ ...base, hasSelection: true })).toEqual({
      open: true,
      autoOpened: true,
      showProperties: true,
    });
  });

  it("closes when the selection goes, if it opened by itself", () => {
    expect(
      inspectorOnSelection({
        hadSelection: true,
        hasSelection: false,
        open: true,
        autoOpened: true,
      }),
    ).toEqual({ open: false, autoOpened: false, showProperties: false });
  });

  it("stays open when the user opened it", () => {
    expect(
      inspectorOnSelection({
        hadSelection: true,
        hasSelection: false,
        open: true,
        autoOpened: false,
      }).open,
    ).toBe(true);
  });

  it("does not take over a sidebar that is already open", () => {
    expect(
      inspectorOnSelection({ ...base, hasSelection: true, open: true }),
    ).toEqual({ open: true, autoOpened: false, showProperties: false });
  });

  it("does not open again while the selection changes from one thing to another", () => {
    expect(
      inspectorOnSelection({
        hadSelection: true,
        hasSelection: true,
        open: false,
        autoOpened: false,
      }).open,
    ).toBe(false);
  });

  it("forgets that it opened when the user closes it", () => {
    expect(
      inspectorOnSelection({
        hadSelection: true,
        hasSelection: true,
        open: false,
        autoOpened: true,
      }).autoOpened,
    ).toBe(false);
  });
});

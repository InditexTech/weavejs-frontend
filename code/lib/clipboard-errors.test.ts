// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { describe, expect, it } from "vitest";
import { clipboardErrorMessage } from "./clipboard-errors";

const withCause = (cause: string) => new Error("x", { cause });

describe("clipboardErrorMessage", () => {
  it("explains a blocked clipboard without asking to retry", () => {
    for (const action of ["copy", "paste"] as const) {
      const message = clipboardErrorMessage(
        withCause("ClipboardAccessBlocked"),
        action,
      );
      expect(message).toContain("blocking the clipboard");
      expect(message).toContain("site settings");
      expect(message).toContain("Ctrl/⌘+C and V");
      expect(message).not.toContain("Try again");
    }
  });

  it("tells an unavailable API apart, with no settings hint", () => {
    const message = clipboardErrorMessage(
      withCause("ClipboardApiUnavailable"),
      "paste",
    );
    expect(message).toContain("isn't available");
    expect(message).not.toContain("site settings");
  });

  it("keeps the generic message for other errors", () => {
    expect(clipboardErrorMessage(new Error("boom"), "paste")).toBe(
      "Couldn't read from the clipboard. Try again.",
    );
    expect(clipboardErrorMessage(new Error("boom"), "copy")).toBe(
      "Couldn't copy to the clipboard. Try again.",
    );
    expect(clipboardErrorMessage(undefined, "paste")).toBe(
      "Couldn't read from the clipboard. Try again.",
    );
  });
});

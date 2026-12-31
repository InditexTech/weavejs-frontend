// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { describe, expect, it } from "vitest";
import { isReadingPage } from "./legal-pages";

describe("isReadingPage", () => {
  it("is true for the legal documents, their versions and the help", () => {
    for (const path of [
      "/legal-notice",
      "/legal-notice/",
      "/privacy-policy/1.0",
      "/cookies-policy",
      "/help",
    ]) {
      expect(isReadingPage(path)).toBe(true);
    }
  });

  it("is false for everything else", () => {
    for (const path of [
      "/",
      "/rooms",
      "/rooms/abc",
      "/use-cases",
      "/use-cases/design-review",
      "/features",
      "/legal-notice/a/b",
      "/help/more",
      "/privacy-policy-evil",
    ]) {
      expect(isReadingPage(path)).toBe(false);
    }
  });
});

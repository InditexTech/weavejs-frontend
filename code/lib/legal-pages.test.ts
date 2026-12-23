// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { describe, expect, it } from "vitest";
import { isOpenWhileLegalPending } from "./legal-pages";

describe("isOpenWhileLegalPending", () => {
  it("lets the legal documents, their versions and the help through", () => {
    for (const path of [
      "/legal-notice",
      "/legal-notice/",
      "/privacy-policy/1.0",
      "/cookies-policy",
      "/help",
    ]) {
      expect(isOpenWhileLegalPending(path)).toBe(true);
    }
  });

  it("keeps everything that needs a session behind the review", () => {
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
      expect(isOpenWhileLegalPending(path)).toBe(false);
    }
  });
});

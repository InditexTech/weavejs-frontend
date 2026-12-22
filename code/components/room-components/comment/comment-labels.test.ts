// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { describe, expect, it } from "vitest";
import { deleteQuestion, repliesLabel } from "./comment-labels";

describe("repliesLabel", () => {
  it("is singular for one and separates thousands", () => {
    expect(repliesLabel(1)).toBe("1 reply");
    expect(repliesLabel(3)).toBe("3 replies");
    expect(repliesLabel(1284)).toBe("1,284 replies");
  });
});

describe("deleteQuestion", () => {
  it("says what a comment takes with it, and nothing for a reply", () => {
    expect(deleteQuestion("comment", 0)).toBe("Delete this comment?");
    expect(deleteQuestion("comment", 1)).toBe(
      "Delete this comment and its 1 reply?",
    );
    expect(deleteQuestion("comment", 3)).toBe(
      "Delete this comment and its 3 replies?",
    );
    expect(deleteQuestion("reply", 3)).toBe("Delete this reply?");
  });
});

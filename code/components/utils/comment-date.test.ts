// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { describe, expect, it } from "vitest";
import { commentDateTitle, formatCommentDate } from "./comment-date";

const now = new Date("2026-12-11T12:00:00Z");

describe("formatCommentDate", () => {
  it("says just now for a fresh comment", () => {
    expect(formatCommentDate("2026-12-11T11:59:50Z", now)).toBe("just now");
  });

  it("is relative up to a week", () => {
    expect(formatCommentDate("2026-12-11T11:48:00Z", now)).toBe(
      "12 minutes ago",
    );
    expect(formatCommentDate("2026-12-06T12:00:00Z", now)).toBe("5 days ago");
  });

  it("is an absolute date after a week", () => {
    expect(formatCommentDate("2023-03-04T09:12:00Z", now)).toBe("Mar 4, 2023");
  });

  it("does not throw on a missing or malformed date", () => {
    expect(formatCommentDate(undefined, now)).toBe("Unknown date");
    expect(formatCommentDate(null, now)).toBe("Unknown date");
    expect(formatCommentDate("", now)).toBe("Unknown date");
    expect(formatCommentDate("not a date", now)).toBe("Unknown date");
  });
});

describe("commentDateTitle", () => {
  it("returns the full timestamp, or nothing for an invalid date", () => {
    expect(commentDateTitle("2026-12-11T12:00:00Z")).toMatch(
      /^2026-12-11T\d\d:00:00[+-]\d\d:\d\d$/,
    );
    expect(commentDateTitle("nope")).toBeUndefined();
  });
});

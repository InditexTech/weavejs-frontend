// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { describe, expect, it } from "vitest";
import { pluralize, timeAgo } from "./room-format";

const NOW = new Date("2026-11-30T12:00:00Z").getTime();
const ago = (ms: number) => new Date(NOW - ms).toISOString();

describe("pluralize", () => {
  it("only pluralises when the count is not one", () => {
    expect(pluralize(1, "page")).toBe("1 page");
    expect(pluralize(0, "page")).toBe("0 pages");
    expect(pluralize(3, "room")).toBe("3 rooms");
  });
});

describe("timeAgo", () => {
  it("says just now for the last minute", () => {
    expect(timeAgo(ago(20_000), NOW)).toBe("just now");
  });

  it("uses the biggest fitting unit", () => {
    expect(timeAgo(ago(5 * 60_000), NOW)).toBe("5 minutes ago");
    expect(timeAgo(ago(3 * 3600_000), NOW)).toBe("3 hours ago");
    expect(timeAgo(ago(24 * 3600_000), NOW)).toBe("yesterday");
    expect(timeAgo(ago(3 * 24 * 3600_000), NOW)).toBe("3 days ago");
    expect(timeAgo(ago(14 * 24 * 3600_000), NOW)).toBe("2 weeks ago");
  });

  it("is empty for an invalid date", () => {
    expect(timeAgo("nope", NOW)).toBe("");
  });
});

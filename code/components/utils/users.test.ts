// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { describe, expect, it } from "vitest";
import { getDisplayName, getInitials, isCommentOwner } from "./users";

describe("isCommentOwner", () => {
  it("matches the author by user id, not by name", () => {
    const comment = { userId: "u1", userMetadata: { id: "u1" } };
    expect(isCommentOwner(comment, "u1")).toBe(true);
    expect(isCommentOwner(comment, "u2")).toBe(false);
  });

  it("falls back to the id in the metadata", () => {
    expect(isCommentOwner({ userMetadata: { id: "u1" } }, "u1")).toBe(true);
  });

  it("is false without a comment or a signed-in user", () => {
    expect(isCommentOwner(undefined, "u1")).toBe(false);
    expect(isCommentOwner({ userId: "u1" }, undefined)).toBe(false);
  });
});

describe("getInitials", () => {
  it("uses first and last initial, or two letters of one name", () => {
    expect(getInitials("Jesus Perez")).toBe("JP");
    expect(getInitials("Jesus")).toBe("JE");
    expect(getInitials("")).toBe("?");
  });

  it("skips a generational suffix", () => {
    expect(getInitials("Christopher Alexander Montgomery III")).toBe("CM");
    expect(getInitials("Martin Luther King Jr.")).toBe("MK");
  });

  it("does not split an emoji or a ZWJ sequence", () => {
    expect(getInitials("🦊 Fox")).toBe("🦊F");
    expect(getInitials("👩🏽‍💻 Priya")).toBe("👩🏽‍💻P");
  });

  it("takes one character of a name without spaces in CJK", () => {
    expect(getInitials("王秀英")).toBe("王");
  });

  it("ignores extra spaces and keeps accents", () => {
    expect(getInitials("  Sam   Lee ")).toBe("SL");
    expect(getInitials("Ólafur Darri Ólafsson")).toBe("ÓÓ");
    expect(getInitials("dana")).toBe("DA");
    expect(getInitials("J")).toBe("J");
  });
});

describe("getDisplayName", () => {
  it("falls back to Unknown user for a missing or blank name", () => {
    expect(getDisplayName({ name: "  Ana  " })).toBe("Ana");
    expect(getDisplayName({ name: "" })).toBe("Unknown user");
    expect(getDisplayName({ name: "   " })).toBe("Unknown user");
    expect(getDisplayName(undefined)).toBe("Unknown user");
  });
});

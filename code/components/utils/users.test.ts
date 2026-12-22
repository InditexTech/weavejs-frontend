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
  it.each([
    // first and last initial, or two letters of one name
    ["Jesus Perez", "JP"],
    ["Jesus", "JE"],
    ["", "?"],
    // a generational suffix is skipped
    ["Christopher Alexander Montgomery III", "CM"],
    ["Martin Luther King Jr.", "MK"],
    // an emoji or a ZWJ sequence is not split
    ["🦊 Fox", "🦊F"],
    ["👩🏽‍💻 Priya", "👩🏽‍💻P"],
    // one character of a name without spaces in CJK
    ["王秀英", "王"],
    // extra spaces are ignored and accents are kept
    ["  Sam   Lee ", "SL"],
    ["Ólafur Darri Ólafsson", "ÓÓ"],
    ["dana", "DA"],
    ["J", "J"],
  ])("gives %j the initials %j", (name, initials) => {
    expect(getInitials(name)).toBe(initials);
  });
});

describe("getDisplayName", () => {
  it.each([
    [{ name: "  Ana  " }, "Ana"],
    [{ name: "" }, "Unknown user"],
    [{ name: "   " }, "Unknown user"],
    [undefined, "Unknown user"],
  ])("shows %j as %j", (user, shown) => {
    expect(getDisplayName(user)).toBe(shown);
  });
});

// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { describe, expect, it } from "vitest";
import { getInitials, isCommentOwner } from "./users";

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
});

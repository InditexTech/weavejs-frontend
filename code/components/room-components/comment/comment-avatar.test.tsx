// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render } from "@testing-library/react";
import type { WeaveUser } from "@inditextech/weave-types";
import { CommentAvatar } from "./comment-avatar";

afterEach(() => cleanup());

// The backend answers an author whose account was deleted with this user
// (weavejs-backend src/database/user-metadata.ts): no image, no email.
const deleted = { id: "gone", name: "Deleted user", email: "" } as WeaveUser;

describe("CommentAvatar of an author whose account was deleted", () => {
  it("shows the neutral label as the title and its initials, with no picture", () => {
    const { container } = render(<CommentAvatar user={deleted} />);
    expect(container.querySelector("img")).toBeNull();
    expect(container.querySelector("[title='Deleted user']")).not.toBeNull();
    expect(container.textContent).toBe("DU");
  });

  it("does not fail without a user", () => {
    const { container } = render(<CommentAvatar />);
    expect(container.querySelector("img")).toBeNull();
  });
});

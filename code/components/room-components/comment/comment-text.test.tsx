// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { afterEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { CommentText } from "./comment-text";

afterEach(() => cleanup());

describe("CommentText", () => {
  it("shows No text for empty or blank content", () => {
    const { unmount } = render(<CommentText text="" />);
    expect(screen.getByText("No text")).not.toBeNull();
    unmount();

    render(<CommentText text="   " />);
    expect(screen.getByText("No text")).not.toBeNull();
  });

  it("renders markup and symbols as literal text", () => {
    const text = "<script>alert(1)</script> &amp; **bold**";
    const { container } = render(<CommentText text={text} />);

    expect(container.textContent).toBe(text);
    expect(container.querySelector("script")).toBeNull();
  });

  it("lets the browser pick the direction of each text", () => {
    const { container } = render(<CommentText text="نور الهدى" />);
    expect(container.querySelector("[dir='auto']")).not.toBeNull();
  });

  it("clamps a long main comment and expands it on request", () => {
    const long = "word ".repeat(200);
    render(<CommentText text={long} collapsible />);

    const toggle = screen.getByRole("button", { name: "Show more" });
    expect(toggle.getAttribute("aria-expanded")).toBe("false");

    fireEvent.click(toggle);
    expect(
      screen
        .getByRole("button", { name: "Show less" })
        .getAttribute("aria-expanded"),
    ).toBe("true");
  });

  it("does not offer Show more for short text, or when not collapsible", () => {
    const { unmount } = render(<CommentText text="short" collapsible />);
    expect(screen.queryByRole("button")).toBeNull();
    unmount();

    render(<CommentText text={"word ".repeat(200)} />);
    expect(screen.queryByRole("button")).toBeNull();
  });
});

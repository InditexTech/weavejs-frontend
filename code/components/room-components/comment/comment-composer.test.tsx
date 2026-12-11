// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { CommentComposer } from "./comment-composer";
import { MAX_COMMENT_LENGTH } from "./constants";

afterEach(() => cleanup());

const setup = (onSubmit: (content: string) => Promise<unknown>) => {
  render(<CommentComposer onSubmit={onSubmit} errorText="Couldn't send." />);
  return screen.getByRole("textbox") as HTMLTextAreaElement;
};

const type = (box: HTMLTextAreaElement, value: string) =>
  fireEvent.change(box, { target: { value } });

describe("CommentComposer", () => {
  it("sends on Enter and clears only after the send worked", async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    const box = setup(onSubmit);

    type(box, "  Hello  ");
    fireEvent.keyDown(box, { key: "Enter" });

    expect(onSubmit).toHaveBeenCalledWith("Hello");
    await screen.findByRole("button", { name: "Reply" });
    expect(box.value).toBe("");
  });

  it("keeps the text and shows the error when the send fails", async () => {
    const onSubmit = vi.fn().mockRejectedValue(new Error("boom"));
    vi.spyOn(console, "error").mockImplementation(() => {});
    const box = setup(onSubmit);

    type(box, "Do not lose me");
    fireEvent.keyDown(box, { key: "Enter" });

    const alert = await screen.findByRole("alert");
    expect(alert.textContent).toContain("Couldn't send.");
    expect(alert.textContent).toContain("Your text is still here.");
    expect(box.value).toBe("Do not lose me");
  });

  it("does not send while an IME is composing", () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    const box = setup(onSubmit);

    type(box, "你好");
    fireEvent.keyDown(box, { key: "Enter", isComposing: true });
    fireEvent.keyDown(box, { key: "Enter", keyCode: 229 });

    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("does not send on Shift+Enter, and does not send blank text", () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    const box = setup(onSubmit);

    type(box, "line one");
    fireEvent.keyDown(box, { key: "Enter", shiftKey: true });
    type(box, "   ");
    fireEvent.keyDown(box, { key: "Enter" });

    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("sends once while a send is pending", async () => {
    let resolve: () => void = () => {};
    const onSubmit = vi.fn(() => new Promise<void>((done) => (resolve = done)));
    const box = setup(onSubmit);

    type(box, "once");
    fireEvent.keyDown(box, { key: "Enter" });
    fireEvent.keyDown(box, { key: "Enter" });

    expect(onSubmit).toHaveBeenCalledTimes(1);
    resolve();
    await screen.findByRole("button", { name: "Reply" });
  });

  it("limits the text and shows a counter near the limit", () => {
    const box = setup(vi.fn().mockResolvedValue(undefined));
    expect(box.maxLength).toBe(MAX_COMMENT_LENGTH);

    type(box, "a".repeat(MAX_COMMENT_LENGTH - 10));
    expect(screen.getByText(/1,990 \/ 2,000/)).not.toBeNull();
  });
});

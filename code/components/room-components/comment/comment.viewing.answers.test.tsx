// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { CommentAnswers, countLabel } from "./comment.viewing.answers";

const state = vi.hoisted(() => ({
  answers: { data: undefined, isLoading: false, isError: false } as {
    data?: { items?: unknown };
    isLoading: boolean;
    isError: boolean;
  },
  refresh: vi.fn(),
}));

vi.mock("./use-thread", () => ({
  useThread: () => ({
    answers: state.answers,
    handleRefreshCommentAnswers: state.refresh,
  }),
}));

vi.mock("./comment.viewing.answer", () => ({
  CommentAnswer: ({ answer }: { answer: { answerId: string } }) => (
    <div data-testid="answer">{answer.answerId}</div>
  ),
}));

afterEach(() => {
  cleanup();
  state.answers = { data: undefined, isLoading: false, isError: false };
  state.refresh.mockClear();
});

describe("CommentAnswers", () => {
  it("shows a skeleton, not nothing, while the replies load", () => {
    state.answers = { isLoading: true, isError: false };
    const { container } = render(
      <CommentAnswers threadId="t1" resolved={false} />,
    );

    expect(container.querySelector("[aria-busy='true']")).not.toBeNull();
  });

  it("shows an error with a way to retry when the replies fail", () => {
    state.answers = { isLoading: false, isError: true };
    render(<CommentAnswers threadId="t1" resolved={false} />);

    expect(screen.getByRole("alert").textContent).toContain(
      "Couldn't load the replies.",
    );
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(state.refresh).toHaveBeenCalledTimes(1);
  });

  it("treats a response without items as an error", () => {
    state.answers = { data: {}, isLoading: false, isError: false };
    render(<CommentAnswers threadId="t1" resolved={false} />);

    expect(screen.getByRole("alert")).not.toBeNull();
  });

  it("says there are no replies yet, and none on a resolved thread", () => {
    state.answers = { data: { items: [] }, isLoading: false, isError: false };
    const { unmount } = render(
      <CommentAnswers threadId="t1" resolved={false} />,
    );
    expect(screen.getByText(/No replies yet/)).not.toBeNull();
    unmount();

    render(<CommentAnswers threadId="t1" resolved />);
    expect(screen.getByText("No replies.")).not.toBeNull();
  });

  it("lists every reply with its count", () => {
    state.answers = {
      data: { items: [{ answerId: "a1" }, { answerId: "a2" }] },
      isLoading: false,
      isError: false,
    };
    render(<CommentAnswers threadId="t1" resolved={false} />);

    expect(screen.getAllByTestId("answer")).toHaveLength(2);
    expect(screen.getByText("2 replies")).not.toBeNull();
  });
});

describe("countLabel", () => {
  it("handles none, one and many", () => {
    expect(countLabel(0)).toBe("No replies yet");
    expect(countLabel(1)).toBe("1 reply");
    expect(countLabel(1284)).toBe("1,284 replies");
  });
});

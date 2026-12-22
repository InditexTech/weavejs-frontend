// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, renderHook, screen } from "@testing-library/react";
import { CommentAnswers } from "./comment.viewing.answers";
import {
  CommentDataProvider,
  useCommentData,
  type CommentDataSource,
} from "./comment-data";

const session = vi.hoisted(() => ({
  value: { user: { id: "u1", name: "Marta Ruiz" } } as
    { user: { id: string; name: string } } | undefined,
}));

vi.mock("../hooks/use-get-session", () => ({
  useGetSession: () => ({ session: session.value }),
}));

vi.mock("./comment.viewing.answer", () => ({
  CommentAnswer: ({ answer }: { answer: { answerId: string } }) => (
    <div data-testid="answer">{answer.answerId}</div>
  ),
}));

afterEach(() => cleanup());

const source = (items: { answerId: string }[]): CommentDataSource => ({
  useThread: () =>
    ({
      comment: { data: null, isLoading: false, isError: false },
      answers: { data: { items }, isLoading: false, isError: false },
      handleRefreshComment: vi.fn(),
      handleRefreshCommentAnswers: vi.fn(),
    }) as unknown as ReturnType<CommentDataSource["useThread"]>,
  useActions: () => ({}) as ReturnType<CommentDataSource["useActions"]>,
  useIsOwner: () => () => false,
  subscribeChanged: () => () => {},
});

describe("CommentDataProvider", () => {
  it("makes the shared components read from the given source", () => {
    render(
      <CommentDataProvider
        source={source([{ answerId: "x1" }, { answerId: "x2" }])}
      >
        <CommentAnswers threadId="t1" resolved={false} />
      </CommentDataProvider>,
    );

    expect(screen.getAllByTestId("answer").map((el) => el.textContent)).toEqual(
      ["x1", "x2"],
    );
  });

  it("owns a comment by user id in the room", () => {
    const { result } = renderHook(() => useCommentData().useIsOwner());
    const isOwner = result.current;

    expect(isOwner({ userMetadata: { id: "u1" } })).toBe(true);
    expect(isOwner({ userMetadata: { id: "u2" } })).toBe(false);
  });
});

describe("the standalone source", () => {
  it("owns a comment by user name, as the standalone use case does", async () => {
    vi.doMock("../../use-cases/standalone/store/store", () => ({
      useStandaloneUseCase: () => null,
    }));
    const { standaloneCommentData } =
      await import("../../use-cases/standalone/hooks/use-standalone-comment-data");

    const { result } = renderHook(() => standaloneCommentData.useIsOwner());

    expect(result.current({ userMetadata: { name: "Marta Ruiz" } })).toBe(true);
    expect(result.current({ userMetadata: { name: "Luis" } })).toBe(false);

    session.value = undefined;
    const signedOut = renderHook(() => standaloneCommentData.useIsOwner());
    expect(
      signedOut.result.current({ userMetadata: { name: "Marta Ruiz" } }),
    ).toBe(false);
  });
});

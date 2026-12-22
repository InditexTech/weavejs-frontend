// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import type { WeaveUser } from "@inditextech/weave-types";
import { CommentThreadItem } from "./comment-thread-item";
import type { ThreadEntity } from "../hooks/types";

afterEach(() => cleanup());

const thread = (patch: Partial<ThreadEntity> = {}): ThreadEntity => ({
  threadId: "t1",
  userId: "u1",
  roomId: "r1",
  userMetadata: { id: "u1", name: "Marta Ruiz", email: "" } as WeaveUser,
  x: 0,
  y: 0,
  status: "pending",
  content: "Can we move the logo?",
  replies: 3,
  createdAt: new Date("2026-12-11T10:00:00Z"),
  updatedAt: new Date("2026-12-11T10:00:00Z"),
  ...patch,
});

const setup = (
  t: ThreadEntity,
  handlers: { onFocus?: () => void; onOpen?: (id: string) => void } = {},
) =>
  render(
    <CommentThreadItem
      thread={t}
      index={0}
      amountOfComments={4}
      canDelete={false}
      resolving={false}
      deleting={false}
      onFocus={handlers.onFocus ?? vi.fn()}
      onOpen={handlers.onOpen}
      onResolve={vi.fn()}
      onDelete={vi.fn()}
    />,
  );

describe("CommentThreadItem", () => {
  it("opens the thread from the replies link without focusing the pin", () => {
    const onFocus = vi.fn();
    const onOpen = vi.fn();
    setup(thread(), { onFocus, onOpen });

    fireEvent.click(screen.getByRole("button", { name: "3 replies" }));

    expect(onOpen).toHaveBeenCalledWith("t1");
    expect(onFocus).not.toHaveBeenCalled();
  });

  it("offers Reply on a pending thread with no replies, and nothing on a resolved one", () => {
    const { unmount } = setup(thread({ replies: 0 }), { onOpen: vi.fn() });
    expect(screen.getByRole("button", { name: "Reply" })).not.toBeNull();
    unmount();

    setup(thread({ replies: 0, status: "resolved" }), { onOpen: vi.fn() });
    expect(screen.queryByRole("button", { name: "Reply" })).toBeNull();
  });

  it("says 1 reply, not 1 replies", () => {
    setup(thread({ replies: 1 }), { onOpen: vi.fn() });
    expect(screen.getByRole("button", { name: "1 reply" })).not.toBeNull();
  });

  it("shows the count as plain text when it cannot open the thread", () => {
    setup(thread());
    expect(screen.queryByRole("button", { name: "3 replies" })).toBeNull();
    expect(screen.getByText("3 replies")).not.toBeNull();
  });

  it("does not fail on a bad date, a missing name or empty text", () => {
    setup(
      thread({
        updatedAt: "not a date" as unknown as Date,
        userMetadata: { id: "u2", name: "", email: "" } as WeaveUser,
        content: "",
      }),
      { onOpen: vi.fn() },
    );

    expect(screen.getByText("Unknown date")).not.toBeNull();
    expect(screen.getByText("Unknown user")).not.toBeNull();
    expect(screen.getByText("No text")).not.toBeNull();
  });

  it("gives a long name a tooltip with the full name", () => {
    const name = "Aleksandra Wiśniewska-Kowalczyk";
    setup(
      thread({ userMetadata: { id: "u3", name, email: "" } as WeaveUser }),
      { onOpen: vi.fn() },
    );

    expect(screen.getAllByTitle(name).length).toBeGreaterThan(0);
  });
});

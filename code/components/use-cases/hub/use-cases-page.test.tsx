// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";

const session = vi.hoisted(() => ({ value: null as unknown }));

vi.mock("@/components/room-components/hooks/use-get-session", () => ({
  useGetSession: () => ({ session: session.value, isPending: false }),
}));
vi.mock("@/components/showcase/showcase-shell", () => ({
  ShowcaseShell: ({ children }: { children: React.ReactNode }) => children,
}));
vi.mock("@/components/ui/sonner", () => ({ Toaster: () => null }));
vi.mock("@/components/session/sign-in-link", () => ({
  SignInLink: ({ next }: { next: string }) => (
    <a href={`/?next=${next}`}>SIGN IN</a>
  ),
}));
vi.mock("@tanstack/react-router", () => ({
  Link: ({
    to,
    children,
    ...rest
  }: { to: string; children: React.ReactNode } & Record<string, unknown>) => (
    <a href={to} {...rest}>
      {children}
    </a>
  ),
}));

import { UseCasesPage } from "./use-cases-page";

beforeEach(() => {
  session.value = null;
});
afterEach(cleanup);

const header = (name: RegExp) => screen.getByRole("button", { name });

describe("UseCasesPage", () => {
  it("lists the use cases, with Design review first and no AI canvas or Presentation", () => {
    render(<UseCasesPage />);
    const buttons = screen.getAllByRole("button", { expanded: undefined });
    expect(buttons[0].textContent).toContain("Design review");
    expect(screen.queryByText("AI canvas")).toBeNull();
    expect(screen.queryByText("Presentation")).toBeNull();
    expect(screen.getByText("Flow diagram")).toBeTruthy();
  });

  it("starts with the first use case open and the others closed", () => {
    render(<UseCasesPage />);
    expect(header(/Design review/).getAttribute("aria-expanded")).toBe("true");
    expect(header(/AI storyboard/).getAttribute("aria-expanded")).toBe("false");
    const closed = document.getElementById("use-case-panel-ai-storyboard");
    expect(closed?.hasAttribute("inert")).toBe(true);
    expect(
      document
        .getElementById("use-case-panel-design-review")
        ?.hasAttribute("inert"),
    ).toBe(false);
  });

  it("opens one at a time on click", () => {
    render(<UseCasesPage />);
    fireEvent.click(header(/AI storyboard/));
    expect(header(/AI storyboard/).getAttribute("aria-expanded")).toBe("true");
    expect(header(/Design review/).getAttribute("aria-expanded")).toBe("false");
    expect(screen.getByText(/Turn a script into a row of frames/)).toBeTruthy();
  });

  it("moves with the arrow keys, wrapping, and with Home and End", () => {
    render(<UseCasesPage />);
    const first = header(/Design review/);
    fireEvent.keyDown(first, { key: "ArrowUp" });
    expect(header(/Flow diagram/).getAttribute("aria-expanded")).toBe("true");
    expect(document.activeElement).toBe(header(/Flow diagram/));

    fireEvent.keyDown(header(/Flow diagram/), { key: "ArrowDown" });
    expect(header(/Design review/).getAttribute("aria-expanded")).toBe("true");

    fireEvent.keyDown(header(/Design review/), { key: "End" });
    expect(header(/Flow diagram/).getAttribute("aria-expanded")).toBe("true");
    fireEvent.keyDown(header(/Flow diagram/), { key: "Home" });
    expect(header(/Design review/).getAttribute("aria-expanded")).toBe("true");
  });

  it("says that a proposal is not built yet", () => {
    render(<UseCasesPage />);
    fireEvent.click(header(/AI moodboard/));
    expect(
      screen.getAllByText("Proposed, not built yet").length,
    ).toBeGreaterThan(0);
  });

  it("asks to sign in for the available use case when signed out", () => {
    render(<UseCasesPage />);
    expect(
      screen.getByRole("link", { name: "SIGN IN" }).getAttribute("href"),
    ).toBe("/?next=/use-cases/design-review");
  });

  it("opens the available use case when signed in", () => {
    session.value = { user: { id: "u" } };
    render(<UseCasesPage />);
    expect(
      screen.getByRole("link", { name: "OPEN" }).getAttribute("href"),
    ).toBe("/use-cases/design-review");
  });
});

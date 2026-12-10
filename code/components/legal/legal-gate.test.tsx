// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, render, screen } from "@testing-library/react";

const route = vi.hoisted(() => ({ pathname: "/rooms" }));
const session = vi.hoisted(() => ({ value: null as unknown }));

vi.mock("@tanstack/react-router", () => ({
  useLocation: () => ({ pathname: route.pathname }),
}));
vi.mock("@/components/room-components/hooks/use-get-session", () => ({
  useGetSession: () => ({ session: session.value }),
}));
vi.mock("@/components/showcase/showcase-shell", () => ({
  ShowcaseShell: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="shell">{children}</div>
  ),
}));
vi.mock("./legal-reacceptance", () => ({
  LegalReacceptance: () => <div>review</div>,
}));
const check = vi.hoisted(() => vi.fn());
vi.mock("./use-legal-status-check", () => ({ useLegalStatusCheck: check }));

import { useLegalStatus } from "@/store/legal-status";
import { LegalGate } from "./legal-gate";

const TERMS = { slug: "legal-notice", version: "2.0" } as const;

const renderGate = () =>
  render(
    <LegalGate>
      <div>the page</div>
    </LegalGate>,
  );

beforeEach(() => {
  route.pathname = "/rooms";
  session.value = { user: { id: "u1" } };
  useLegalStatus.getState().reset();
  check.mockReset();
});
afterEach(cleanup);

describe("LegalGate", () => {
  it("shows the page when nothing is pending", () => {
    renderGate();
    expect(screen.getByText("the page")).toBeTruthy();
    expect(check).toHaveBeenCalled();
  });

  it("shows the review, inside the shell, instead of a page that needs a session", () => {
    useLegalStatus.getState().setPending([TERMS]);
    renderGate();
    expect(screen.getByTestId("shell").textContent).toBe("review");
    expect(screen.queryByText("the page")).toBeNull();
  });

  it.each([
    "/privacy-policy",
    "/legal-notice",
    "/cookies-policy",
    "/privacy-policy/1.0",
    "/help",
  ])("leaves %s as it is while something is pending", (pathname) => {
    route.pathname = pathname;
    useLegalStatus.getState().setPending([TERMS]);
    renderGate();
    expect(screen.getByText("the page")).toBeTruthy();
    expect(screen.queryByText("review")).toBeNull();
  });

  it("shows nothing of it to someone who is signed out", () => {
    session.value = null;
    useLegalStatus.getState().setPending([TERMS]);
    renderGate();
    expect(screen.getByText("the page")).toBeTruthy();
  });

  it("lets the page back in when the documents are accepted", () => {
    useLegalStatus.getState().setPending([TERMS]);
    renderGate();
    expect(screen.queryByText("the page")).toBeNull();
    act(() => useLegalStatus.getState().setPending([]));
    expect(screen.getByText("the page")).toBeTruthy();
  });

  it("shows the review for a use case and for the home", () => {
    useLegalStatus.getState().setPending([TERMS]);
    for (const pathname of ["/use-cases/design-review", "/"]) {
      route.pathname = pathname;
      const { unmount } = renderGate();
      expect(screen.getByText("review")).toBeTruthy();
      unmount();
    }
  });
});

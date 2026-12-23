// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";

const signInWith = vi.hoisted(() => vi.fn(() => Promise.resolve()));

vi.mock("@/lib/sign-in", () => ({ signInWith }));
vi.mock("@/store/store", () => ({
  useCollaborationRoom: (
    selector: (s: { setSigningIn: () => void }) => unknown,
  ) => selector({ setSigningIn: () => undefined }),
}));
vi.mock("@lineiconshq/react-lineicons", () => ({ Lineicons: () => null }));
vi.mock("@lineiconshq/free-icons", () => ({
  GoogleOutlined: {},
  GithubOutlined: {},
}));
vi.mock("@tanstack/react-router", () => ({
  Link: ({ children }: { children: React.ReactNode }) => <a>{children}</a>,
}));
vi.mock("@/components/utils/logo", () => ({ Logo: () => null }));

import { SessionLogin } from "./session.login";

beforeEach(() => signInWith.mockClear());
afterEach(cleanup);

const button = (name: string) => screen.getByRole("button", { name });

describe("SessionLogin acceptance gate", () => {
  it("starts no sign-in and focuses the checkbox when unchecked", () => {
    render(<SessionLogin hideTitle />);
    for (const name of ["Sign in with Google", "Sign in with GitHub"]) {
      expect(button(name).getAttribute("aria-disabled")).toBe("true");
      fireEvent.click(button(name));
    }
    expect(signInWith).not.toHaveBeenCalled();
    expect(screen.getByRole("alert").textContent).toContain("Accept the Terms");
    expect(document.activeElement).toBe(screen.getByRole("checkbox"));
  });

  it("keeps the provider buttons focusable while unchecked", () => {
    render(<SessionLogin hideTitle />);
    expect((button("Sign in with Google") as HTMLButtonElement).disabled).toBe(
      false,
    );
  });

  it("signs in with each provider once accepted", () => {
    render(<SessionLogin hideTitle />);
    fireEvent.click(screen.getByRole("checkbox"));

    fireEvent.click(button("Sign in with Google"));
    fireEvent.click(button("Sign in with GitHub"));

    const calls = signInWith.mock.calls as unknown as unknown[][];
    expect(calls.map((c) => c[0])).toEqual(["google", "github"]);
    for (const call of calls) {
      expect(call[3]).toEqual([
        { slug: "legal-notice", version: expect.any(String) },
        { slug: "privacy-policy", version: expect.any(String) },
      ]);
    }
  });
});

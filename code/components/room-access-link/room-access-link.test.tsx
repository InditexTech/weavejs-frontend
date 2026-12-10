// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";

const signInSocial = vi.hoisted(() =>
  vi.fn<(options: unknown) => Promise<unknown>>(() => Promise.resolve()),
);
const toastError = vi.hoisted(() => vi.fn());
const payload = vi.hoisted(() => btoa("access-id | room-id | code"));

vi.mock("@/lib/auth.client", () => ({
  authClient: { signIn: { social: signInSocial } },
}));
vi.mock("sonner", () => ({ toast: { error: toastError } }));
vi.mock("../ui/sonner", () => ({ Toaster: () => null }));
vi.mock("@/store/sidebar", () => ({ useSidebarColumns: () => 0 }));
vi.mock("../room-components/hooks/use-get-session", () => ({
  useGetSession: () => ({ session: null, isPending: false, error: null }),
}));
vi.mock("../showcase/showcase.left-sidebar", () => ({
  ShowcaseLeftSidebar: () => null,
}));
vi.mock("../room-components/room-loader/room-unavailable", () => ({
  UnavailableScreen: () => null,
}));
vi.mock("@/api/rooms/put-room-access-link", () => ({
  putRoomAccessLink: vi.fn(),
}));
vi.mock("@tanstack/react-query", () => ({
  useMutation: () => ({
    isIdle: true,
    isError: false,
    isSuccess: false,
    isPending: false,
    mutate: vi.fn(),
    reset: vi.fn(),
  }),
}));
vi.mock("@lineiconshq/react-lineicons", () => ({ Lineicons: () => null }));
vi.mock("@lineiconshq/free-icons", () => ({
  GoogleOutlined: {},
  GithubOutlined: {},
}));
vi.mock("@tanstack/react-router", () => ({
  useNavigate: () => vi.fn(),
  useRouterState: () => `?p=${payload}`,
}));

import { RoomAccessLink } from "./room-access-link";

beforeEach(() => {
  signInSocial.mockReset();
  toastError.mockClear();
  sessionStorage.clear();
});
afterEach(cleanup);

const button = (name: RegExp) => screen.getByRole("button", { name });

describe("RoomAccessLink acceptance gate", () => {
  it("stores the payload and signs in only after acceptance", () => {
    render(<RoomAccessLink />);

    fireEvent.click(button(/sign in with google/i));
    expect(signInSocial).not.toHaveBeenCalled();
    expect(sessionStorage.getItem("weave_access_link_payload")).toBeNull();
    expect(document.activeElement).toBe(screen.getByRole("checkbox"));

    fireEvent.click(screen.getByRole("checkbox"));
    fireEvent.click(button(/sign in with github/i));

    expect(signInSocial).toHaveBeenCalledWith(
      expect.objectContaining({
        provider: "github",
        additionalData: {
          accepted: [
            { slug: "legal-notice", version: expect.any(String) },
            { slug: "privacy-policy", version: expect.any(String) },
          ],
        },
      }),
    );
    expect(sessionStorage.getItem("weave_access_link_payload")).toBe(payload);
  });

  it("says what to do when the sign-in is refused for its acceptance", async () => {
    signInSocial.mockResolvedValueOnce({
      error: { status: 400, message: "x", code: "LEGAL_VERSION_NOT_CURRENT" },
    });
    render(<RoomAccessLink />);
    fireEvent.click(screen.getByRole("checkbox"));
    fireEvent.click(button(/sign in with google/i));
    await vi.waitFor(() =>
      expect(toastError).toHaveBeenCalledWith(
        expect.stringContaining("Reload the page"),
      ),
    );
  });
});

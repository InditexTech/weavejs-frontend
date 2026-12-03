// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth.client";
import {
  SIGN_OUT_DIALOG_CLOSE_MS,
  SIGN_OUT_LOADER_FADE_MS,
  SIGN_OUT_SETTLE_MS,
  SIGN_OUT_MIN_MS,
  useSignOut,
} from "@/store/sign-out";
import { SignOverlay } from "./sign-overlay";

const { navigate, clear } = vi.hoisted(() => ({
  navigate: vi.fn(),
  clear: vi.fn(),
}));

vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));
vi.mock("@/lib/auth.client", () => ({ authClient: { signOut: vi.fn() } }));
vi.mock("@tanstack/react-router", () => ({ useNavigate: () => navigate }));
vi.mock("@/src/providers", () => ({ queryClient: { clear } }));

describe("signing out", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    navigate.mockReset();
    clear.mockReset();
    vi.mocked(authClient.signOut).mockReset();
    vi.mocked(toast.error).mockReset();
    useSignOut.setState({
      confirmOpen: false,
      signingOut: false,
      prepare: null,
    });
  });

  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  it("asks first, and does nothing on cancel", () => {
    render(<SignOverlay />);
    expect(screen.queryByText("Do you really want to sign out?")).toBeNull();
    act(() => useSignOut.getState().ask());
    expect(screen.getByText("Do you really want to sign out?")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "CANCEL" }));
    expect(useSignOut.getState().confirmOpen).toBe(false);
    expect(authClient.signOut).not.toHaveBeenCalled();
    expect(navigate).not.toHaveBeenCalled();
  });

  it("takes the user to the home behind the loader, and only then lets it go", async () => {
    vi.mocked(authClient.signOut).mockResolvedValue(undefined as never);
    render(<SignOverlay />);
    act(() => useSignOut.getState().ask());
    fireEvent.click(screen.getByRole("button", { name: "SIGN OUT" }));

    // The question goes first: nothing else starts while it fades out.
    await act(async () => {
      await Promise.resolve();
    });
    expect(useSignOut.getState().confirmOpen).toBe(false);
    expect(screen.queryByLabelText("Signing out")).toBeNull();
    expect(authClient.signOut).not.toHaveBeenCalled();

    await act(async () => {
      await vi.advanceTimersByTimeAsync(SIGN_OUT_DIALOG_CLOSE_MS);
    });
    expect(screen.getByLabelText("Signing out")).toBeTruthy();
    expect(authClient.signOut).not.toHaveBeenCalled();

    await act(async () => {
      await vi.advanceTimersByTimeAsync(SIGN_OUT_MIN_MS);
    });
    // The session ends and the home comes up while the loader still covers it.
    expect(authClient.signOut).toHaveBeenCalledTimes(1);
    expect(clear).toHaveBeenCalled();
    expect(navigate).toHaveBeenCalledWith({ to: "/" });
    expect(useSignOut.getState().signingOut).toBe(true);

    await act(async () => {
      await vi.advanceTimersByTimeAsync(SIGN_OUT_SETTLE_MS);
    });
    expect(useSignOut.getState().signingOut).toBe(false);
    expect(useSignOut.getState().ending).toBe(true);

    await act(async () => {
      await vi.advanceTimersByTimeAsync(SIGN_OUT_LOADER_FADE_MS);
    });
    expect(useSignOut.getState().ending).toBe(false);
  });

  it("does the work of the page before it ends the session", async () => {
    const order: string[] = [];
    vi.mocked(authClient.signOut).mockImplementation((async () => {
      order.push("signOut");
    }) as never);
    act(() =>
      useSignOut.getState().ask(async () => {
        order.push("prepare");
      }),
    );
    const done = useSignOut.getState().confirm(async () => {});
    await act(async () => {
      await vi.advanceTimersByTimeAsync(
        SIGN_OUT_DIALOG_CLOSE_MS +
          SIGN_OUT_MIN_MS +
          SIGN_OUT_SETTLE_MS +
          SIGN_OUT_LOADER_FADE_MS,
      );
    });
    await done;
    expect(order).toEqual(["prepare", "signOut"]);
  });

  it("tells the user and stays when it fails", async () => {
    vi.mocked(authClient.signOut).mockRejectedValue(new Error("nope"));
    const done = useSignOut.getState().confirm(async () => {});
    await act(async () => {
      await vi.advanceTimersByTimeAsync(
        SIGN_OUT_DIALOG_CLOSE_MS +
          SIGN_OUT_MIN_MS +
          SIGN_OUT_SETTLE_MS +
          SIGN_OUT_LOADER_FADE_MS,
      );
    });
    await done;
    expect(toast.error).toHaveBeenCalledTimes(1);
    expect(useSignOut.getState().signingOut).toBe(false);
    expect(navigate).not.toHaveBeenCalled();
  });
});

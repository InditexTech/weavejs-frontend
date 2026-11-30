// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { authClient } from "@/lib/auth.client";
import { SIGN_IN_LOADER_MS, signInWith } from "./sign-in";

vi.mock("@/lib/auth.client", () => ({
  authClient: { signIn: { social: vi.fn() } },
}));

describe("signInWith", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.mocked(authClient.signIn.social).mockReset();
  });
  afterEach(() => vi.useRealTimers());

  it("shows the loader, and asks the provider only after it has played", async () => {
    const setLoader = vi.fn();
    vi.mocked(authClient.signIn.social).mockResolvedValue(undefined as never);
    const done = signInWith("google", "https://app/x", setLoader);

    expect(setLoader).toHaveBeenCalledWith(true);
    await vi.advanceTimersByTimeAsync(SIGN_IN_LOADER_MS - 1);
    expect(authClient.signIn.social).not.toHaveBeenCalled();

    await vi.advanceTimersByTimeAsync(1);
    await done;
    expect(authClient.signIn.social).toHaveBeenCalledWith({
      provider: "google",
      callbackURL: "https://app/x",
    });
  });

  it("takes the loader away when the provider cannot be reached", async () => {
    const setLoader = vi.fn();
    vi.mocked(authClient.signIn.social).mockRejectedValue(new Error("down"));
    const done = signInWith("github", "https://app/x", setLoader);
    const caught = expect(done).rejects.toThrow("down");
    await vi.advanceTimersByTimeAsync(SIGN_IN_LOADER_MS);
    await caught;
    expect(setLoader).toHaveBeenLastCalledWith(false);
  });
});

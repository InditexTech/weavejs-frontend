// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { authClient } from "@/lib/auth.client";
import { toast } from "sonner";
import {
  ACCEPTANCE_NOT_SENT,
  SIGN_IN_FAILED,
  SIGN_IN_LOADER_MS,
  SignInRejected,
  signInWith,
  startSocialSignIn,
} from "./sign-in";

vi.mock("sonner", () => ({ toast: { error: vi.fn() } }));

const ACCEPTED = [
  { slug: "legal-notice", version: "1.0" },
  { slug: "privacy-policy", version: "1.0" },
] as const;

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
    const done = signInWith("google", "https://app/x", setLoader, ACCEPTED);

    expect(setLoader).toHaveBeenCalledWith(true);
    await vi.advanceTimersByTimeAsync(SIGN_IN_LOADER_MS - 1);
    expect(authClient.signIn.social).not.toHaveBeenCalled();

    await vi.advanceTimersByTimeAsync(1);
    await done;
    expect(authClient.signIn.social).toHaveBeenCalledWith({
      provider: "google",
      callbackURL: "https://app/x",
      additionalData: { accepted: [...ACCEPTED] },
    });
  });

  it("takes the loader away when the provider cannot be reached", async () => {
    const setLoader = vi.fn();
    vi.mocked(authClient.signIn.social).mockRejectedValue(new Error("down"));
    const done = signInWith("github", "https://app/x", setLoader, ACCEPTED);
    const caught = expect(done).rejects.toThrow("down");
    await vi.advanceTimersByTimeAsync(SIGN_IN_LOADER_MS);
    await caught;
    expect(setLoader).toHaveBeenLastCalledWith(false);
  });
});

describe("startSocialSignIn", () => {
  beforeEach(() => vi.mocked(authClient.signIn.social).mockReset());

  const start = () =>
    startSocialSignIn({
      provider: "google",
      callbackURL: "https://app/x",
      accepted: ACCEPTED,
    });

  it("sends the accepted documents with the sign-in", async () => {
    vi.mocked(authClient.signIn.social).mockResolvedValue({
      data: {},
    } as never);
    await start();
    expect(authClient.signIn.social).toHaveBeenCalledWith({
      provider: "google",
      callbackURL: "https://app/x",
      additionalData: { accepted: [...ACCEPTED] },
    });
  });

  it.each([
    "LEGAL_ACCEPTANCE_MISSING",
    "LEGAL_ACCEPTANCE_INVALID",
    "LEGAL_DOCUMENT_UNKNOWN",
    "LEGAL_VERSION_NOT_CURRENT",
    "LEGAL_ID_TOKEN_NOT_SUPPORTED",
  ])("turns %s into a message about the acceptance", async (code) => {
    vi.mocked(authClient.signIn.social).mockResolvedValue({
      error: { status: 400, message: "x", code },
    } as never);
    await expect(start()).rejects.toMatchObject({
      name: "SignInRejected",
      code,
      message: ACCEPTANCE_NOT_SENT,
    });
  });

  it("turns an error without a known code into a general message", async () => {
    vi.mocked(authClient.signIn.social).mockResolvedValue({
      error: { status: 500, message: "boom" },
    } as never);
    const failure = await start().catch((e) => e);
    expect(failure).toBeInstanceOf(SignInRejected);
    expect(failure.message).toBe(SIGN_IN_FAILED);
  });
});

describe("signInWith when the sign-in is refused", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.mocked(authClient.signIn.social).mockReset();
    vi.mocked(toast.error).mockReset();
  });
  afterEach(() => vi.useRealTimers());

  it("takes the loader away and says what to do", async () => {
    const setLoader = vi.fn();
    vi.mocked(authClient.signIn.social).mockResolvedValue({
      error: { status: 400, message: "x", code: "LEGAL_VERSION_NOT_CURRENT" },
    } as never);
    const done = signInWith("google", "https://app/x", setLoader, ACCEPTED);
    await vi.advanceTimersByTimeAsync(SIGN_IN_LOADER_MS);
    await done;
    expect(setLoader).toHaveBeenLastCalledWith(false);
    expect(toast.error).toHaveBeenCalledWith(ACCEPTANCE_NOT_SENT);
  });
});

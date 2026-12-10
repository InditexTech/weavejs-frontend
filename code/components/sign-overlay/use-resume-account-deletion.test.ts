// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, renderHook } from "@testing-library/react";
import {
  RESUME_HASH,
  RESUME_KEY,
  RESUME_MAX_AGE_MS,
  useDeleteAccount,
} from "@/store/delete-account";
import { useResumeAccountDeletion } from "./use-resume-account-deletion";

const session = vi.hoisted(() => ({
  current: { session: { user: { id: "u1" } }, isPending: false } as {
    session: unknown;
    isPending: boolean;
  },
}));

vi.mock("@/components/room-components/hooks/use-get-session", () => ({
  useGetSession: () => session.current,
}));
vi.mock("@/lib/auth.client", () => ({ authClient: {} }));
vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

const goHome = vi.fn();
const resume = vi.fn();
const abandon = vi.fn();

const comeBack = (hash: string, markedAt: number | null) => {
  globalThis.history.replaceState(null, "", `/rooms${hash}`);
  if (markedAt !== null) sessionStorage.setItem(RESUME_KEY, String(markedAt));
};

describe("useResumeAccountDeletion", () => {
  beforeEach(() => {
    goHome.mockReset();
    resume.mockReset().mockResolvedValue(undefined);
    abandon.mockReset();
    useDeleteAccount.setState({ resume, abandon } as never);
    session.current = { session: { user: { id: "u1" } }, isPending: false };
    sessionStorage.clear();
    globalThis.history.replaceState(null, "", "/");
  });

  afterEach(() => {
    cleanup();
    sessionStorage.clear();
    globalThis.history.replaceState(null, "", "/");
  });

  it("goes on with the deletion when it comes back from the provider", () => {
    comeBack(RESUME_HASH, Date.now());
    renderHook(() => useResumeAccountDeletion(goHome));
    expect(resume).toHaveBeenCalledTimes(1);
    expect(resume).toHaveBeenCalledWith(goHome);
  });

  it("removes the mark of the address and of the tab", () => {
    comeBack(RESUME_HASH, Date.now());
    renderHook(() => useResumeAccountDeletion(goHome));
    expect(globalThis.location.hash).toBe("");
    expect(globalThis.location.pathname).toBe("/rooms");
    expect(sessionStorage.getItem(RESUME_KEY)).toBeNull();
  });

  it("does it once, however many times it renders", () => {
    comeBack(RESUME_HASH, Date.now());
    const { rerender } = renderHook(() => useResumeAccountDeletion(goHome));
    rerender();
    rerender();
    expect(resume).toHaveBeenCalledTimes(1);
  });

  it("deletes nothing when the address has no mark", () => {
    comeBack("", Date.now());
    renderHook(() => useResumeAccountDeletion(goHome));
    expect(resume).not.toHaveBeenCalled();
    expect(sessionStorage.getItem(RESUME_KEY)).not.toBeNull();
  });

  it("deletes nothing when this tab did not start it", () => {
    comeBack(RESUME_HASH, null);
    renderHook(() => useResumeAccountDeletion(goHome));
    expect(resume).not.toHaveBeenCalled();
  });

  it("deletes nothing when the mark is old", () => {
    comeBack(RESUME_HASH, Date.now() - RESUME_MAX_AGE_MS - 1000);
    renderHook(() => useResumeAccountDeletion(goHome));
    expect(resume).not.toHaveBeenCalled();
    expect(sessionStorage.getItem(RESUME_KEY)).toBeNull();
    expect(globalThis.location.hash).toBe("");
  });

  it("waits for the session, and deletes nothing without one", () => {
    comeBack(RESUME_HASH, Date.now());
    session.current = { session: null, isPending: true };
    const { rerender } = renderHook(() => useResumeAccountDeletion(goHome));
    expect(resume).not.toHaveBeenCalled();

    session.current = { session: null, isPending: false };
    rerender();
    expect(resume).not.toHaveBeenCalled();

    session.current = { session: { user: { id: "u1" } }, isPending: false };
    rerender();
    expect(resume).toHaveBeenCalledTimes(1);
  });

  it("says nothing was deleted when it left for the provider and came back without finishing", () => {
    comeBack("", Date.now());
    renderHook(() => useResumeAccountDeletion(goHome));
    expect(abandon).toHaveBeenCalledTimes(1);
    expect(resume).not.toHaveBeenCalled();
  });

  it("does not say it when nothing was started", () => {
    comeBack("", null);
    renderHook(() => useResumeAccountDeletion(goHome));
    expect(abandon).not.toHaveBeenCalled();
  });

  it("says it too when the page comes back from the cache with the sign-in still open", () => {
    comeBack("", null);
    renderHook(() => useResumeAccountDeletion(goHome));
    sessionStorage.setItem(RESUME_KEY, String(Date.now()));

    const event = new Event("pageshow") as PageTransitionEvent;
    Object.defineProperty(event, "persisted", { value: true });
    globalThis.dispatchEvent(event);

    expect(abandon).toHaveBeenCalledTimes(1);
  });

  it("ignores a page that was not restored from the cache", () => {
    comeBack("", null);
    renderHook(() => useResumeAccountDeletion(goHome));
    sessionStorage.setItem(RESUME_KEY, String(Date.now()));

    const event = new Event("pageshow") as PageTransitionEvent;
    Object.defineProperty(event, "persisted", { value: false });
    globalThis.dispatchEvent(event);

    expect(abandon).not.toHaveBeenCalled();
  });
});

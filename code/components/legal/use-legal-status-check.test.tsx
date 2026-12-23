// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, renderHook } from "@testing-library/react";

const session = vi.hoisted(() => ({ value: null as unknown }));
const getStatus = vi.hoisted(() => vi.fn());

vi.mock("@/components/room-components/hooks/use-get-session", () => ({
  useGetSession: () => ({ session: session.value }),
}));
vi.mock("@/api/legal/get-legal-acceptance-status", () => ({
  getLegalAcceptanceStatus: getStatus,
}));

import { useLegalStatus } from "@/store/legal-status";
import { useLegalStatusCheck } from "./use-legal-status-check";

const TERMS = { slug: "legal-notice", version: "1.1" } as const;

beforeEach(() => {
  getStatus.mockReset();
  getStatus.mockResolvedValue({ upToDate: false, pending: [TERMS] });
  useLegalStatus.getState().reset();
  session.value = null;
});
afterEach(cleanup);

describe("useLegalStatusCheck", () => {
  it("does not ask when nobody is signed in", () => {
    renderHook(() => useLegalStatusCheck());
    expect(getStatus).not.toHaveBeenCalled();
  });

  it("asks once there is a session", async () => {
    session.value = { user: { id: "u1" } };
    renderHook(() => useLegalStatusCheck());
    await vi.waitFor(() =>
      expect(useLegalStatus.getState().pending).toEqual([TERMS]),
    );
    expect(getStatus).toHaveBeenCalledTimes(1);
  });

  it("asks again when the window regains focus", async () => {
    session.value = { user: { id: "u1" } };
    renderHook(() => useLegalStatusCheck());
    await vi.waitFor(() => expect(getStatus).toHaveBeenCalledTimes(1));
    await vi.waitFor(() =>
      expect(useLegalStatus.getState().checking).toBe(false),
    );

    window.dispatchEvent(new Event("focus"));
    await vi.waitFor(() => expect(getStatus).toHaveBeenCalledTimes(2));
  });

  it("forgets what was pending when the user signs out", async () => {
    session.value = { user: { id: "u1" } };
    const { rerender } = renderHook(() => useLegalStatusCheck());
    await vi.waitFor(() =>
      expect(useLegalStatus.getState().pending).toEqual([TERMS]),
    );
    session.value = null;
    rerender();
    expect(useLegalStatus.getState().pending).toEqual([]);
    expect(useLegalStatus.getState().settled).toBe(false);
  });
});

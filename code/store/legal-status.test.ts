// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { beforeEach, describe, expect, it, vi } from "vitest";
import { LegalApiError } from "@/api/legal/legal-url";

const getStatus = vi.hoisted(() => vi.fn());
const post = vi.hoisted(() => vi.fn());
vi.mock("@/api/legal/get-legal-acceptance-status", () => ({
  getLegalAcceptanceStatus: getStatus,
}));
vi.mock("@/api/legal/post-legal-acceptance", () => ({
  postLegalAcceptance: post,
}));

import {
  ACCEPTANCE_NOT_SAVED,
  DOCUMENTS_MOVED_ON,
  useLegalStatus,
} from "./legal-status";

const TERMS = { slug: "legal-notice", version: "1.1" } as const;
const PRIVACY = { slug: "privacy-policy", version: "1.1" } as const;

beforeEach(() => {
  getStatus.mockReset();
  post.mockReset();
  useLegalStatus.getState().reset();
});

describe("refresh", () => {
  it("keeps what the backend says is pending", async () => {
    getStatus.mockResolvedValue({ upToDate: false, pending: [TERMS] });
    await useLegalStatus.getState().refresh();
    expect(useLegalStatus.getState()).toMatchObject({
      pending: [TERMS],
      settled: true,
      checking: false,
    });
  });

  it("changes nothing when the check fails, but settles", async () => {
    useLegalStatus.getState().setPending([TERMS]);
    getStatus.mockRejectedValue(new LegalApiError(500));
    await useLegalStatus.getState().refresh();
    expect(useLegalStatus.getState().pending).toEqual([TERMS]);
    expect(useLegalStatus.getState().settled).toBe(true);
  });

  it("does not start a second check while one is running", async () => {
    let finish: (v: unknown) => void = () => undefined;
    getStatus.mockReturnValue(new Promise((r) => (finish = r)));
    const first = useLegalStatus.getState().refresh();
    void useLegalStatus.getState().refresh();
    finish({ upToDate: true, pending: [] });
    await first;
    expect(getStatus).toHaveBeenCalledTimes(1);
  });
});

describe("accept", () => {
  it("posts every pending document and clears the review", async () => {
    useLegalStatus.getState().setPending([TERMS, PRIVACY]);
    post.mockResolvedValue({ upToDate: true, pending: [] });
    expect(await useLegalStatus.getState().accept()).toBe(true);
    expect(post).toHaveBeenCalledWith([TERMS, PRIVACY]);
    expect(useLegalStatus.getState()).toMatchObject({
      pending: [],
      accepting: false,
      error: null,
    });
  });

  it("posts once when it is activated twice", async () => {
    useLegalStatus.getState().setPending([TERMS]);
    let finish: (v: unknown) => void = () => undefined;
    post.mockReturnValue(new Promise((r) => (finish = r)));
    const first = useLegalStatus.getState().accept();
    const second = useLegalStatus.getState().accept();
    finish({ upToDate: true, pending: [] });
    await first;
    expect(await second).toBe(false);
    expect(post).toHaveBeenCalledTimes(1);
  });

  it("keeps the review and says so when the post fails", async () => {
    useLegalStatus.getState().setPending([TERMS]);
    post.mockRejectedValue(new LegalApiError(500));
    expect(await useLegalStatus.getState().accept()).toBe(false);
    expect(useLegalStatus.getState()).toMatchObject({
      pending: [TERMS],
      accepting: false,
      error: ACCEPTANCE_NOT_SAVED,
    });
  });

  it("shows the new documents when a version is no longer current", async () => {
    useLegalStatus.getState().setPending([TERMS]);
    post.mockRejectedValue(new LegalApiError(400, "LEGAL_VERSION_NOT_CURRENT"));
    const newer = { slug: "legal-notice", version: "1.2" } as const;
    getStatus.mockResolvedValue({ upToDate: false, pending: [newer] });
    expect(await useLegalStatus.getState().accept()).toBe(false);
    expect(useLegalStatus.getState()).toMatchObject({
      pending: [newer],
      error: DOCUMENTS_MOVED_ON,
    });
  });

  it("does nothing when nothing is pending", async () => {
    expect(await useLegalStatus.getState().accept()).toBe(false);
    expect(post).not.toHaveBeenCalled();
  });
});

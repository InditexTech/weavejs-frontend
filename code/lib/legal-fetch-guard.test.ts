// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

const original = vi.fn();
let installLegalFetchGuard: () => void;
let useLegalStatus: typeof import("@/store/legal-status").useLegalStatus;

beforeAll(async () => {
  window.fetch = original as unknown as typeof window.fetch;
  ({ installLegalFetchGuard } = await import("./legal-fetch-guard"));
  ({ useLegalStatus } = await import("@/store/legal-status"));
  installLegalFetchGuard();
  installLegalFetchGuard();
});

beforeEach(() => {
  original.mockReset();
  useLegalStatus.getState().reset();
});

const answer = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status });
const settle = () => new Promise((r) => setTimeout(r, 0));

describe("the legal fetch guard", () => {
  it("puts the pending documents in the state on a 403 with the code", async () => {
    original.mockResolvedValue(
      answer(403, {
        code: "LEGAL_REACCEPTANCE_REQUIRED",
        pending: [{ slug: "privacy-policy", version: "2.0" }],
      }),
    );
    await window.fetch("https://app.test/weavebff/api/v1/rooms");
    await settle();
    expect(useLegalStatus.getState().pending).toEqual([
      { slug: "privacy-policy", version: "2.0" },
    ]);
  });

  it("leaves other 403 answers alone", async () => {
    original.mockResolvedValue(answer(403, { error: "Forbidden" }));
    await window.fetch("https://app.test/weavebff/api/v1/rooms");
    await settle();
    expect(useLegalStatus.getState().pending).toEqual([]);
  });

  it("leaves requests to other places alone", async () => {
    original.mockResolvedValue(
      answer(403, {
        code: "LEGAL_REACCEPTANCE_REQUIRED",
        pending: [{ slug: "legal-notice", version: "2" }],
      }),
    );
    await window.fetch("https://elsewhere.test/api");
    await settle();
    expect(useLegalStatus.getState().pending).toEqual([]);
  });

  it("gives the caller the same response, still readable", async () => {
    const body = { code: "LEGAL_REACCEPTANCE_REQUIRED", pending: [] };
    original.mockResolvedValue(answer(403, body));
    const response = await window.fetch("/weavebff/api/v1/rooms");
    expect(response.status).toBe(403);
    expect(await response.json()).toEqual(body);
  });

  it("is installed once: one request reaches the original once", async () => {
    original.mockResolvedValue(answer(200, {}));
    await window.fetch("/weavebff/api/v1/rooms");
    expect(original).toHaveBeenCalledTimes(1);
  });

  it("does not break on an answer that is not JSON", async () => {
    original.mockResolvedValue(new Response("nope", { status: 403 }));
    const response = await window.fetch("/weavebff/api/v1/rooms");
    await settle();
    expect(response.status).toBe(403);
    expect(useLegalStatus.getState().pending).toEqual([]);
  });
});

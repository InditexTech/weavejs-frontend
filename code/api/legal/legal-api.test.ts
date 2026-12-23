// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getLegalAcceptanceStatus } from "./get-legal-acceptance-status";
import { postLegalAcceptance } from "./post-legal-acceptance";
import { LegalApiError, toPending } from "./legal-url";

const respond = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status });

const fetchMock = vi.fn();

beforeEach(() => {
  fetchMock.mockReset();
  vi.stubGlobal("fetch", fetchMock);
  vi.stubEnv("VITE_APP_HOST", "https://app.test");
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("getLegalAcceptanceStatus", () => {
  it("asks the backend with the cookies and reads what is pending", async () => {
    fetchMock.mockResolvedValue(
      respond(200, {
        upToDate: false,
        pending: [{ slug: "legal-notice", version: "1.1" }],
      }),
    );
    const status = await getLegalAcceptanceStatus();
    expect(fetchMock).toHaveBeenCalledWith(
      "https://app.test/weavebff/api/legal/acceptance/status",
      { credentials: "include" },
    );
    expect(status).toEqual({
      upToDate: false,
      pending: [{ slug: "legal-notice", version: "1.1" }],
    });
  });

  it("reads an empty list as up to date", async () => {
    fetchMock.mockResolvedValue(respond(200, { upToDate: true, pending: [] }));
    expect(await getLegalAcceptanceStatus()).toEqual({
      upToDate: true,
      pending: [],
    });
  });

  it("fails with the status when the backend refuses", async () => {
    fetchMock.mockResolvedValue(respond(401, { error: "Unauthorized" }));
    await expect(getLegalAcceptanceStatus()).rejects.toMatchObject({
      name: "LegalApiError",
      status: 401,
    });
  });
});

describe("postLegalAcceptance", () => {
  const accepted = [
    { slug: "legal-notice", version: "1.1" },
    { slug: "privacy-policy", version: "1.1" },
  ] as const;

  it("posts the accepted documents and reads what is left", async () => {
    fetchMock.mockResolvedValue(respond(200, { upToDate: true, pending: [] }));
    const status = await postLegalAcceptance(accepted);
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("https://app.test/weavebff/api/legal/acceptance");
    expect(init.method).toBe("POST");
    expect(init.credentials).toBe("include");
    expect(JSON.parse(init.body)).toEqual({ accepted });
    expect(status.upToDate).toBe(true);
  });

  it("keeps the code of the backend when it refuses", async () => {
    fetchMock.mockResolvedValue(
      respond(400, { code: "LEGAL_VERSION_NOT_CURRENT" }),
    );
    const failure = await postLegalAcceptance(accepted).catch((e) => e);
    expect(failure).toBeInstanceOf(LegalApiError);
    expect(failure).toMatchObject({
      status: 400,
      code: "LEGAL_VERSION_NOT_CURRENT",
    });
  });

  it("copes with an answer that is not JSON", async () => {
    fetchMock.mockResolvedValue(new Response("nope", { status: 502 }));
    await expect(postLegalAcceptance(accepted)).rejects.toMatchObject({
      status: 502,
      code: undefined,
    });
  });
});

describe("toPending", () => {
  it("keeps only the documents it knows", () => {
    expect(
      toPending([
        { slug: "legal-notice", version: "2" },
        { slug: "other", version: "1" },
        { slug: "privacy-policy" },
        null,
      ]),
    ).toEqual([{ slug: "legal-notice", version: "2" }]);
    expect(toPending("nope")).toEqual([]);
  });
});

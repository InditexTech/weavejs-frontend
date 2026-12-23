// SPDX-FileCopyrightText: 2026 2026 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { afterEach, describe, expect, it, vi } from "vitest";
import { isGifImage } from "./gif";

// the type the server sends for every image
const served = (body: string) => async () =>
  new Response(body, {
    headers: { "Content-Type": "application/octet-stream" },
  });

describe("isGifImage", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("tells a GIF by its first bytes", async () => {
    vi.stubGlobal("fetch", served("GIF89a..."));
    await expect(isGifImage("/a")).resolves.toBe(true);

    vi.stubGlobal("fetch", served("\u0089PNG...."));
    await expect(isGifImage("/b")).resolves.toBe(false);
  });
});

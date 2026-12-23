// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { afterEach, describe, expect, it, vi } from "vitest";
import siteGateMiddleware from "./site-gate";

const call = (path: string) => {
  const headers = new Headers();
  siteGateMiddleware({
    url: new URL(`https://x.test${path}`),
    res: { headers },
  });
  return headers;
};

describe("siteGateMiddleware", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("does nothing while no page takes the place of the app", () => {
    vi.stubEnv("VITE_COMING_SOON", "false");
    vi.stubEnv("VITE_DOWN", "false");
    expect(call("/rooms/abc").get("Cache-Control")).toBeNull();
  });

  it.each(["true", "false"])(
    "keeps the page of the gate out of the indexes and the caches (down: %s)",
    (down) => {
      vi.stubEnv("VITE_COMING_SOON", down === "true" ? "false" : "true");
      vi.stubEnv("VITE_DOWN", down);
      const headers = call("/rooms/abc");
      expect(headers.get("X-Robots-Tag")).toBe("noindex, nofollow");
      expect(headers.get("Cache-Control")).toBe("no-store");
    },
  );

  it("lets the health probes and the legal pages through", () => {
    vi.stubEnv("VITE_DOWN", "true");
    expect(call("/v1/liveness").get("Cache-Control")).toBeNull();
    expect(call("/privacy-policy").get("Cache-Control")).toBeNull();
  });

  it("lets the social card image through", () => {
    vi.stubEnv("VITE_COMING_SOON", "true");
    expect(call("/og-image.png").get("Cache-Control")).toBeNull();
  });

  it("marks the pages of the gates themselves", () => {
    vi.stubEnv("VITE_DOWN", "true");
    expect(call("/down").get("Cache-Control")).toBe("no-store");
  });
});

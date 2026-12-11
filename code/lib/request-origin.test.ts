// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { describe, expect, it } from "vitest";
import { resolveOrigin } from "./request-origin";

const headers = (h: Record<string, string>) => (name: string) => h[name];
const url = new URL("http://localhost:3000/rooms/a");

describe("resolveOrigin", () => {
  it("uses the forwarded proto and host", () => {
    expect(
      resolveOrigin(
        headers({
          "x-forwarded-proto": "https",
          "x-forwarded-host": "weavejs-dev.cloud.inditex.com",
          host: "10.0.0.4:3000",
        }),
        url,
      ),
    ).toBe("https://weavejs-dev.cloud.inditex.com");
  });

  it("takes the first value of a comma-separated list", () => {
    expect(
      resolveOrigin(
        headers({
          "x-forwarded-proto": "https, http",
          "x-forwarded-host": "weavejs.cloud.inditex.com, internal",
        }),
        url,
      ),
    ).toBe("https://weavejs.cloud.inditex.com");
  });

  it("falls back to the Host header and the request scheme", () => {
    expect(resolveOrigin(headers({ host: "example.test:8080" }), url)).toBe(
      "http://example.test:8080",
    );
  });

  it("falls back to the request URL with no headers", () => {
    expect(resolveOrigin(headers({}), url)).toBe("http://localhost:3000");
  });

  it("ignores an unknown proto and a malformed host", () => {
    expect(
      resolveOrigin(
        headers({
          "x-forwarded-proto": "javascript",
          "x-forwarded-host": 'evil.com"><script>',
          host: "ok.test",
        }),
        url,
      ),
    ).toBe("http://ok.test");
  });
});

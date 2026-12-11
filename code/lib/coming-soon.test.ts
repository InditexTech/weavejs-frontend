// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { afterEach, describe, expect, it, vi } from "vitest";
import { activeGate, isAllowedPath } from "./coming-soon";

describe("isAllowedPath", () => {
  it.each([
    "/v1/liveness",
    "/v1/readiness/",
    "/weavebff/api/v1/x",
    "/coming-soon",
    "/down",
    "/fonts/inter-regular.ttf",
    "/favicon.ico",
    "/og-image.png",
    "/cookies-policy",
    "/legal-notice",
    "/privacy-policy/",
  ])("allows %s", (p) => expect(isAllowedPath(p)).toBe(true));

  it.each([
    "/",
    "/rooms/abc",
    "/use-cases/x",
    "/v1x",
    "/coming-soonx",
    "/downx",
  ])("blocks %s", (p) => expect(isAllowedPath(p)).toBe(false));
});

describe("activeGate", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("is none when nothing is on", () => {
    vi.stubEnv("VITE_COMING_SOON", "false");
    vi.stubEnv("VITE_DOWN", "false");
    expect(activeGate()).toBeNull();
  });

  it("is coming soon when it is on", () => {
    vi.stubEnv("VITE_COMING_SOON", "true");
    vi.stubEnv("VITE_DOWN", "false");
    expect(activeGate()).toBe("coming-soon");
  });

  it("is down when it is on, even if coming soon is too", () => {
    vi.stubEnv("VITE_COMING_SOON", "true");
    vi.stubEnv("VITE_DOWN", "true");
    expect(activeGate()).toBe("down");
  });
});

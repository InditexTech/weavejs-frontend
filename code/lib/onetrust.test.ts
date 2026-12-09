// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  getOneTrustConfig,
  hasFunctionalConsent,
  openCookieSettings,
  readPreference,
  savePreference,
} from "./onetrust";

describe("getOneTrustConfig", () => {
  it("resolves dev", () => {
    const c = getOneTrustConfig("dev");
    expect(c?.domainId).toBe("01a212a5-64d4-7234-8198-fe3033eae3b4");
  });

  it("resolves pro", () => {
    const c = getOneTrustConfig("pro");
    expect(c?.domainId).toBe("01a20d38-4629-711e-afd3-95befbf4127e");
  });

  it("uses the same id in the auto-block URL", () => {
    for (const env of ["dev", "pro"]) {
      const c = getOneTrustConfig(env)!;
      expect(c.autoBlockSrc).toBe(
        `https://cdn.cookielaw.org/consent/${c.domainId}/OtAutoBlock.js`,
      );
    }
  });

  it.each([undefined, null, "", "DEV", "prod", "staging", "toString", 1])(
    "returns undefined for %s",
    (v) => expect(getOneTrustConfig(v)).toBeUndefined(),
  );
});

describe("openCookieSettings", () => {
  afterEach(() => {
    delete (window as { OneTrust?: unknown }).OneTrust;
  });

  it("toggles the OneTrust preference centre", () => {
    const ToggleInfoDisplay = vi.fn();
    (window as { OneTrust?: unknown }).OneTrust = { ToggleInfoDisplay };
    openCookieSettings();
    expect(ToggleInfoDisplay).toHaveBeenCalledTimes(1);
  });

  it("does nothing when OneTrust is not loaded", () => {
    expect(() => openCookieSettings()).not.toThrow();
  });
});

describe("preferences storage", () => {
  beforeEach(() => {
    vi.stubEnv("VITE_APP_ENV", "dev");
    localStorage.clear();
    delete (window as { OnetrustActiveGroups?: string }).OnetrustActiveGroups;
  });
  afterEach(() => vi.unstubAllEnvs());

  it("does not store before functional consent", () => {
    savePreference("k", "v");
    expect(localStorage.getItem("k")).toBeNull();
    expect(hasFunctionalConsent()).toBe(false);
  });

  it("stores and reads with functional consent", () => {
    (window as { OnetrustActiveGroups?: string }).OnetrustActiveGroups =
      ",C0001,C0003,";
    savePreference("k", "v");
    expect(readPreference("k")).toBe("v");
  });

  it("forgets and ignores the value when consent is missing", () => {
    localStorage.setItem("k", "v");
    expect(readPreference("k")).toBeNull();
    savePreference("k", "v");
    expect(localStorage.getItem("k")).toBeNull();
  });
});

// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { describe, expect, it } from "vitest";
import {
  ARCHIVED_DOCUMENTS,
  LEGAL_SLUGS,
  formatEffectiveDate,
  getArchivedDocument,
  getCurrentDocument,
  listArchivedDocuments,
  parseLegalDocument,
} from "./legal-documents";

describe("parseLegalDocument", () => {
  it("reads version, effective date and body", () => {
    const doc = parseLegalDocument(
      "legal-notice",
      "---\nversion: 2.1\neffective: 2027-01-15\n---\nBody text\n",
    );
    expect(doc).toEqual({
      slug: "legal-notice",
      version: "2.1",
      effective: "2027-01-15",
      material: false,
      body: "Body text\n",
    });
  });

  it("reads material as true, and as false when it is absent", () => {
    const withFlag = parseLegalDocument(
      "legal-notice",
      "---\nversion: 2.0\neffective: 2027-01-15\nmaterial: true\n---\nx",
    );
    expect(withFlag.material).toBe(true);
    const without = parseLegalDocument(
      "legal-notice",
      "---\nversion: 2.0\neffective: 2027-01-15\n---\nx",
    );
    expect(without.material).toBe(false);
  });

  it("rejects a material that is neither true nor false", () => {
    expect(() =>
      parseLegalDocument(
        "privacy-policy",
        "---\nversion: 2.0\neffective: 2027-01-15\nmaterial: maybe\n---\nx",
      ),
    ).toThrow(/privacy-policy.*material/);
  });

  it("rejects a text without front matter", () => {
    expect(() => parseLegalDocument("legal-notice", "Body")).toThrow();
  });

  it("rejects a missing version or a malformed date", () => {
    expect(() =>
      parseLegalDocument("legal-notice", "---\neffective: 2027-01-15\n---\nx"),
    ).toThrow();
    expect(() =>
      parseLegalDocument(
        "legal-notice",
        "---\nversion: 1.0\neffective: 15/01/2027\n---\nx",
      ),
    ).toThrow();
  });
});

describe("published legal documents", () => {
  it.each(LEGAL_SLUGS)("%s has a current version", (slug) => {
    const doc = getCurrentDocument(slug);
    expect(doc.version).toBeTruthy();
    expect(doc.body.trim().length).toBeGreaterThan(0);
  });

  it.each(LEGAL_SLUGS)("%s keeps unique versions", (slug) => {
    const versions = [
      getCurrentDocument(slug).version,
      ...listArchivedDocuments(slug).map((d) => d.version),
    ];
    expect(new Set(versions).size).toBe(versions.length);
  });

  it("archived versions are retrievable and listed newest first", () => {
    for (const d of ARCHIVED_DOCUMENTS) {
      expect(getArchivedDocument(d.slug, d.version)).toBe(d);
    }
    for (const slug of LEGAL_SLUGS) {
      const dates = listArchivedDocuments(slug).map((d) => d.effective);
      expect(dates).toEqual([...dates].sort().reverse());
    }
  });

  it("returns nothing for an unknown version", () => {
    expect(getArchivedDocument("privacy-policy", "0.0")).toBeUndefined();
  });
});

describe("formatEffectiveDate", () => {
  it("writes the date in full", () => {
    expect(formatEffectiveDate("2026-12-03")).toBe("3 December 2026");
  });
});

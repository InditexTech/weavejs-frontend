// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { describe, expect, it } from "vitest";
import {
  ARCHIVED_DOCUMENTS,
  CURRENT_DOCUMENTS,
  LEGAL_SLUGS,
  type LegalDocument,
  type LegalSlug,
} from "./legal-documents";
import { legalDocumentsConfig } from "./legal-documents-config";

const doc = (
  slug: LegalSlug,
  version: string,
  effective: string,
  material = false,
): LegalDocument => ({ slug, version, effective, material, body: "x" });

describe("legalDocumentsConfig", () => {
  const current = {
    "cookies-policy": doc("cookies-policy", "1.0", "2026-12-03"),
    "legal-notice": doc("legal-notice", "2.0", "2027-02-01", true),
    "privacy-policy": doc("privacy-policy", "1.0", "2026-12-03"),
  } as Record<LegalSlug, LegalDocument>;

  it("lists the versions oldest first with the current one last", () => {
    const config = legalDocumentsConfig(
      current,
      [
        doc("legal-notice", "1.1", "2027-01-10", false),
        doc("legal-notice", "1.0", "2026-12-03"),
      ],
      ["legal-notice", "privacy-policy"],
    );
    expect(config["legal-notice"]).toEqual([
      { version: "1.0", material: false },
      { version: "1.1", material: false },
      { version: "2.0", material: true },
    ]);
    expect(config["privacy-policy"]).toEqual([
      { version: "1.0", material: false },
    ]);
    expect(Object.keys(config)).toEqual(["legal-notice", "privacy-policy"]);
  });

  it("refuses a current version that is not the newest", () => {
    expect(() =>
      legalDocumentsConfig(
        current,
        [doc("legal-notice", "3.0", "2027-03-01")],
        ["legal-notice"],
      ),
    ).toThrow(/not effective after/);
  });

  it("refuses repeated versions", () => {
    expect(() =>
      legalDocumentsConfig(
        current,
        [doc("legal-notice", "2.0", "2027-01-01")],
        ["legal-notice"],
      ),
    ).toThrow(/unique/);
  });

  it("holds for the published documents, with the current version last", () => {
    const config = legalDocumentsConfig(
      CURRENT_DOCUMENTS,
      ARCHIVED_DOCUMENTS,
      LEGAL_SLUGS,
    );
    for (const slug of LEGAL_SLUGS) {
      const versions = config[slug];
      expect(versions[versions.length - 1].version).toBe(
        CURRENT_DOCUMENTS[slug].version,
      );
    }
  });
});

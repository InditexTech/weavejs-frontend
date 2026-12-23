// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import type { LegalDocument, LegalSlug } from "./legal-document-parse";

export type BackendLegalConfig = Record<
  string,
  { version: string; material: boolean }[]
>;

/**
 * The `LEGAL_DOCUMENTS` of the backend: for each document its versions, oldest
 * first and the current one last, each with whether it is material. Built from
 * the front matter so the two cannot be edited apart.
 */
export function legalDocumentsConfig(
  current: Record<LegalSlug, LegalDocument>,
  archived: readonly LegalDocument[],
  slugs: readonly LegalSlug[],
): BackendLegalConfig {
  const config: BackendLegalConfig = {};
  for (const slug of slugs) {
    const doc = current[slug];
    const older = archived
      .filter((d) => d.slug === slug)
      .sort((a, b) => a.effective.localeCompare(b.effective));
    const last = older[older.length - 1];
    if (last && last.effective >= doc.effective) {
      throw new Error(
        `${slug}: the current version ${doc.version} is not effective after the archived ${last.version}`,
      );
    }
    const versions = [...older, doc].map((d) => ({
      version: d.version,
      material: d.material,
    }));
    if (new Set(versions.map((v) => v.version)).size !== versions.length) {
      throw new Error(`${slug}: versions are not unique`);
    }
    config[slug] = versions;
  }
  return config;
}

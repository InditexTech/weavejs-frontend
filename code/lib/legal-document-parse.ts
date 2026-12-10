// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

export const LEGAL_SLUGS = [
  "cookies-policy",
  "legal-notice",
  "privacy-policy",
] as const;

export type LegalSlug = (typeof LEGAL_SLUGS)[number];

export type LegalDocument = {
  slug: LegalSlug;
  version: string;
  /** ISO date (YYYY-MM-DD) from which this version applies. */
  effective: string;
  /** Users who accepted an earlier version have to accept this one again. */
  material: boolean;
  body: string;
};

const FRONT_MATTER = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/;

export function parseLegalDocument(
  slug: LegalSlug,
  raw: string,
): LegalDocument {
  const match = FRONT_MATTER.exec(raw);
  if (!match) throw new Error(`Legal document ${slug} has no front matter`);
  const fields: Record<string, string> = {};
  for (const line of match[1].split(/\r?\n/)) {
    const i = line.indexOf(":");
    if (i > 0) fields[line.slice(0, i).trim()] = line.slice(i + 1).trim();
  }
  const { version, effective } = fields;
  if (!version || !/^\d{4}-\d{2}-\d{2}$/.test(effective ?? "")) {
    throw new Error(
      `Legal document ${slug} needs "version" and an ISO "effective" date`,
    );
  }
  const flag = fields.material ?? "false";
  if (flag !== "true" && flag !== "false") {
    throw new Error(
      `Legal document ${slug} has a "material" that is not true or false`,
    );
  }
  return {
    slug,
    version,
    effective,
    material: flag === "true",
    body: raw.slice(match[0].length),
  };
}

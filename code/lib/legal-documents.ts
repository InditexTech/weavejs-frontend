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
  return { slug, version, effective, body: raw.slice(match[0].length) };
}

const currentRaw = import.meta.glob("../content/legal/*.md", {
  query: "?raw",
  import: "default",
  eager: true,
}) as Record<string, string>;

const archiveRaw = import.meta.glob("../content/legal/archive/*/*.md", {
  query: "?raw",
  import: "default",
  eager: true,
}) as Record<string, string>;

function isSlug(value: string): value is LegalSlug {
  return (LEGAL_SLUGS as readonly string[]).includes(value);
}

function buildCurrent(files: Record<string, string>) {
  const result = {} as Record<LegalSlug, LegalDocument>;
  for (const [path, raw] of Object.entries(files)) {
    const slug = path.split("/").pop()?.replace(/\.md$/, "") ?? "";
    if (isSlug(slug)) result[slug] = parseLegalDocument(slug, raw);
  }
  return result;
}

function buildArchive(files: Record<string, string>) {
  const result: LegalDocument[] = [];
  for (const [path, raw] of Object.entries(files)) {
    const parts = path.split("/");
    const slug = parts[parts.length - 2];
    if (isSlug(slug)) result.push(parseLegalDocument(slug, raw));
  }
  return result;
}

export const CURRENT_DOCUMENTS = buildCurrent(currentRaw);
export const ARCHIVED_DOCUMENTS = buildArchive(archiveRaw);

export function getCurrentDocument(slug: LegalSlug): LegalDocument {
  return CURRENT_DOCUMENTS[slug];
}

export function getArchivedDocument(
  slug: LegalSlug,
  version: string,
): LegalDocument | undefined {
  return ARCHIVED_DOCUMENTS.find(
    (d) => d.slug === slug && d.version === version,
  );
}

export function hasLegalVersion(slug: LegalSlug, version: string): boolean {
  return (
    getCurrentDocument(slug).version === version ||
    getArchivedDocument(slug, version) !== undefined
  );
}

/** Replaced versions of a document, newest first. */
export function listArchivedDocuments(slug: LegalSlug): LegalDocument[] {
  return ARCHIVED_DOCUMENTS.filter((d) => d.slug === slug).sort((a, b) =>
    b.effective.localeCompare(a.effective),
  );
}

export function formatEffectiveDate(iso: string): string {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${iso}T00:00:00Z`));
}

// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

// Prints the LEGAL_DOCUMENTS the backend needs, from the front matter of the
// legal documents: `npm run legal:config`.

import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  LEGAL_SLUGS,
  parseLegalDocument,
  type LegalDocument,
  type LegalSlug,
} from "../lib/legal-document-parse";
import { legalDocumentsConfig } from "../lib/legal-documents-config";

const root = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../content/legal",
);

const read = (file: string, slug: LegalSlug) =>
  parseLegalDocument(slug, readFileSync(file, "utf8"));

const current = Object.fromEntries(
  LEGAL_SLUGS.map((slug) => [slug, read(path.join(root, `${slug}.md`), slug)]),
) as Record<LegalSlug, LegalDocument>;

const archived: LegalDocument[] = [];
for (const slug of LEGAL_SLUGS) {
  const dir = path.join(root, "archive", slug);
  if (!existsSync(dir)) continue;
  for (const name of readdirSync(dir)) {
    if (name.endsWith(".md")) archived.push(read(path.join(dir, name), slug));
  }
}

const { "cookies-policy": _cookies, ...config } = legalDocumentsConfig(
  current,
  archived,
  ["legal-notice", "privacy-policy"],
);
void _cookies;
console.log(JSON.stringify(config));

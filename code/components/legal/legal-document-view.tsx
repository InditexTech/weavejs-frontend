// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { Link, notFound } from "@tanstack/react-router";
import { LegalPage } from "./legal-page";
import { Markdown } from "./markdown";
import { CookieDeclaration } from "./cookie-declaration";
import { markdownHeadings } from "./toc";
import { prose } from "./prose";
import {
  formatEffectiveDate,
  getArchivedDocument,
  getCurrentDocument,
  listArchivedDocuments,
  type LegalSlug,
} from "@/lib/legal-documents";

const COOKIE_LIST_MARKER = "<!-- cookie-list -->";

const VERSION_ROUTES = {
  "cookies-policy": "/cookies-policy/$version",
  "legal-notice": "/legal-notice/$version",
  "privacy-policy": "/privacy-policy/$version",
} as const;

type Props = {
  slug: LegalSlug;
  title: string;
  /** An archived version; the current one when not given. */
  version?: string;
};

export function LegalDocumentView({ slug, title, version }: Readonly<Props>) {
  const current = getCurrentDocument(slug);
  const archived =
    version === undefined || version === current.version
      ? undefined
      : getArchivedDocument(slug, version);
  if (version !== undefined && version !== current.version && !archived) {
    throw notFound();
  }
  const doc = archived ?? current;
  const [before, after = ""] = doc.body.split(COOKIE_LIST_MARKER);
  const previous = archived ? [] : listArchivedDocuments(slug);

  return (
    <LegalPage title={title} toc={markdownHeadings(doc.body)}>
      <p className={prose.note}>
        Version {doc.version} · Effective {formatEffectiveDate(doc.effective)}
      </p>
      {archived && (
        <p className={prose.p} role="note">
          This version has been replaced. The current version is{" "}
          <Link to={`/${slug}`} className={prose.link}>
            {current.version}
          </Link>
          .
        </p>
      )}
      <Markdown>{before}</Markdown>
      {slug === "cookies-policy" && !archived ? <CookieDeclaration /> : null}
      {after && <Markdown>{after}</Markdown>}
      {previous.length > 0 && (
        <nav aria-label="Previous versions" className="mt-10">
          <h2 className={prose.h2}>Previous versions</h2>
          <ul className={prose.ul}>
            {previous.map((d) => (
              <li key={d.version} className={prose.li}>
                <Link
                  to={VERSION_ROUTES[slug]}
                  params={{ version: d.version }}
                  className={prose.link}
                >
                  Version {d.version}
                </Link>{" "}
                · Effective {formatEffectiveDate(d.effective)}
              </li>
            ))}
          </ul>
        </nav>
      )}
    </LegalPage>
  );
}

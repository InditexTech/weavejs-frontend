// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { createFileRoute, notFound } from "@tanstack/react-router";
import { hasLegalVersion } from "@/lib/legal-documents";
import { LegalDocumentView } from "@/components/legal/legal-document-view";

export const Route = createFileRoute("/legal-notice/$version")({
  loader: ({ params }) => {
    if (!hasLegalVersion("legal-notice", params.version)) throw notFound();
  },
  component: function VersionPage() {
    const { version } = Route.useParams();
    return (
      <LegalDocumentView
        slug="legal-notice"
        title="Legal Notice"
        version={version}
      />
    );
  },
  head: () => ({ meta: [{ title: "Legal Notice | Weave.js" }] }),
});

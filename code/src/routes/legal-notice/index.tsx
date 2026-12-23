// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { createFileRoute } from "@tanstack/react-router";
import { LegalDocumentView } from "@/components/legal/legal-document-view";

export const Route = createFileRoute("/legal-notice/")({
  component: () => (
    <LegalDocumentView slug="legal-notice" title="Legal Notice" />
  ),
  head: () => ({ meta: [{ title: "Legal Notice | Weave.js" }] }),
});

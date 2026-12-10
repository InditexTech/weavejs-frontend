// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { createFileRoute } from "@tanstack/react-router";
import { UseCasesPage } from "@/components/use-cases/hub/use-cases-page";
import { RequireSession } from "@/components/session/require-session";

export const Route = createFileRoute("/use-cases/")({
  component: UseCasesRoute,
  head: () => ({ meta: [{ title: "Use cases | Weave.js" }] }),
});

function UseCasesRoute() {
  return (
    <RequireSession>
      <UseCasesPage />
    </RequireSession>
  );
}

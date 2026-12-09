// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { ClientOnly, createFileRoute } from "@tanstack/react-router";
import { StandaloneHomePage } from "@/components/use-cases/standalone/components/home/home";
import { AppProviders } from "@/src/providers";
import { RequireSession } from "@/components/session/require-session";
import { DesktopOnly } from "@/components/utils/desktop-only";
import { NotFound } from "@/components/not-found/not-found";

export const Route = createFileRoute("/use-cases/standalone/")({
  component: HomePage,
  head: () => ({
    meta: [
      {
        title: "Home | Standalone | Weave.js",
      },
    ],
  }),
  notFoundComponent: NotFound,
});

function HomePage() {
  return (
    <RequireSession>
      <ClientOnly fallback={null}>
        <DesktopOnly>
          <ClientOnly fallback={null}>
            <AppProviders>
              <StandaloneHomePage />
            </AppProviders>
          </ClientOnly>
        </DesktopOnly>
      </ClientOnly>
    </RequireSession>
  );
}

// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { ClientOnly, createFileRoute } from "@tanstack/react-router";
import { Home } from "@/components/home/home";
import { AppProviders } from "../providers";
import { safeNextPath } from "@/lib/use-cases";
import { DesktopOnly } from "@/components/utils/desktop-only";
import { NotFound } from "@/components/not-found/not-found";
import { NoSsr } from "@/components/room-components/no-ssr";

export const Route = createFileRoute("/")({
  validateSearch: (search: Record<string, unknown>): { next?: string } => {
    const next = safeNextPath(search.next);
    return next ? { next } : {};
  },
  component: HomePage,
  head: () => ({
    meta: [
      {
        title: "Home | Weave.js",
      },
    ],
  }),
  notFoundComponent: NotFound,
});

function HomePage() {
  return (
    <NoSsr>
      <DesktopOnly>
        <ClientOnly fallback={null}>
          <AppProviders>
            <Home />
          </AppProviders>
        </ClientOnly>
      </DesktopOnly>
    </NoSsr>
  );
}

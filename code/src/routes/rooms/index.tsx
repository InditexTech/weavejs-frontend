// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { ClientOnly, createFileRoute } from "@tanstack/react-router";
import { Home } from "@/components/home/home";
import { AppProviders } from "../../providers";
import { RequireSession } from "@/components/session/require-session";
import { DesktopOnly } from "@/components/utils/desktop-only";
import { NotFound } from "@/components/not-found/not-found";
import { NoSsr } from "@/components/room-components/no-ssr";

export const Route = createFileRoute("/rooms/")({
  component: RoomsRoute,
  head: () => ({
    meta: [{ title: "Collaborate | Weave.js" }],
  }),
  notFoundComponent: NotFound,
});

function RoomsRoute() {
  return (
    <RequireSession>
      <NoSsr>
        <DesktopOnly>
          <ClientOnly fallback={null}>
            <AppProviders>
              <Home view="rooms" />
            </AppProviders>
          </ClientOnly>
        </DesktopOnly>
      </NoSsr>
    </RequireSession>
  );
}

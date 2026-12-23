// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { DesktopOnly } from "@/components/utils/desktop-only";
import { createFileRoute } from "@tanstack/react-router";
import { NoSsr } from "@/components/room-components/no-ssr";
import { ClientOnly } from "@tanstack/react-router";
import { AppProviders } from "@/src/providers";
import { NotFound } from "@/components/not-found/not-found";
import { RoomAccessLink } from "@/components/room-access-link/room-access-link";

export const Route = createFileRoute("/rooms/access-link")({
  component: RoomPage,
  head: () => ({
    meta: [
      {
        title: "Room Access Link | Weave.js",
      },
    ],
  }),
  notFoundComponent: NotFound,
});

function RoomPage() {
  return (
    <NoSsr>
      <DesktopOnly>
        <ClientOnly fallback={null}>
          <AppProviders>
            <RoomAccessLink />
          </AppProviders>
        </ClientOnly>
      </DesktopOnly>
    </NoSsr>
  );
}

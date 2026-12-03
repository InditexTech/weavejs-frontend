// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { useGetSession } from "@/components/room-components/hooks/use-get-session";
import { rememberRoom } from "@/lib/recent-rooms";
import { createFileRoute } from "@tanstack/react-router";
import { NoSsr } from "@/components/room-components/no-ssr";
import { Room } from "@/components/room/room";
import { ClientOnly } from "@tanstack/react-router";
import { AppProviders } from "@/src/providers";
import { RequireSession } from "@/components/session/require-session";
import { NotFound } from "@/components/not-found/not-found";

export const Route = createFileRoute("/rooms/$roomId")({
  component: RoomPage,
  head: () => ({
    meta: [
      {
        title: "Room | Weave.js",
      },
    ],
  }),
  notFoundComponent: NotFound,
});

function RoomPage() {
  const { roomId } = Route.useParams();
  const { session } = useGetSession();
  const userId = session?.user?.id;
  // For the "back to" of the home.
  React.useEffect(() => {
    if (userId) rememberRoom(userId, roomId);
  }, [userId, roomId]);

  return (
    <RequireSession>
      <NoSsr fallback={<div className="h-full w-full bg-neutral-100" />}>
        <div className="hidden lg:block w-full h-full">
          <ClientOnly
            fallback={<div className="h-full w-full bg-neutral-100" />}
          >
            <AppProviders>
              <Room />
            </AppProviders>
          </ClientOnly>
        </div>
        <div className="block block lg:hidden flex justify-center items-center text-center w-full h-full">
          <div>
            <b>Weave.js</b> only works
            <br />
            on resolutions greater than <b>768px</b>
            <br />
            (tablet or desktop devices)
          </div>
        </div>
      </NoSsr>
    </RequireSession>
  );
}

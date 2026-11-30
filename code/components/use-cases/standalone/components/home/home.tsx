// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { Toaster } from "@/components/ui/sonner";
import { useGetSession } from "@/components/room-components/hooks/use-get-session";
import { ShowcaseShell } from "@/components/showcase/showcase-shell";
import { SessionLogin } from "@/components/session/session.login";
import { Rooms } from "@/components/room-components/rooms/rooms";
import { CreateRoomDialog } from "@/components/room-components/overlay/create-room";
import { JoinRoomDialog } from "@/components/room-components/overlay/join-room";
import { EditRoomDialog } from "@/components/room-components/overlay/edit-room";
import { DeleteRoomDialog } from "@/components/room-components/overlay/delete-room";
import { RoomAccessLinkDialog } from "@/components/room-components/overlay/room-acces-link";

export const StandaloneHomePage = () => {
  const { session } = useGetSession();

  return (
    <>
      <ShowcaseShell contentClassName="items-center justify-center">
        <div
          key={session ? "in" : "out"}
          className="room-fade-in flex min-h-0 w-full flex-1 flex-col items-center justify-center"
        >
          {!session && <SessionLogin showIntro />}
          {session && <Rooms kind="standalone" />}
        </div>
      </ShowcaseShell>
      <CreateRoomDialog kind="standalone" />
      <JoinRoomDialog />
      <EditRoomDialog />
      <DeleteRoomDialog />
      <RoomAccessLinkDialog />
      <Toaster
        offset={16}
        mobileOffset={16}
        toastOptions={{
          classNames: {
            toast: "w-full !font-light text-xs drop-shadow",
            content: "w-full",
            title: "w-full !font-light text-sm",
            description: "w-full !font-light text-xs !text-black",
          },
          style: {
            borderRadius: "0px",
            boxShadow: "none",
          },
        }}
      />
    </>
  );
};

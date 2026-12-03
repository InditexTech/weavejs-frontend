// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { Toaster } from "@/components/ui/sonner";
import { createPortal } from "react-dom";
import { Rooms } from "../room-components/rooms/rooms";
import { CreateRoomDialog } from "../room-components/overlay/create-room";
import { useGetSession } from "../room-components/hooks/use-get-session";
import { ShowcaseShell } from "../showcase/showcase-shell";
import { EditRoomDialog } from "../room-components/overlay/edit-room";
import { DeleteRoomDialog } from "../room-components/overlay/delete-room";
import { RoomAccessLinkDialog } from "../room-components/overlay/room-acces-link";
import { JoinRoomDialog } from "../room-components/overlay/join-room";
import { useGlobalEvents } from "../room-components/hooks/use-global-events";
import { useHandleGlobalEvents } from "../room-components/hooks/use-handle-global-events";
import { useSearch } from "@tanstack/react-router";
import { LoggedHome } from "./logged-home";
import { SessionLogin } from "../session/session.login";

type HomeProps = {
  /** "home" is the page of the signed in, or the sign in; "rooms" is the list of rooms. */
  view?: "home" | "rooms";
};

export const Home = ({ view = "home" }: Readonly<HomeProps>) => {
  return (
    <>
      <HomeInternal view={view} />
      <Toasts />
    </>
  );
};

const HomeInternal = ({ view }: Readonly<Required<HomeProps>>) => {
  const { session } = useGetSession();
  const { next } = useSearch({ strict: false }) as { next?: string };

  useGlobalEvents();
  useHandleGlobalEvents();

  return (
    <>
      <ShowcaseShell contentClassName="items-center justify-center">
        <div
          key={session ? "in" : "out"}
          className="room-fade-in flex min-h-0 w-full flex-1 flex-col items-center justify-center"
        >
          {!session && <SessionLogin showIntro redirectTo={next} />}
          {session && view === "rooms" && <Rooms kind="showcase" />}
          {session && view === "home" && <LoggedHome />}
        </div>
      </ShowcaseShell>
      <CreateRoomDialog kind="showcase" />
      <JoinRoomDialog />
      <EditRoomDialog />
      <DeleteRoomDialog />
      <RoomAccessLinkDialog />
    </>
  );
};

const Toasts = () => {
  const toasterContent = (
    <Toaster
      offset={16}
      mobileOffset={16}
      position="bottom-right"
      toastOptions={{
        classNames: {
          toast: "w-full !font-light text-xs",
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
  );

  // Only render in the browser
  if (typeof window === "undefined") return null;

  return createPortal(toasterContent, document.body);
};

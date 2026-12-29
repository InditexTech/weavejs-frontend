// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { WEAVE_STORE_CONNECTION_STATUS } from "@inditextech/weave-types";
import { useWeave } from "@inditextech/weave-react";
import { useCollaborationRoom } from "@/store/store";
import { cn } from "@/lib/utils";
import { RoomConnectionPlug } from "./room.connection-plug";

/**
 * Tells that the room is not reachable when there is no panel at the left to
 * hold the notice (floating, or Minimal UI): a bar at the top, between the room
 * and the sidebar, styled like the other floating tools (connection test): light
 * surface, three dots for the state, a quiet detail, and a retry button.
 */
export const RoomConnectionRibbon = ({
  className,
}: Readonly<{ className?: string }>) => {
  const instance = useWeave((state) => state.instance);
  const status = useWeave((state) => state.connection.status);

  const leaving = useCollaborationRoom((state) => state.leavingRoom);
  const connected = status === WEAVE_STORE_CONNECTION_STATUS.CONNECTED;
  const trying =
    status === WEAVE_STORE_CONNECTION_STATUS.CONNECTING ||
    status === WEAVE_STORE_CONNECTION_STATUS.SWITCHING_ROOM;

  const retry = React.useCallback(async () => {
    if (!instance) {
      return;
    }

    await instance.getStore().connect();
  }, [instance]);

  if (connected || leaving) {
    return null;
  }

  return (
    <div
      role="status"
      data-room-ui=""
      className={cn(
        "conn-ribbon-in absolute left-1/2 top-[calc(8px+var(--room-ruler,0px))] z-[3] flex h-[44px] w-max max-w-[calc(100%-440px)] items-center gap-2 overflow-hidden border border-[#cfe4f7] bg-white pl-3 pr-2 font-inter text-[#0b2a45] shadow-[0_4px_16px_rgba(13,60,110,0.14),0_1px_3px_rgba(13,60,110,0.1)]",
        className,
      )}
    >
      <RoomConnectionPlug trying={trying} className="size-5 text-[#0b2a45]" />
      <span className="shrink-0 text-xs text-[#0b2a45]">
        {trying ? "Reaching the room…" : "You are offline"}
      </span>
      <span className="min-w-0 truncate text-xs text-[#3f6585]">
        {trying
          ? "This takes a moment."
          : "The connection to the room was lost."}
      </span>
      <button
        type="button"
        disabled={trying}
        onClick={retry}
        className="ml-1 h-[28px] shrink-0 cursor-pointer bg-[#1b1d22] px-3 text-xs font-normal text-white transition-colors hover:bg-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black/40 disabled:cursor-default disabled:opacity-40 disabled:hover:bg-[#1b1d22]"
      >
        Try again
      </button>
    </div>
  );
};

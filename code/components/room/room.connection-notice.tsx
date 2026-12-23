// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { WEAVE_STORE_CONNECTION_STATUS } from "@inditextech/weave-types";
import { useWeave } from "@inditextech/weave-react";
import { cn } from "@/lib/utils";
import { RoomConnectionPlug } from "./room.connection-plug";

/**
 * Tells that the room is not reachable, in the body of the panel at the left:
 * no box, the type does the work. Everything starts at the same left edge as
 * the title in the header. A plug shows the state, apart when the connection
 * is lost and closing in while it tries, and the user can try again; while it
 * tries there is nothing to press.
 */
export const RoomConnectionNotice = ({
  className,
}: Readonly<{ className?: string }>) => {
  const instance = useWeave((state) => state.instance);
  const status = useWeave((state) => state.connection.status);

  const trying =
    status === WEAVE_STORE_CONNECTION_STATUS.CONNECTING ||
    status === WEAVE_STORE_CONNECTION_STATUS.SWITCHING_ROOM;

  const retry = React.useCallback(async () => {
    if (!instance) {
      return;
    }

    await instance.getStore().connect();
  }, [instance]);

  return (
    <div
      role="status"
      className={cn("h-full px-4 pt-5 font-inter text-[#1a1a1a]", className)}
    >
      <RoomConnectionPlug
        trying={trying}
        className="mb-3 size-9 text-[#1a1a1a]"
      />
      <h3 className="text-[22px] font-light leading-[1.15] tracking-[-0.01em] text-balance">
        {trying ? "Reaching the room…" : "You are offline."}
      </h3>
      <p className="mb-4 mt-2 max-w-[280px] text-[13px] leading-[1.45] text-[#595959]">
        {trying
          ? "This takes a moment."
          : "The connection to the room was lost."}
      </p>
      <button
        type="button"
        disabled={trying}
        onClick={retry}
        className="group inline-flex cursor-pointer items-center gap-1.5 bg-transparent p-0 text-sm text-[#1a1a1a] outline-none focus-visible:ring-2 focus-visible:ring-[#0d99ff] focus-visible:ring-offset-2 disabled:cursor-default disabled:opacity-35"
      >
        <span className="bg-[linear-gradient(currentColor,currentColor)] bg-[length:100%_1px] bg-[position:0_100%] bg-no-repeat pb-0.5">
          Try again
        </span>
        <span
          aria-hidden="true"
          className="inline-block transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:translate-x-[3px] motion-reduce:transition-none"
        >
          →
        </span>
      </button>
    </div>
  );
};

// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { useCollaborationRoom } from "@/store/store";
import { useWeave } from "@inditextech/weave-react";
import {
  WEAVE_INSTANCE_STATUS,
  WEAVE_STORE_CONNECTION_STATUS,
} from "@inditextech/weave-types";
import { cn } from "@/lib/utils";
import { ConnectionTestsOverlay } from "../room-components/overlay/connection-tests-overlay";
import {
  BrushLabBoot,
  BrushLabOverlay,
} from "../room-components/overlay/brush-lab-overlay";
import { isBrushLabEnabled } from "@/lib/brush-lab/flag";

/** How long a page can take before the canvas shows that it is changing. */
const PAGE_INDICATOR_DELAY_MS = 150;
/** The new page fades in this long; the same as `.page-switch-reveal` in globals.css. */
const PAGE_REVEAL_MS = 240;

export const WEAVE_INSTANCE_STATUS_MAP = {
  ["idle"]: "Idle",
  ["starting"]: "Starting page",
  ["loadingFonts"]: "Preloading fonts",
  ["connectingToRoom"]: "Connecting to page",
  ["connectingError"]: "Page connection error",
  ["loadingRoom"]: "Loading page",
  ["running"]: "Ready",
} as const;

export const RoomCanvas = React.memo(() => {
  const isRoomSwitching = useWeave((state) => state.room.switching);
  const status = useWeave((state) => state.status);
  const roomLoaded = useWeave((state) => state.room.loaded);
  const weaveConnectionStatus = useWeave((state) => state.connection.status);

  const afterLoadFit = useCollaborationRoom((state) => state.afterLoadFit);
  const actualPageElement = useCollaborationRoom(
    (state) => state.pages.actualPageElement,
  );
  const showMinimap = useCollaborationRoom((state) => state.ui.minimap);
  const backgroundColor = useCollaborationRoom(
    (state) => state.backgroundColor,
  );
  const roomPageFetching = useCollaborationRoom(
    (state) => state.pages.fetching,
  );
  const roomPageAdding = useCollaborationRoom((state) => state.pages.adding);
  const roomPageRemoving = useCollaborationRoom(
    (state) => state.pages.removing,
  );

  const [hasFitted, setHasFitted] = React.useState(false);
  React.useEffect(() => {
    if (afterLoadFit) setHasFitted(true);
  }, [afterLoadFit]);
  // initial "Initializing" is covered by the room loader; only show on later switches
  const showFitOverlay = hasFitted && !afterLoadFit;

  const roomFullyLoaded = React.useMemo(() => {
    return status === WEAVE_INSTANCE_STATUS.RUNNING && roomLoaded;
  }, [status, roomLoaded]);

  const switching =
    isRoomSwitching ||
    showFitOverlay ||
    roomPageFetching ||
    roomPageAdding ||
    roomPageRemoving;

  // a page that comes at once shows nothing but a short fade; the indicator is only for a wait
  const [showIndicator, setShowIndicator] = React.useState(false);
  const [reveal, setReveal] = React.useState(false);
  const wasSwitching = React.useRef(false);
  React.useEffect(() => {
    if (switching) {
      wasSwitching.current = true;
      const timeout = window.setTimeout(
        () => setShowIndicator(true),
        PAGE_INDICATOR_DELAY_MS,
      );
      return () => window.clearTimeout(timeout);
    }

    setShowIndicator(false);
    if (wasSwitching.current) {
      wasSwitching.current = false;
      setReveal(true);
      const timeout = window.setTimeout(() => setReveal(false), PAGE_REVEAL_MS);
      return () => window.clearTimeout(timeout);
    }
  }, [switching]);

  const showOverlay = React.useMemo(() => {
    return (
      weaveConnectionStatus === WEAVE_STORE_CONNECTION_STATUS.ERROR ||
      weaveConnectionStatus === WEAVE_STORE_CONNECTION_STATUS.CONNECTING ||
      weaveConnectionStatus === WEAVE_STORE_CONNECTION_STATUS.DISCONNECTED ||
      (isRoomSwitching &&
        weaveConnectionStatus === WEAVE_STORE_CONNECTION_STATUS.DISCONNECTED)
    );
  }, [weaveConnectionStatus, isRoomSwitching]);

  return (
    <section className="absolute top-0 bottom-0 left-[var(--room-left-w)] right-[var(--room-right-w)] flex z-0 overflow-hidden">
      <div
        id="weave"
        tabIndex={0}
        style={{
          background: backgroundColor,
        }}
        className={cn("w-full h-full relative overflow-hidden", {
          ["opacity-55 transition-opacity duration-200 motion-reduce:transition-none"]:
            showIndicator && switching,
          ["page-switch-reveal"]: reveal,
          ["pointer-events-none"]:
            weaveConnectionStatus !== WEAVE_STORE_CONNECTION_STATUS.CONNECTED ||
            !roomFullyLoaded ||
            status !== WEAVE_INSTANCE_STATUS.RUNNING,
          ["pointer-events-auto"]: roomFullyLoaded,
          ["invisible"]:
            status !== WEAVE_INSTANCE_STATUS.RUNNING || !afterLoadFit,
          ["visible"]: status === WEAVE_INSTANCE_STATUS.RUNNING && afterLoadFit,
        })}
      ></div>
      <div className="absolute top-0 left-0 right-0 bottom-0 shadow-[inset_0_2px_6px_rgba(0,0,0,0.10)] pointer-events-none"></div>
      {switching && (
        // nothing can be touched while the page changes, but nothing is covered either
        <div className="absolute top-0 left-0 right-0 bottom-0 z-[11] pointer-events-auto" />
      )}
      {showIndicator && (
        <>
          <div
            aria-hidden="true"
            className="page-switch-ants absolute top-0 left-0 right-0 h-[2px] z-[12] pointer-events-none"
          />
          <div
            role="status"
            className="absolute top-3 left-1/2 z-[12] -translate-x-1/2 pointer-events-none bg-[#1a1a1a] px-3.5 py-1.5 font-inter text-xs text-white whitespace-nowrap max-w-[70%] truncate animate-[pageChipIn_200ms_cubic-bezier(0.23,1,0.32,1)_both] motion-reduce:animate-none"
          >
            <span className="text-white/60">
              {isRoomSwitching && "Changing page"}
              {!isRoomSwitching && showFitOverlay && "Initializing"}
              {!isRoomSwitching && roomPageFetching && "Fetching page data"}
              {!isRoomSwitching && roomPageAdding && "Creating page"}
              {!isRoomSwitching && roomPageRemoving && "Archiving page"}
            </span>
            <span className="px-2 text-white/30">·</span>
            {actualPageElement?.name ?? ""}
          </div>
        </>
      )}
      {showOverlay && (
        <div className="absolute top-0 left-0 right-0 bottom-0 pointer-events-none">
          <div className="w-full h-full bg-black/50 flex justify-center items-center" />
        </div>
      )}
      {roomFullyLoaded && (
        <>
          <ConnectionTestsOverlay />
          {isBrushLabEnabled() && (
            <>
              <BrushLabBoot />
              <BrushLabOverlay />
            </>
          )}
          <div
            id="minimap"
            className={cn(
              "absolute bottom-[16px] right-[16px] border border-[#c9c9c9] w-[460px] w-auto bg-white z-[11]",
              {
                ["visible"]: showMinimap,
                ["invisible"]: !showMinimap,
              },
            )}
          ></div>
        </>
      )}
    </section>
  );
});

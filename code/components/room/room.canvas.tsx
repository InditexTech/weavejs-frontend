// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { useQuery } from "@tanstack/react-query";
import { getAllPages } from "@/api/pages/get-all-pages";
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

/** The old page slides out this long; the same as `.page-slide-out` in globals.css. */
const PAGE_OUT_MS = 140;
/** The new page slides in this long; the same as `.page-slide-in` in globals.css. */
const PAGE_IN_MS = 280;

/** The steps of a change of page, in the order that they happen. */
const PAGE_STEPS = [
  "Leaving the page",
  "Downloading the page",
  "Connecting",
  "Syncing",
] as const;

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

  // the page changes: the one that is left slides out, the one that comes slides in
  const switching = isRoomSwitching || showFitOverlay;
  const blocking =
    switching || roomPageFetching || roomPageAdding || roomPageRemoving;

  const storedPage = useCollaborationRoom((state) => state.pages.actualPage);
  const actualPageId = useCollaborationRoom(
    (state) => state.pages.actualPageId,
  );
  // some places that open a page do not tell its number: then it is a number only if it is one
  const hasStoredPage = Number.isInteger(storedPage) && storedPage >= 1;
  const dataStatus = useCollaborationRoom((state) => state.dataStatus);
  const roomId = actualPageElement?.roomId;

  // which way: later pages come from the right, earlier ones from the left
  const previousPage = React.useRef(hasStoredPage ? storedPage : 0);
  const [direction, setDirection] = React.useState<1 | -1>(1);
  React.useEffect(() => {
    if (!hasStoredPage) {
      return;
    }

    if (storedPage !== previousPage.current) {
      setDirection(storedPage > previousPage.current ? 1 : -1);
      previousPage.current = storedPage;
    }
  }, [storedPage, hasStoredPage]);

  const [phase, setPhase] = React.useState<"idle" | "out" | "wait" | "in">(
    "idle",
  );
  const [cardShown, setCardShown] = React.useState(false);
  React.useEffect(() => {
    if (switching) {
      setPhase("out");
      // a page that comes at once never shows the card
      const timeout = window.setTimeout(() => {
        setPhase((current) => (current === "out" ? "wait" : current));
        setCardShown(true);
      }, PAGE_OUT_MS);
      return () => window.clearTimeout(timeout);
    }

    setPhase((current) => (current === "idle" ? current : "in"));
  }, [switching]);
  React.useEffect(() => {
    if (phase !== "in") {
      return;
    }

    const timeout = window.setTimeout(() => {
      setPhase("idle");
      setCardShown(false);
    }, PAGE_IN_MS);
    return () => window.clearTimeout(timeout);
  }, [phase]);

  // while the page changes the center keeps the background of the page that was left
  // and it is never transparent: the frames between the change and the slide are not white
  const covered = status !== WEAVE_INSTANCE_STATUS.RUNNING || !afterLoadFit;
  const settledBackground = React.useRef(backgroundColor);
  if (phase === "idle" && !switching && !covered) {
    settledBackground.current = backgroundColor;
  }

  const { data: pagesData } = useQuery({
    queryKey: ["getAllPages", roomId ?? ""],
    queryFn: () => getAllPages(roomId ?? "", "active"),
    enabled: !!roomId,
  });
  const pageItems = React.useMemo(() => {
    const items = Array.isArray(pagesData) ? pagesData : pagesData?.items;
    return Array.isArray(items) ? items : [];
  }, [pagesData]);
  const totalPages = pageItems.length;
  // the name of the page that comes, by its number: the element of the page is updated after the switch starts
  const actualPage = React.useMemo(() => {
    if (hasStoredPage) {
      return storedPage;
    }

    // without its number, by its place in the list of pages
    const id = actualPageId ?? actualPageElement?.pageId;
    const place = pageItems.findIndex((item) => item?.pageId === id);
    return place >= 0 ? place + 1 : null;
  }, [hasStoredPage, storedPage, actualPageId, actualPageElement, pageItems]);
  const pageTitle = React.useMemo(() => {
    const name = actualPage ? pageItems[actualPage - 1]?.name : "";
    return typeof name === "string" ? name.trim() : "";
  }, [pageItems, actualPage]);

  // the step it is on, from what the room reports; it only moves forward during one change
  const reached = React.useRef(0);
  if (phase === "idle" || phase === "out") {
    reached.current = 0;
  }
  let step = 0;
  if (dataStatus === "pending") {
    step = 1;
  }
  if (
    status === WEAVE_INSTANCE_STATUS.LOADING_FONTS ||
    status === WEAVE_INSTANCE_STATUS.CONNECTING_TO_ROOM ||
    weaveConnectionStatus === WEAVE_STORE_CONNECTION_STATUS.CONNECTING ||
    weaveConnectionStatus === WEAVE_STORE_CONNECTION_STATUS.SWITCHING_ROOM
  ) {
    step = 2;
  }
  if (status === WEAVE_INSTANCE_STATUS.LOADING_ROOM || showFitOverlay) {
    step = 3;
  }
  reached.current = Math.max(reached.current, step);
  const currentStep = reached.current;

  const leaving = useCollaborationRoom((state) => state.leavingRoom);

  const showOverlay = React.useMemo(() => {
    if (leaving) {
      return false;
    }

    return (
      weaveConnectionStatus === WEAVE_STORE_CONNECTION_STATUS.ERROR ||
      weaveConnectionStatus === WEAVE_STORE_CONNECTION_STATUS.CONNECTING ||
      weaveConnectionStatus === WEAVE_STORE_CONNECTION_STATUS.DISCONNECTED ||
      (isRoomSwitching &&
        weaveConnectionStatus === WEAVE_STORE_CONNECTION_STATUS.DISCONNECTED)
    );
  }, [weaveConnectionStatus, isRoomSwitching, leaving]);

  return (
    <section
      style={{
        background: settledBackground.current,
      }}
      className={cn(
        "absolute top-0 bottom-0 left-[var(--room-left-w)] right-[var(--room-right-w)] flex z-0 overflow-hidden",
        leaving && "pointer-events-none",
      )}
    >
      <div
        id="weave"
        tabIndex={0}
        style={
          {
            background: backgroundColor,
            "--page-dir": direction,
          } as React.CSSProperties
        }
        className={cn("w-full h-full relative overflow-hidden", {
          ["page-slide-out"]: phase === "out",
          ["page-hold"]: phase === "wait",
          ["page-slide-in"]: phase === "in",
          ["pointer-events-none"]:
            weaveConnectionStatus !== WEAVE_STORE_CONNECTION_STATUS.CONNECTED ||
            !roomFullyLoaded ||
            status !== WEAVE_INSTANCE_STATUS.RUNNING,
          ["pointer-events-auto"]: roomFullyLoaded,
          ["invisible"]: covered,
          ["visible"]: !covered,
        })}
      ></div>
      <div className="absolute top-0 left-0 right-0 bottom-0 shadow-[inset_0_2px_6px_rgba(0,0,0,0.10)] pointer-events-none"></div>
      {blocking && (
        // nothing can be touched while the page changes, but nothing is covered either
        <div className="absolute top-0 left-0 right-0 bottom-0 z-[11] pointer-events-auto" />
      )}
      {cardShown && (
        <div
          role="status"
          aria-live="polite"
          style={{ "--page-dir": direction } as React.CSSProperties}
          className={cn(
            "pointer-events-none absolute inset-0 z-[12] flex flex-col items-center justify-center px-8 text-center font-inter text-[#1a1a1a]",
            phase === "in" ? "page-card-out" : "page-card-in",
          )}
        >
          <p className="mb-2 text-sm font-medium text-[#4d4d4d]">
            {actualPage && totalPages > 0
              ? `Page ${actualPage} of ${totalPages}`
              : actualPage
                ? `Page ${actualPage}`
                : "Changing page"}
          </p>
          <h3
            title={pageTitle}
            className="line-clamp-2 max-w-[min(40rem,100%)] break-words text-[28px] font-normal leading-[1.15] tracking-[-0.01em] sm:text-[34px]"
          >
            {pageTitle}
          </h3>
          <p className="mt-4 flex items-center gap-2.5 text-sm text-[#404040]">
            <span aria-hidden="true" className="flex gap-1.5">
              {PAGE_STEPS.map((name, index) => (
                <span
                  key={name}
                  className={cn(
                    "block size-2 rounded-full border border-[#1a1a1a]",
                    index < currentStep && "bg-[#1a1a1a]",
                    index === currentStep &&
                      "page-step-dot border-[#b36f00] bg-[#b36f00]",
                  )}
                />
              ))}
            </span>
            {PAGE_STEPS[currentStep]}…
          </p>
        </div>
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

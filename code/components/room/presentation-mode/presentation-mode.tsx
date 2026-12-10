// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { Hotkey, hotkeyLabel } from "@/components/ui/hotkey";
import React from "react";
import { Image } from "@unpic/react";
import { useCollaborationRoom } from "@/store/store";
import { useQuery } from "@tanstack/react-query";
import {
  ChevronLeft,
  ChevronRight,
  GalleryHorizontalEnd,
  Maximize,
  RefreshCw,
  XIcon,
} from "lucide-react";
import { getAllPages } from "@/api/pages/get-all-pages";
import { useBuildPresentation } from "@/components/room-components/hooks/use-build-presentation";
import { Progress } from "@/components/ui/progress";
import { Logo } from "@/components/utils/logo";
import { cn } from "@/lib/utils";

/** How many pages the build screen shows on each side of the one that is rendering. */
const BUILD_REACH = 4;
/** Of those, this many each side are sharp; the rest are two faded ones at each edge. */
const BUILD_SHARP = 2;
/** The pointer hides, in the clean view, after this long without moving. */
const POINTER_IDLE_MS = 2000;
const SWIPE_PX = 50;
/** How long the overlay takes to fade out; the same as `.pres-exit` in globals.css. */
const EXIT_MS = 160;
/** How long the grid of slides takes to fade out; the same as `.pres-fade-out` in globals.css. */
const GRID_EXIT_MS = 150;
/** The keys of the help text, on the dark bars. */

const isTyping = (target: EventTarget | null) =>
  target instanceof HTMLElement &&
  (target.isContentEditable ||
    ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName));

/**
 * The slides of the room. It opens clean, the slide alone and nothing else, for
 * a real presentation; the filmstrip with every slide is the browse view, one key away.
 */
export const PresentationMode = () => {
  const [actualRoomId, setActualRoomId] = React.useState<string | undefined>(
    undefined,
  );
  const [loadPages, setLoadPages] = React.useState(false);
  const [actualPage, setActualPage] = React.useState<number>(0);
  const [browse, setBrowse] = React.useState(false);
  const [pointerIdle, setPointerIdle] = React.useState(false);
  const [rendered, setRendered] = React.useState(false);
  const [gridShown, setGridShown] = React.useState(false);
  const touchStartX = React.useRef<number | null>(null);
  const activeThumb = React.useRef<HTMLButtonElement | null>(null);

  const { triggerPresentationBuild } = useBuildPresentation();
  // slides that were built once and are gone from the server are built again, once per opening
  const rebuiltStale = React.useRef(false);

  const roomInfo = useCollaborationRoom((state) => state.roomInfo.data);
  const pageInfo = useCollaborationRoom(
    (state) => state.pages.actualPageElement,
  );
  const presentationInstanceId = useCollaborationRoom(
    (state) => state.presentation.instanceId,
  );
  const presentationModeVisible = useCollaborationRoom(
    (state) => state.presentation.visible,
  );
  const presentationModeStatus = useCollaborationRoom(
    (state) => state.presentation.status,
  );
  const loadedPages = useCollaborationRoom(
    (state) => state.presentation.loadedPages,
  );
  const setPresentationPagesStatus = useCollaborationRoom(
    (state) => state.setPresentationPagesStatus,
  );
  const setPresentationStatus = useCollaborationRoom(
    (state) => state.setPresentationStatus,
  );
  const setPresentationMode = useCollaborationRoom(
    (state) => state.setPresentationVisible,
  );

  const { data } = useQuery({
    queryKey: ["getAllPages", pageInfo?.roomId ?? ""],
    queryFn: () => {
      return getAllPages(pageInfo?.roomId ?? "", "active");
    },
    enabled: !!pageInfo?.roomId && loadPages,
  });

  const pages = React.useMemo(() => {
    // the list of pages comes as `{ items }`, or as the array itself
    const items = Array.isArray(data) ? data : data?.items;
    return Array.isArray(items) ? items : [];
  }, [data]);

  const totalPages = pages.length;
  const loaded = presentationModeStatus === "loaded";
  const [settled, setSettled] = React.useState(loaded);
  React.useEffect(() => {
    if (!loaded) {
      setSettled(false);
      return;
    }
    const timeout = window.setTimeout(() => setSettled(true), 400);
    return () => window.clearTimeout(timeout);
  }, [loaded]);
  const pageURL = React.useCallback(
    (index: number) => {
      if (!presentationInstanceId) {
        return null;
      }

      const page = pages[index];
      if (!page) {
        return null;
      }

      const apiEndpoint = import.meta.env.VITE_API_ENDPOINT;
      const hubName = import.meta.env.VITE_API_ENDPOINT_HUB_NAME;

      return `${apiEndpoint}/${hubName}/rooms/${page.roomId}/presentation-mode/${presentationInstanceId}/pages/${page.pageId}/image`;
    },
    [presentationInstanceId, pages],
  );

  const goTo = React.useCallback(
    (index: number) => {
      setActualPage(Math.min(Math.max(index, 0), Math.max(totalPages - 1, 0)));
    },
    [totalPages],
  );

  const toggleFullscreen = React.useCallback(() => {
    if (document.fullscreenElement) {
      document.exitFullscreen?.().catch(() => undefined);
    } else {
      document.documentElement.requestFullscreen?.().catch(() => undefined);
    }
  }, []);

  // the overlay stays mounted while it fades out
  React.useEffect(() => {
    if (presentationModeVisible) {
      setRendered(true);
      return;
    }

    const timeout = window.setTimeout(() => setRendered(false), EXIT_MS);
    return () => window.clearTimeout(timeout);
  }, [presentationModeVisible]);

  React.useEffect(() => {
    if (!presentationModeVisible && !rendered) {
      rebuiltStale.current = false;
      setActualPage(0);
      setPresentationPagesStatus(0);
      setLoadPages(false);
      setBrowse(false);
    }

    if (presentationModeVisible) {
      setLoadPages(true);
    }

    if (actualRoomId !== pageInfo?.roomId && !presentationInstanceId) {
      setActualPage(0);
      setPresentationStatus("idle");
      setPresentationPagesStatus(0);
      setLoadPages(false);
      setActualRoomId(pageInfo.roomId);
    }
  }, [
    presentationInstanceId,
    presentationModeVisible,
    setPresentationPagesStatus,
    setPresentationStatus,
    pageInfo,
    actualRoomId,
    rendered,
  ]);

  // fullscreen is a choice (F or the button), but it is given back when the slides close
  React.useEffect(() => {
    if (presentationModeVisible) {
      return;
    }

    if (document.fullscreenElement) {
      document.exitFullscreen?.().catch(() => undefined);
    }
  }, [presentationModeVisible]);

  // the pointer goes away while it rests, so that nothing is left on the slide
  React.useEffect(() => {
    if (!presentationModeVisible || !loaded || browse) {
      setPointerIdle(false);
      return;
    }

    let timeout = window.setTimeout(
      () => setPointerIdle(true),
      POINTER_IDLE_MS,
    );
    const onMove = () => {
      setPointerIdle(false);
      window.clearTimeout(timeout);
      timeout = window.setTimeout(() => setPointerIdle(true), POINTER_IDLE_MS);
    };

    window.addEventListener("mousemove", onMove);
    return () => {
      window.clearTimeout(timeout);
      window.removeEventListener("mousemove", onMove);
    };
  }, [presentationModeVisible, loaded, browse]);

  React.useEffect(() => {
    if (!presentationModeVisible) {
      return;
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (isTyping(event.target) || event.metaKey || event.ctrlKey) {
        return;
      }

      const key = event.key;
      const handled = [
        "Escape",
        "ArrowRight",
        "ArrowLeft",
        "PageDown",
        "PageUp",
        " ",
        "Home",
        "End",
        "g",
        "G",
        "h",
        "H",
        "f",
        "F",
      ].includes(key);
      if (handled) {
        event.stopImmediatePropagation();
      }

      if (key === "Escape") {
        if (browse) {
          setBrowse(false);
        } else {
          setPresentationMode(false);
        }
        return;
      }

      if (!loaded) {
        return;
      }

      if (key === "ArrowRight" || key === "PageDown" || key === " ") {
        event.preventDefault();
        if (event.shiftKey && key === "ArrowRight") {
          goTo(totalPages - 1);
        } else {
          setActualPage((prev) => Math.min(prev + 1, totalPages - 1));
        }
      } else if (key === "ArrowLeft" || key === "PageUp") {
        event.preventDefault();
        if (event.shiftKey && key === "ArrowLeft") {
          goTo(0);
        } else {
          setActualPage((prev) => Math.max(prev - 1, 0));
        }
      } else if (key === "Home") {
        goTo(0);
      } else if (key === "End") {
        goTo(totalPages - 1);
      } else if (key === "g" || key === "G" || key === "h" || key === "H") {
        setBrowse((prev) => !prev);
      } else if (key === "f" || key === "F") {
        toggleFullscreen();
      }
    };

    // in the capture phase, so that the shortcuts of the room do not take these keys
    window.addEventListener("keydown", onKeyDown, true);
    return () => window.removeEventListener("keydown", onKeyDown, true);
  }, [
    presentationModeVisible,
    loaded,
    browse,
    totalPages,
    goTo,
    setPresentationMode,
    toggleFullscreen,
  ]);

  // the next and the last slide are ready before they are asked for
  React.useEffect(() => {
    if (!presentationModeVisible || !loaded) {
      return;
    }

    for (const index of [actualPage + 1, actualPage - 1]) {
      const url = pageURL(index);
      if (url) {
        const preload = new window.Image();
        preload.src = url;
      }
    }
  }, [presentationModeVisible, loaded, actualPage, pageURL]);

  // the grid stays mounted while it fades out
  React.useEffect(() => {
    if (browse) {
      setGridShown(true);
      return;
    }

    const timeout = window.setTimeout(() => setGridShown(false), GRID_EXIT_MS);
    return () => window.clearTimeout(timeout);
  }, [browse]);

  React.useEffect(() => {
    if (browse) {
      activeThumb.current?.scrollIntoView({ block: "center" });
    }
  }, [browse, actualPage]);

  if (!presentationModeVisible && !rendered) {
    return null;
  }

  const closing = !presentationModeVisible;
  const ROOT = closing ? "pres-exit" : "pres-enter";

  if (!settled) {
    const failed = presentationModeStatus === "error";
    const percent =
      totalPages === 0
        ? 0
        : Math.min(100, Math.round((loadedPages / totalPages) * 100));
    const finished = Math.min(loadedPages, totalPages);
    // the page that is rendering is always at the centre, and the track moves as pages finish
    const current = Math.min(finished, Math.max(totalPages - 1, 0));
    const visibleIndexes = Array.from(
      { length: BUILD_REACH * 2 + 1 },
      (_, slot) => current - BUILD_REACH + slot,
    ).filter((index) => index >= 0 && index < totalPages);

    return (
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Presentation"
        className={`fixed z-[100] top-0 left-0 right-0 bottom-0 bg-black font-inter text-white flex flex-col ${ROOT}`}
      >
        <div
          key="building"
          className="flex flex-1 min-h-0 flex-col gap-6 justify-center items-center pres-fade [--pres-ms:200ms]"
        >
          <button
            aria-label="Close the presentation"
            className="absolute top-[16px] right-[16px] cursor-pointer bg-transparent text-white/80 hover:bg-white/15 hover:text-white p-2"
            onClick={() => setPresentationMode(false)}
          >
            <XIcon size={24} strokeWidth={1} />
          </button>
          <div aria-hidden="true" className="mb-2 [&_img]:rounded-[10px]">
            <Logo kind="large" variant="no-text" />
          </div>
          {failed ? (
            <>
              <p className="text-white">The slides could not be prepared.</p>
              <button
                className="cursor-pointer border border-white/60 px-4 py-2 font-inter text-xs text-white hover:bg-white/15"
                onClick={() => triggerPresentationBuild()}
              >
                Try again
              </button>
            </>
          ) : (
            <>
              <p className="-mb-4 font-inter text-xl font-light tracking-tight text-white">
                Preparing your slides
              </p>
              <div
                aria-hidden="true"
                className="relative h-[152px] w-full pres-fade [--pres-ms:300ms] max-w-[1420px] overflow-hidden"
              >
                {visibleIndexes.map((index) => {
                  const offset = index - current;
                  const done = index < finished;
                  const isCurrent = index === current && !done;
                  return (
                    <div
                      key={index}
                      className={cn(
                        "absolute top-[28px] flex h-[88px] w-[140px] items-center justify-center border font-inter transition-[transform,opacity,filter] duration-300 ease-out motion-reduce:transition-none",
                        done && "border-white/50 bg-white/10",
                        isCurrent &&
                          "border-white bg-white/15 shadow-[0_0_28px_rgba(255,255,255,0.18)]",
                        !done && !isCurrent && "border-dashed border-white/25",
                      )}
                      style={{
                        left: "50%",
                        transform: `translateX(calc(-50% + ${offset * 156}px)) scale(${isCurrent ? 1.08 : 1})`,
                        opacity:
                          Math.abs(offset) > BUILD_SHARP
                            ? 0.4 - (Math.abs(offset) - BUILD_SHARP - 1) * 0.2
                            : 1 - Math.abs(offset) * 0.08,
                        filter:
                          Math.abs(offset) > BUILD_SHARP
                            ? `blur(${(Math.abs(offset) - BUILD_SHARP) * 1.5}px)`
                            : undefined,
                      }}
                    >
                      <span className="font-mono text-2xl tabular-nums text-white">
                        {index + 1}
                      </span>
                    </div>
                  );
                })}
              </div>
              <p
                key={current}
                title={pages[current]?.name ?? ""}
                className="-mt-7 line-clamp-2 min-h-[2.5rem] w-full max-w-[560px] break-words px-6 text-center text-sm leading-5 text-white pres-fade [--pres-ms:200ms]"
              >
                {pages[current]?.name ?? ""}
              </p>
              <div className="flex flex-col items-center gap-2">
                <Progress
                  className="w-[360px] bg-white/15 [&>div]:bg-white"
                  value={percent}
                />
                <p role="status" className="font-mono text-xs text-white/60">
                  {totalPages > 0
                    ? `${finished} of ${totalPages} slides`
                    : "Starting"}
                </p>
              </div>
            </>
          )}
        </div>
      </div>
    );
  }

  const url = pageURL(actualPage);
  const chromeVisible = !pointerIdle || browse;
  const progress = totalPages > 1 ? (actualPage / (totalPages - 1)) * 100 : 100;
  const pageName = pages[actualPage]?.name ?? "";

  const BAR =
    "bg-black/75 text-white backdrop-blur-md border border-white/10 shadow-[0_8px_30px_rgba(0,0,0,0.45)]";
  const ICON =
    "flex h-full w-10 cursor-pointer items-center justify-center text-white/80 transition-colors hover:bg-white/15 hover:text-white disabled:cursor-default disabled:opacity-30 disabled:hover:bg-transparent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0d99ff]";
  const FADE = cn(
    "transition-opacity duration-200 motion-reduce:transition-none",
    chromeVisible ? "opacity-100" : "pointer-events-none opacity-0",
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Presentation"
      className={cn(
        "fixed z-[100] top-0 left-0 right-0 bottom-0 bg-black flex flex-col font-inter",
        ROOT,
        { ["cursor-none"]: pointerIdle && !browse },
      )}
    >
      <div
        key="slides"
        role="presentation"
        className="relative flex-1 min-h-0 flex justify-center items-center select-none pres-fade [--pres-ms:300ms]"
        onClick={(event) => {
          const rect = event.currentTarget.getBoundingClientRect();
          if (event.clientX - rect.left < rect.width / 3) {
            setActualPage((prev) => Math.max(prev - 1, 0));
          } else {
            setActualPage((prev) => Math.min(prev + 1, totalPages - 1));
          }
        }}
        onTouchStart={(event) => {
          touchStartX.current = event.touches[0]?.clientX ?? null;
          setPointerIdle(false);
        }}
        onTouchEnd={(event) => {
          const start = touchStartX.current;
          const end = event.changedTouches[0]?.clientX;
          touchStartX.current = null;
          if (start === null || typeof end === "undefined") {
            return;
          }
          if (end - start > SWIPE_PX) {
            setActualPage((prev) => Math.max(prev - 1, 0));
          } else if (start - end > SWIPE_PX) {
            setActualPage((prev) => Math.min(prev + 1, totalPages - 1));
          }
        }}
      >
        {url && (
          <Image
            key={pages[actualPage]?.pageId}
            src={url}
            alt={pageName || "A slide"}
            className="object-contain w-auto h-full pres-fade [--pres-ms:300ms]"
            layout="fullWidth"
            onError={() => {
              if (rebuiltStale.current) {
                return;
              }

              rebuiltStale.current = true;
              triggerPresentationBuild();
            }}
          />
        )}
      </div>

      {(browse || gridShown) && (
        <div
          role="listbox"
          aria-label="Slides"
          className={cn(
            "absolute inset-0 z-[1] overflow-y-auto bg-black/90 text-white px-6 pb-28 pt-24 backdrop-blur-md",
            browse ? "pres-fade [--pres-ms:180ms]" : "pres-fade-out",
          )}
        >
          <div
            className={cn(
              "mx-auto grid max-w-[1800px] grid-cols-[repeat(auto-fill,minmax(280px,1fr))] gap-5",
              browse && "pres-rise",
            )}
          >
            {pages.map(
              (page: { pageId: string; name: string }, index: number) => {
                const thumb = pageURL(index);
                const active = index === actualPage;
                return (
                  <button
                    key={page.pageId}
                    ref={active ? activeThumb : undefined}
                    role="option"
                    aria-selected={active}
                    aria-label={`${index + 1}, ${page.name}`}
                    className="group flex cursor-pointer flex-col gap-2 text-left outline-none"
                    onClick={() => {
                      setActualPage(index);
                      setBrowse(false);
                    }}
                  >
                    <span
                      className={cn(
                        "relative block aspect-video w-full overflow-hidden bg-[#1e1e1e] transition-[box-shadow,opacity] group-focus-visible:ring-2 group-focus-visible:ring-[#0d99ff]",
                        active
                          ? "ring-2 ring-white"
                          : "opacity-70 group-hover:opacity-100",
                      )}
                    >
                      {thumb && (
                        <img
                          src={thumb}
                          alt=""
                          loading="lazy"
                          className="h-full w-full object-cover"
                        />
                      )}
                    </span>
                    <span className="flex items-baseline gap-2 text-sm text-white/80">
                      <span className="font-mono text-xs text-white/50">
                        {index + 1}
                      </span>
                      <span className="truncate">{page.name}</span>
                    </span>
                  </button>
                );
              },
            )}
          </div>
        </div>
      )}

      <div
        role="note"
        className={cn(
          "pointer-events-none absolute z-[2] top-4 left-1/2 hidden h-10 -translate-x-1/2 items-center gap-4 whitespace-nowrap font-inter text-xs text-white/70 xl:flex",
          FADE,
        )}
      >
        <span className="flex items-center gap-1.5">
          <Hotkey
            keys={["ArrowLeft", "ArrowRight"]}
            className="text-xs opacity-100"
          />
          to move
        </span>
        <span className="flex items-center gap-1.5">
          <Hotkey keys="G" className="text-xs opacity-100" />
          all the slides
        </span>
        <span className="flex items-center gap-1.5">
          <Hotkey keys="F" className="text-xs opacity-100" />
          fullscreen
        </span>
        <span className="flex items-center gap-1.5">
          <Hotkey keys="Escape" className="text-xs opacity-100" />
          to leave
        </span>
      </div>
      <div
        className={cn(
          "absolute z-[2] top-4 left-4 right-4 flex items-start justify-between gap-3",
          FADE,
        )}
      >
        <p
          className={cn(
            BAR,
            "flex h-10 min-w-0 max-w-[60%] items-center gap-2 px-4 text-sm",
          )}
        >
          <span className="truncate text-white/60">
            {roomInfo?.room.name ?? ""}
          </span>
          <span className="text-white/30">/</span>
          <span className="truncate">{pageName}</span>
        </p>
        <div className={cn(BAR, "flex h-10 items-center")}>
          <button
            aria-label="Build the slides again"
            title="Build the slides again"
            className={ICON}
            onClick={() => triggerPresentationBuild()}
          >
            <RefreshCw size={18} strokeWidth={1.5} />
          </button>
          <button
            aria-label="Fullscreen"
            title={`Fullscreen (${hotkeyLabel("F")})`}
            className={ICON}
            onClick={toggleFullscreen}
          >
            <Maximize size={18} strokeWidth={1.5} />
          </button>
          <button
            aria-label="Close the presentation"
            title={`Close (${hotkeyLabel("Escape")})`}
            className={ICON}
            onClick={() => setPresentationMode(false)}
          >
            <XIcon size={18} strokeWidth={1.5} />
          </button>
        </div>
      </div>

      <div
        className={cn(
          "absolute z-[2] bottom-4 left-4 right-4 flex flex-col items-center gap-3",
          FADE,
        )}
      >
        <div className={cn(BAR, "flex h-10 items-center")}>
          <button
            aria-label="Previous slide"
            title="Previous (←)"
            className={ICON}
            disabled={actualPage === 0}
            onClick={() => setActualPage((prev) => Math.max(prev - 1, 0))}
          >
            <ChevronLeft size={18} strokeWidth={1.5} />
          </button>
          <p className="min-w-[80px] px-2 text-center font-mono text-xs tabular-nums">
            {actualPage + 1} / {totalPages}
          </p>
          <button
            aria-label="Next slide"
            title="Next (→)"
            className={ICON}
            disabled={actualPage >= totalPages - 1}
            onClick={() =>
              setActualPage((prev) => Math.min(prev + 1, totalPages - 1))
            }
          >
            <ChevronRight size={18} strokeWidth={1.5} />
          </button>
          <div className="mx-1 h-5 w-px bg-white/15" />
          <button
            aria-label="All the slides"
            aria-pressed={browse}
            title={`All the slides (${hotkeyLabel("G")})`}
            className={cn(ICON, browse && "bg-white/15 text-white")}
            onClick={() => setBrowse((prev) => !prev)}
          >
            <GalleryHorizontalEnd size={18} strokeWidth={1.5} />
          </button>
        </div>
      </div>

      <div
        aria-hidden="true"
        className="absolute bottom-0 left-0 right-0 h-[3px] bg-white/10"
      >
        <div
          className="h-full bg-white/70 transition-[width] duration-200 motion-reduce:transition-none"
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
};

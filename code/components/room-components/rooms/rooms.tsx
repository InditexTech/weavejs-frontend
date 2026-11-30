// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { useOnInView } from "react-intersection-observer";
import {
  keepPreviousData,
  useInfiniteQuery,
  useQuery,
} from "@tanstack/react-query";
import { useCollaborationRoom } from "@/store/store";
import * as ScrollArea from "@radix-ui/react-scroll-area";
import { getRooms } from "@/api/rooms/get-rooms";
import { Button } from "@/components/ui/button";
import { LayoutGrid, List, Search, X } from "lucide-react";
import { useGetSession } from "../hooks/use-get-session";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import { RoomPage } from "./room.page";
import { RoomCaptionCard, RoomRow } from "./room.variants";
import { useRoomsView, type RoomsView } from "./use-rooms-view";
import { RoomsListSkeleton } from "./rooms.skeleton";
import { PAGE_TITLE, PAGE_TITLE_TOP } from "@/lib/page-title";
import { useDebounce } from "../hooks/use-debounce";
import { RoomKind } from "../overlay/create-room";
import { cn } from "@/lib/utils";
import { Link } from "@tanstack/react-router";
import { EmptyCanvas } from "./rooms.empty";
import { pluralize, timeAgo } from "@/lib/room-format";

const STATUS_TABS = [
  ["all", "All"],
  ["active", "Active"],
  ["archived", "Archived"],
] as const;

const VIEW_OPTIONS = [
  ["captions", "Grid", LayoutGrid],
  ["list", "List", List],
] as const;

const ROOMS_LIMIT = 20;

type RoomsProps = {
  kind: RoomKind;
};

const DESCRIPTIONS: Record<RoomKind, string> = {
  showcase:
    "Rooms where you and others draw, design and build on the same canvas, in real time.",
  standalone:
    "Image-focused rooms that run on their own, with no collaboration server. Your work stays in this browser.",
  templates: "Rooms to start from a template.",
};

/** The name of the page; for the standalone ones it also leads back to the use cases. */
const PageHeading = ({
  kind,
  title,
  compact = false,
}: Readonly<{ kind: RoomKind; title: string; compact?: boolean }>) => {
  const text = compact
    ? "font-inter text-sm font-light leading-[20px] tracking-normal"
    : PAGE_TITLE;
  if (kind === "showcase") return <h1 className={text}>{title}</h1>;
  return (
    <nav aria-label="Breadcrumb" className="flex items-baseline gap-2">
      <Link
        to="/use-cases"
        className={cn(
          text,
          "text-[#757575] transition-colors duration-150 hover:text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-black",
        )}
      >
        Use cases
      </Link>
      <span aria-hidden="true" className={cn(text, "text-[#c9c9c9]")}>
        /
      </span>
      <h1 className={text}>{title}</h1>
    </nav>
  );
};

export const Rooms = ({ kind }: Readonly<RoomsProps>) => {
  const searchInputRef = React.useRef<HTMLInputElement>(null);
  const viewportRef = React.useRef<HTMLDivElement>(null);

  const [root, setRoot] = React.useState<Element | null>(null);

  const searchText = useCollaborationRoom(
    (state) => state.rooms.filters.searchText,
  );
  const statusFilter = useCollaborationRoom(
    (state) => state.rooms.filters.status,
  );
  const setSearchText = useCollaborationRoom(
    (state) => state.setRoomsSearchTextFilter,
  );
  const setStatusFilter = useCollaborationRoom(
    (state) => state.setRoomsStatusFilter,
  );
  const setRoomsCreateVisible = useCollaborationRoom(
    (state) => state.setRoomsCreateVisible,
  );
  const setRoomsJoinVisible = useCollaborationRoom(
    (state) => state.setRoomsJoinVisible,
  );

  const [view, setView] = useRoomsView();
  const [scrolled, setScrolled] = React.useState(false);
  // Cards settle in once, when the list first shows; later swaps (tabs,
  // search) change in place so they do not flash.
  const [entered, setEntered] = React.useState(false);
  const listView = kind === "showcase" && view === "list";

  const { session, isPending } = useGetSession();

  const {
    data: availableRooms,
    isFetching: availableRoomsFetching,
    isError: availableRoomsError,
  } = useQuery({
    queryKey: ["availableRooms", kind],
    queryFn: async () => {
      return await getRooms(0, ROOMS_LIMIT, { kind });
    },
    initialData: undefined,
    staleTime: 0,
    gcTime: 0,
    retry: false,
    refetchOnMount: false,
    refetchOnWindowFocus: false,
    enabled: !isPending && !!session?.user,
  });

  const amountOfRooms = React.useMemo(() => {
    return availableRooms?.total ?? 0;
  }, [availableRooms]);

  const debouncedQuery = useDebounce(searchText, 500);

  const query = useInfiniteQuery({
    queryKey: ["getRooms", kind, debouncedQuery, statusFilter],
    queryFn: async ({ pageParam }) => {
      return await getRooms(pageParam, ROOMS_LIMIT, {
        name: searchText,
        status: statusFilter === "all" ? undefined : statusFilter,
        kind,
      });
    },
    initialPageParam: 0,
    getNextPageParam: (lastPage, allPages) => {
      const loadedSoFar = allPages.reduce(
        (sum, page) => sum + page?.items?.length,
        0,
      );
      if (loadedSoFar < lastPage.total) {
        return loadedSoFar; // next offset
      }
      return undefined; // no more pages
    },
    // Changing the tab or the search keeps the rooms on screen until the new
    // ones arrive, instead of blanking the list.
    placeholderData: keepPreviousData,
    refetchOnWindowFocus: false,
    enabled: !isPending && !!session?.user,
  });

  // Straight from the query, so a new result replaces the old one in a single
  // render: no frame where the list shows something in between.
  const roomsToRender = React.useMemo(() => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const byId = new Map<string, any>();
    for (const page of query.data?.pages ?? []) {
      for (const room of page?.items ?? []) {
        byId.set(room.roomId, room);
      }
    }
    return [...byId.values()].toSorted(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    );
  }, [query.data]);

  React.useEffect(() => {
    if (viewportRef.current && !query.isFetching) {
      setRoot(viewportRef.current);
    }
  }, [roomsToRender, query.isFetching]);

  const ref = useOnInView(
    (inView) => {
      if (inView) {
        query.fetchNextPage();
      }
    },
    {
      threshold: 0.1,
      rootMargin: "0px",
      root,
      skip: !root,
      trackVisibility: true,
      delay: 500,
    },
  );

  const total = query.data?.pages?.[0]?.total ?? 0;
  // The count describes the rooms on screen, so it keeps the wording of the
  // tab they came from until the new ones arrive, and then changes once.
  const [shownStatus, setShownStatus] = React.useState(statusFilter);
  if (!query.isPlaceholderData && shownStatus !== statusFilter) {
    setShownStatus(statusFilter);
  }
  const statusNoun = shownStatus === "all" ? "" : `${shownStatus} `;
  const hasRooms = amountOfRooms > 0;
  // Until the count of rooms is known, or has failed, nothing is said about
  // there being none: no empty screen while the session or the count is on its way.
  const settled = availableRooms !== undefined || availableRoomsError;
  const loading = availableRoomsFetching || !settled;
  // The header keeps its controls, visible or not, so it never changes height.
  // Known only once the count of rooms is: nothing is promised before that.
  const showControls = hasRooms;
  const empty = !hasRooms && !loading && !availableRoomsFetching;
  const title = kind === "showcase" ? "Collaborate" : "Standalone (offline)";
  const lastCreated = roomsToRender[0]
    ? timeAgo(roomsToRender[0].createdAt)
    : "";

  React.useEffect(() => {
    if (entered || roomsToRender.length === 0) return;
    const timer = setTimeout(() => setEntered(true), 900);
    return () => clearTimeout(timer);
  }, [entered, roomsToRender.length]);

  // "/" jumps to the search, as in the tools people already use.
  React.useEffect(() => {
    if (!hasRooms) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "/" || e.metaKey || e.ctrlKey || e.altKey) return;
      const el = e.target as HTMLElement | null;
      if (el?.closest("input, textarea, select, [contenteditable='true']"))
        return;
      e.preventDefault();
      searchInputRef.current?.focus();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [hasRooms]);

  const createButton = (
    <Button
      className="cursor-pointer rounded-none font-inter text-sm font-light tracking-wide !h-[40px]"
      onClick={() => setRoomsCreateVisible(true)}
    >
      CREATE A ROOM
    </Button>
  );
  const joinButton = (
    <Button
      variant="outline"
      className="cursor-pointer rounded-none font-inter text-sm font-light tracking-wide !h-[40px]"
      onClick={() => setRoomsJoinVisible(true)}
    >
      JOIN A ROOM
    </Button>
  );

  return (
    <div className="relative w-full h-full flex flex-col pointer-events-auto">
      <header
        className={cn(
          "relative z-10 shrink-0 flex flex-col gap-4 px-8 pb-6 border-b-[0.5px] transition-colors duration-200",
          empty ? "bg-transparent" : "bg-white",
          PAGE_TITLE_TOP,
          scrolled ? "border-[#c9c9c9]" : "border-transparent",
        )}
      >
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center">
            <div className="flex flex-col gap-1">
              {/* The title says nothing until the count of rooms is known: with
                  none it moves into the empty screen, and showing it first
                  would make it jump. */}
              {hasRooms ? (
                <div className="room-fade-in">
                  <PageHeading kind={kind} title={title} />
                </div>
              ) : (
                <div aria-hidden="true" className="h-[32px]" />
              )}
              <p
                aria-live="polite"
                className="h-5 truncate font-inter text-sm font-light text-[#757575]"
              >
                {hasRooms && (
                  <span className="room-fade-in">{DESCRIPTIONS[kind]}</span>
                )}
                {hasRooms && !loading && (
                  <span className="text-[#a3a3a3]">
                    {" · "}
                    {pluralize(total, `${statusNoun}room`)}
                    {lastCreated && ` · last created ${lastCreated}`}
                  </span>
                )}
              </p>
            </div>
          </div>
          <div
            className={cn(
              "flex gap-2 transition-opacity duration-200",
              !showControls && "invisible opacity-0",
            )}
          >
            {joinButton}
            {createButton}
          </div>
        </div>
        <div
          className={cn(
            "flex items-center gap-2 transition-opacity duration-200",
            !showControls && "invisible opacity-0",
          )}
        >
          <fieldset
            aria-label="Room status"
            className="m-0 flex h-[40px] shrink-0 border border-input p-0"
          >
            {STATUS_TABS.map(([id, label]) => (
              <button
                key={id}
                type="button"
                aria-pressed={statusFilter === id}
                disabled={loading}
                onClick={() => setStatusFilter(id)}
                className={cn(
                  "cursor-pointer px-4 font-inter text-sm disabled:cursor-default disabled:opacity-50 transition-colors duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-black",
                  statusFilter === id
                    ? "bg-[#1a1a1a] text-white"
                    : "font-light text-[#757575] hover:bg-neutral-100 hover:text-black",
                )}
              >
                {label}
              </button>
            ))}
          </fieldset>
          <InputGroup className="w-full flex gap-0 rounded-none h-[40px] !shadow-none">
            <InputGroupAddon align="inline-start">
              <Search size={20} strokeWidth={1} />
            </InputGroupAddon>
            <InputGroupInput
              ref={searchInputRef}
              id="room-search"
              type="text"
              aria-label="Search rooms"
              disabled={loading}
              placeholder="Search rooms..."
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
            />
            {searchText === "" && (
              <InputGroupAddon align="inline-end">
                <kbd
                  aria-hidden="true"
                  title='Press "/" to search'
                  className="font-inter text-xs font-light text-[#757575] border-[0.5px] border-[#c9c9c9] px-1.5 py-0.5"
                >
                  /
                </kbd>
              </InputGroupAddon>
            )}
            {searchText !== "" && (
              <InputGroupAddon align="inline-end">
                <button
                  type="button"
                  aria-label="Clear search"
                  className="cursor-pointer"
                  onClick={() => {
                    setSearchText("");
                    searchInputRef.current?.focus();
                  }}
                >
                  <X size={20} strokeWidth={1} />
                </button>
              </InputGroupAddon>
            )}
          </InputGroup>
          {kind === "showcase" && (
            <fieldset
              aria-label="Rooms layout"
              className="m-0 flex h-[40px] shrink-0 border border-input p-0"
            >
              {VIEW_OPTIONS.map(([id, label, Icon]) => (
                <button
                  key={id}
                  type="button"
                  aria-label={`${label} view`}
                  title={`${label} view`}
                  aria-pressed={view === id}
                  disabled={loading}
                  onClick={() => setView(id as RoomsView)}
                  className={cn(
                    "flex w-[40px] cursor-pointer items-center justify-center disabled:cursor-default disabled:opacity-50 transition-colors duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-black",
                    view === id
                      ? "bg-[#1a1a1a] text-white"
                      : "text-[#757575] hover:bg-neutral-100 hover:text-black",
                  )}
                >
                  <Icon strokeWidth={1} size={20} />
                </button>
              ))}
            </fieldset>
          )}
        </div>
      </header>

      {settled && !availableRoomsFetching && !hasRooms && (
        <div className="room-fade-in absolute inset-0 z-0 overflow-y-auto">
          <EmptyCanvas
            heading={<PageHeading kind={kind} title={title} compact />}
            onCreate={() => setRoomsCreateVisible(true)}
            onJoin={() => setRoomsJoinVisible(true)}
          />
        </div>
      )}

      {/* Until the count of rooms is known there is nothing to draw: a grid of
          placeholders here would turn into the empty screen. */}
      {loading && !hasRooms && (
        <div
          role="status"
          aria-busy="true"
          aria-label="Loading rooms"
          className="flex-1 min-h-0"
        />
      )}

      {hasRooms && query.isFetching && roomsToRender.length === 0 && (
        <div
          role="status"
          aria-busy="true"
          aria-label="Loading rooms"
          className="@container flex-1 min-h-0 overflow-hidden"
        >
          <RoomsListSkeleton list={listView} plain={kind !== "showcase"} />
        </div>
      )}

      {!availableRoomsFetching &&
        hasRooms &&
        !query.isFetching &&
        roomsToRender.length === 0 && (
          <div className="room-fade-in flex-1 min-h-0 flex flex-col justify-center items-center gap-3">
            <Search size={48} strokeWidth={1} className="text-[#757575]" />
            <p className="font-light text-lg text-[#757575]">
              {searchText === ""
                ? `NO ${statusNoun.toUpperCase()}ROOMS HERE`
                : `NOTHING MATCHES "${searchText}"`}
            </p>
            {searchText !== "" && (
              <button
                type="button"
                className="cursor-pointer font-inter font-light text-sm underline underline-offset-4 hover:text-[#757575]"
                onClick={() => {
                  setSearchText("");
                  searchInputRef.current?.focus();
                }}
              >
                Clear search
              </button>
            )}
          </div>
        )}

      {!availableRoomsFetching && hasRooms && roomsToRender.length > 0 && (
        <ScrollArea.Root
          aria-busy={query.isPlaceholderData}
          className={cn(
            "room-fade-in flex-1 min-h-0 w-full overflow-hidden transition-opacity duration-200",
            query.isPlaceholderData
              ? "opacity-60 delay-150 pointer-events-none"
              : "opacity-100",
          )}
        >
          <ScrollArea.Viewport
            className="h-full"
            ref={viewportRef}
            onScroll={(e) => setScrolled(e.currentTarget.scrollTop > 0)}
          >
            <div className="@container w-full p-0">
              <div
                className={cn("w-full grid", {
                  "grid-cols-1": listView,
                  "px-8 pt-6 pb-10 grid-cols-1 @min-[800px]:grid-cols-2 @min-[1200px]:grid-cols-3 @min-[1600px]:grid-cols-4 gap-x-5 gap-y-8":
                    kind === "showcase" && !listView,
                  "px-8 py-6 grid-cols-1 gap-3": kind !== "showcase",
                })}
              >
                {roomsToRender.map((room, index) => {
                  if (listView)
                    return (
                      <RoomRow
                        key={room.roomId}
                        room={room}
                        index={index}
                        animate={!entered}
                      />
                    );
                  if (kind === "showcase")
                    return (
                      <RoomCaptionCard
                        key={room.roomId}
                        room={room}
                        index={index}
                        animate={!entered}
                      />
                    );
                  return (
                    <RoomPage
                      key={room.roomId}
                      room={room}
                      kind={kind}
                      index={index}
                      animate={!entered}
                    />
                  );
                })}
              </div>
            </div>
            {!query.isFetchingNextPage && query.hasNextPage && (
              <div
                ref={(el) => {
                  ref(el);
                }}
                className="w-full h-[1px]"
              />
            )}
            {query.isFetchingNextPage && (
              <p className="font-inter text-xs uppercase text-center py-4">
                loading more...
              </p>
            )}
          </ScrollArea.Viewport>
          <ScrollArea.Scrollbar orientation="vertical" />
        </ScrollArea.Root>
      )}
    </div>
  );
};

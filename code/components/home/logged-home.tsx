// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { Link } from "@tanstack/react-router";
import { useQueries, useQuery } from "@tanstack/react-query";
import { ArrowRight } from "lucide-react";
import { useHandleRoomThumbnailChange } from "@/components/room-components/hooks/use-handle-room-thumbnail-change";
import { getRoom } from "@/api/rooms/get-room";
import { getRooms } from "@/api/rooms/get-rooms";
import { openedRooms, REMEMBERED_ROOMS } from "@/lib/recent-rooms";
import { useGetSession } from "@/components/room-components/hooks/use-get-session";
import { FEATURES } from "@/lib/features";
import { USE_CASES } from "@/lib/use-cases";
import { timeAgo } from "@/lib/room-format";
import { cn } from "@/lib/utils";
import { useCollaborationRoom } from "@/store/store";

const FOCUS =
  "focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-black";

const DOTS = {
  backgroundImage: "radial-gradient(circle, #d4d4d4 1px, transparent 1.5px)",
  backgroundSize: "20px 20px",
};

type RecentRoom = {
  roomId: string;
  name: string;
  createdAt: string;
  /** "Opened 2 hours ago", or "Created yesterday" when it was never opened here. */
  when: string;
};

type RoomData = { roomId: string; name: string; createdAt: string };

/**
 * The rooms to go back to: the last ones the user opened in this browser and,
 * for what is missing, the latest ones created.
 */
const useRecentRooms = (limit = 3) => {
  const { session, isPending } = useGetSession();
  const userId = session?.user?.id;
  const enabled = !isPending && !!userId;
  const opened = React.useMemo(
    () => (userId ? openedRooms(userId).slice(0, REMEMBERED_ROOMS) : []),
    [userId],
  );

  const openedQueries = useQueries({
    queries: opened.map((item) => ({
      queryKey: ["homeOpenedRoom", item.roomId],
      queryFn: async () => (await getRoom(item.roomId)) as RoomData,
      enabled,
      staleTime: 0,
      gcTime: 0,
      retry: false,
      refetchOnWindowFocus: false,
    })),
  });
  const latest = useQuery({
    queryKey: ["homeLatestRooms", limit],
    queryFn: async () =>
      (await getRooms(0, limit, { kind: "showcase" })) as {
        items?: RoomData[];
      } | null,
    enabled,
    staleTime: 0,
    gcTime: 0,
    retry: false,
    refetchOnWindowFocus: false,
  });

  const settled =
    enabled &&
    openedQueries.every((q) => q.isSuccess || q.isError) &&
    (latest.isSuccess || latest.isError);
  if (!settled) return { rooms: [] as RecentRoom[], settled: false };

  const rooms: RecentRoom[] = [];
  openedQueries.forEach((q, i) => {
    const room = q.data;
    if (!room?.roomId) return;
    rooms.push({
      ...room,
      when: `Opened ${timeAgo(opened[i].openedAt)}`,
    });
  });
  for (const room of latest.data?.items ?? []) {
    if (rooms.some((r) => r.roomId === room.roomId)) continue;
    rooms.push({ ...room, when: `Created ${timeAgo(room.createdAt)}` });
  }
  return { rooms: rooms.slice(0, limit), settled: true };
};

const useActions = () => {
  const create = useCollaborationRoom((s) => s.setRoomsCreateVisible);
  const join = useCollaborationRoom((s) => s.setRoomsJoinVisible);
  return { create: () => create(true), join: () => join(true) };
};

const firstNameOf = (name?: string | null) =>
  name?.trim().split(/\s+/)[0] ?? "";

const COUNTS = {
  features: FEATURES.length,
  useCases: USE_CASES.length,
};

const primaryButton = cn(
  "h-[44px] cursor-pointer bg-neutral-900 px-6 font-inter text-sm font-normal tracking-[0.04em] text-white transition-colors duration-150 hover:bg-black",
  FOCUS,
);
const secondaryButton = cn(
  "h-[44px] cursor-pointer border border-input bg-white px-6 font-inter text-sm font-normal tracking-[0.04em] transition-colors duration-150 hover:bg-neutral-50",
  FOCUS,
);

const AREAS = [
  {
    to: "/rooms",
    title: "Collaborate",
    text: "Rooms you share with others, in real time.",
    meta: () => "Your rooms",
  },
  {
    to: "/features",
    title: "Features",
    text: "Everything Weave.js brings, one demo each.",
    meta: () => `${COUNTS.features} demos proposed`,
  },
  {
    to: "/use-cases",
    title: "Use cases",
    text: "What you can build with Weave.js.",
    meta: () => `${COUNTS.useCases} ways to use it`,
  },
] as const;

const Handles = () => (
  <>
    {[
      "-left-[4px] -top-[4px]",
      "-right-[4px] -top-[4px]",
      "-bottom-[4px] -left-[4px]",
      "-bottom-[4px] -right-[4px]",
    ].map((pos) => (
      <span
        key={pos}
        aria-hidden="true"
        className={`absolute size-[8px] border border-neutral-900 bg-white ${pos}`}
      />
    ))}
  </>
);

const Cursor = ({ name, color }: { name: string; color: string }) => (
  <span aria-hidden="true" className="pointer-events-none flex items-start">
    <svg width="16" height="20" viewBox="0 0 16 20">
      <path
        d="M1 1l0 16 4.5-4.5 3.5 7 3-1.5-3.5-7 6.5 0z"
        fill={color}
        stroke="#fff"
      />
    </svg>
    <span
      className="ml-1 mt-4 px-1.5 py-0.5 font-inter text-[11px] font-light leading-[14px] text-white"
      style={{ background: color }}
    >
      {name}
    </span>
  </span>
);

/** A room to go back to: its picture, its name and when it was made. */
const MiniRoomCard = ({ room }: { room: RecentRoom }) => {
  const thumb = useHandleRoomThumbnailChange({ room });
  return (
    <Link
      to="/rooms/$roomId"
      params={{ roomId: room.roomId }}
      aria-label={`Open room ${room.name}`}
      className={cn("group flex w-[176px] flex-col gap-2", FOCUS)}
    >
      <div className="room-thumb-shimmer relative aspect-video overflow-hidden border-[0.5px] border-[#c9c9c9] transition-colors duration-150 group-hover:border-black">
        <img
          src={thumb}
          alt=""
          className="absolute inset-0 h-full w-full bg-white object-cover"
          onError={(e) => (e.currentTarget.style.display = "none")}
        />
      </div>
      <span className="flex flex-col">
        <span className="truncate font-inter text-sm font-normal">
          {room.name}
        </span>
        <span className="font-inter text-xs font-light text-[#757575]">
          {room.when}
        </span>
      </span>
    </Link>
  );
};

/** The page is the canvas; the three ways in are objects selected on it. */
const HomeBolder = () => {
  const { session } = useGetSession();
  const { rooms } = useRecentRooms(3);
  const { create, join } = useActions();
  const first = firstNameOf(session?.user?.name);
  return (
    <div
      className="relative flex min-h-full w-full flex-col justify-between gap-12 overflow-hidden px-[clamp(1.5rem,5vw,4rem)] pb-[clamp(2rem,6vh,4rem)] pt-[clamp(2rem,8vh,5rem)]"
      style={DOTS}
    >
      <div className="flex flex-wrap items-start justify-between gap-x-8 gap-y-8">
        <h1 className="flex flex-col font-inter text-[clamp(2.25rem,5vw,4.25rem)] leading-[1.02] tracking-[-0.04em] text-neutral-900">
          <span className="font-light">Welcome back,</span>
          {first && <span className="font-bold">{first}.</span>}
        </h1>
        {rooms.length > 0 && (
          <section aria-labelledby="home-back" className="flex flex-col gap-3">
            <h2
              id="home-back"
              className="font-inter text-sm font-light uppercase tracking-wider text-[#595959]"
            >
              Back to
            </h2>
            <ul className="flex gap-3">
              {rooms.map((room) => (
                <li key={room.roomId}>
                  <MiniRoomCard room={room} />
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
      <ul className="grid grid-cols-1 gap-8 md:grid-cols-3">
        {AREAS.map((area) => (
          <li key={area.to} className="flex">
            <Link
              to={area.to}
              className={cn(
                "group relative flex min-h-[220px] w-full flex-col justify-between gap-8 border border-dashed border-neutral-900 bg-white p-6 transition-colors duration-150 hover:bg-neutral-50",
                FOCUS,
              )}
            >
              <Handles />
              <span className="font-inter text-xs font-light uppercase tracking-wider text-[#595959]">
                {area.meta()}
              </span>
              <span className="flex flex-col gap-2">
                <span className="flex items-center justify-between gap-2 font-inter text-[clamp(1.75rem,3vw,2.5rem)] font-light leading-[1.05] tracking-[-0.03em]">
                  {area.title}
                  <ArrowRight
                    aria-hidden="true"
                    strokeWidth={1}
                    className="size-7 shrink-0 transition-transform duration-150 group-hover:translate-x-1"
                  />
                </span>
                <span className="min-h-[40px] font-inter text-sm font-light text-[#595959] text-pretty">
                  {area.text}
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" onClick={create} className={primaryButton}>
          CREATE A ROOM
        </button>
        <button type="button" onClick={join} className={secondaryButton}>
          JOIN A ROOM
        </button>
      </div>
      <div
        aria-hidden="true"
        className="absolute left-[38%] top-[30%] hidden lg:block"
      >
        <Cursor name="Alex" color="#3d3fa5" />
      </div>
      <div
        aria-hidden="true"
        className="absolute bottom-[12%] right-[4%] hidden lg:block"
      >
        <Cursor name="Sam" color="#c2410c" />
      </div>
    </div>
  );
};

/** The page of someone who is signed in. */
export const LoggedHome = () => (
  <div className="h-full w-full flex-1 self-stretch overflow-y-auto">
    <HomeBolder />
  </div>
);

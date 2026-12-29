// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { useJustLeft } from "@/lib/just-left";
import { CardTitle } from "./card-title";
import React from "react";
import { useNavigate } from "@tanstack/react-router";
import { Link, Pencil, Trash2 } from "lucide-react";
import { useCollaborationRoom } from "@/store/store";
import { Badge } from "@/components/ui/badge";
import { pluralize, timeAgo } from "@/lib/room-format";
import type { RoomKind } from "../overlay/create-room";
import { useHandleRoomThumbnailChange } from "../hooks/use-handle-room-thumbnail-change";

type Room = {
  roomId: string;
  name: string;
  pages?: number;
  status?: string;
  createdAt: string;
  RoomUserModels?: { role?: string }[];
};

const roomPath = (kind: RoomKind, roomId: string) => {
  switch (kind) {
    case "standalone":
      return `/use-cases/design-review/${roomId}`;
    case "templates":
      return `/use-cases/templates/${roomId}`;
    default:
      return `/rooms/${roomId}`;
  }
};

function useRoomActions(room: Room, kind: RoomKind = "showcase") {
  const navigate = useNavigate();
  const setRoomsRoomId = useCollaborationRoom((s) => s.setRoomsRoomId);
  const setEdit = useCollaborationRoom((s) => s.setRoomsEditVisible);
  const setDelete = useCollaborationRoom((s) => s.setRoomsDeleteVisible);
  const setAccess = useCollaborationRoom((s) => s.setRoomsAccessVisible);
  const owner = room.RoomUserModels?.[0]?.role === "owner";
  const via = (open: (v: boolean) => void) => (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    setRoomsRoomId(room.roomId);
    open(true);
  };
  return {
    owner,
    open: () =>
      navigate({
        to: roomPath(kind, room.roomId),
        viewTransition: { types: ["open-room"] },
      }),
    share: via(setAccess),
    edit: via(setEdit),
    archive: via(setDelete),
  };
}

function RoomActions({ room, className }: { room: Room; className?: string }) {
  const a = useRoomActions(room);
  const btn = "cursor-pointer p-1 text-[#757575] hover:text-black";
  return (
    <div className={className}>
      <button
        type="button"
        aria-label="Share"
        className={btn}
        onClick={a.share}
      >
        <Link strokeWidth={1} size={18} />
      </button>
      {a.owner && (
        <>
          <button
            type="button"
            aria-label="Rename"
            className={btn}
            onClick={a.edit}
          >
            <Pencil strokeWidth={1} size={18} />
          </button>
          {room.status !== "archived" && (
            <button
              type="button"
              aria-label="Delete room"
              className={btn}
              onClick={a.archive}
            >
              <Trash2 strokeWidth={1} size={18} />
            </button>
          )}
        </>
      )}
    </div>
  );
}

const open = (a: { open: () => void }) => ({
  role: "button" as const,
  tabIndex: 0,
  onClick: a.open,
  onKeyDown: (e: React.KeyboardEvent) => {
    if (e.target !== e.currentTarget) return;
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      a.open();
    }
  },
});

const FOCUS =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black";

const JustLeftTag = ({ className }: { className?: string }) => (
  <span
    className={`room-fade-in shrink-0 bg-[#1a1a1a] px-2 py-0.5 font-inter text-[10px] text-white ${className ?? ""}`}
  >
    Just left
  </span>
);

/** Grid view: thumbnail with its caption underneath; nothing hides behind hover. */
export function RoomCaptionCard({
  room,
  index,
  animate = true,
}: {
  room: Room;
  index: number;
  animate?: boolean;
}) {
  const a = useRoomActions(room);
  const thumb = useHandleRoomThumbnailChange({ room });
  const justLeft = useJustLeft(room.roomId);
  const created = timeAgo(room.createdAt);
  return (
    <div
      {...open(a)}
      aria-label={`Open room ${room.name}`}
      style={{ "--room-i": index } as React.CSSProperties}
      className={`${animate ? "room-card-in " : ""}group flex cursor-pointer flex-col gap-3 ${FOCUS}`}
    >
      <div className="room-thumb-shimmer relative aspect-video overflow-hidden border-[0.5px] border-[#c9c9c9] transition-colors duration-200 group-hover:border-black">
        <img
          key={thumb}
          src={thumb}
          alt=""
          className="absolute inset-0 h-full w-full bg-white object-cover"
          onError={(e) => (e.currentTarget.style.display = "none")}
        />
        {justLeft && <JustLeftTag className="absolute right-3 top-3" />}
        {room.status === "archived" && (
          <Badge
            variant="destructive"
            className="absolute left-3 top-3 text-xs"
          >
            archived
          </Badge>
        )}
      </div>
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <CardTitle>{room.name}</CardTitle>
          <div className="font-inter text-xs font-light text-[#757575] transition-colors duration-200 group-hover:text-[#1a1a1a] motion-reduce:transition-none">
            {pluralize(room.pages ?? 0, "page")}
            {created && ` · created ${created}`}
          </div>
        </div>
        <RoomActions
          room={room}
          className="flex shrink-0 opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-within:opacity-100"
        />
      </div>
    </div>
  );
}

/** The picture of a room in the list; a room without one keeps a still, pale square. */
function RoomRowThumb({ room }: { room: Room }) {
  const thumb = useHandleRoomThumbnailChange({ room });
  const [failed, setFailed] = React.useState("");
  const noThumb = failed === thumb;
  return (
    <div
      className={`${noThumb ? "bg-neutral-50" : "room-thumb-shimmer"} relative aspect-video overflow-hidden border-[0.5px] border-[#c9c9c9]`}
    >
      <img
        // a new element, so one hidden by an error shows again
        key={thumb}
        src={thumb}
        alt=""
        className="absolute inset-0 h-full w-full bg-white object-cover"
        onError={(e) => {
          e.currentTarget.style.display = "none";
          setFailed(thumb);
        }}
      />
    </div>
  );
}

/**
 * List view: one row per room, built to scan and to scale. The rooms of the
 * showcase have a picture and pages; the standalone ones have neither, so
 * their row is the name, when it was created and the actions.
 */
export function RoomRow({
  room,
  index,
  animate = true,
  kind = "showcase",
}: {
  room: Room;
  index: number;
  animate?: boolean;
  kind?: RoomKind;
}) {
  const a = useRoomActions(room, kind);
  const showcase = kind === "showcase";
  const justLeft = useJustLeft(room.roomId);
  const created = timeAgo(room.createdAt);
  return (
    <div
      {...open(a)}
      aria-label={`Open room ${room.name}`}
      style={{ "--room-i": index } as React.CSSProperties}
      className={`${animate ? "room-card-in " : ""}group grid cursor-pointer items-center gap-5 border-b-[0.5px] border-[#c9c9c9] px-8 transition-colors duration-700 hover:bg-neutral-50 ${justLeft ? "bg-neutral-100 " : ""}${
        showcase
          ? "grid-cols-[160px_1fr_96px_160px_96px] py-3"
          : "grid-cols-[1fr_160px_96px] py-5"
      } ${FOCUS}`}
    >
      {showcase && <RoomRowThumb room={room} />}
      <div className="flex min-w-0 items-center gap-3">
        <span className="truncate font-inter text-base font-normal">
          {room.name}
        </span>
        {justLeft && <JustLeftTag />}
        {room.status === "archived" && (
          <Badge variant="destructive" className="text-xs">
            archived
          </Badge>
        )}
      </div>
      {showcase && (
        <div className="font-light text-[#757575]">
          {pluralize(room.pages ?? 0, "page")}
        </div>
      )}
      <div className="font-light text-[#757575]">
        {created ? `Created ${created}` : ""}
      </div>
      <RoomActions
        room={room}
        className="flex justify-end opacity-60 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100"
      />
    </div>
  );
}

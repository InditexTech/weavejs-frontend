// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { useCollaborationRoom } from "@/store/store";
import {
  Avatar as AvatarUI,
  AvatarImage,
  AvatarFallback,
} from "@/components/ui/avatar";
import { useGetSession } from "../room-components/hooks/use-get-session";
import { ToolbarMenu } from "../room-components/toolbar/toolbar-menu";
import { cn } from "@/lib/utils";
import { useSignOut } from "@/store/sign-out";
import { useWeave } from "@inditextech/weave-react";
import { WEAVE_STORE_CONNECTION_STATUS } from "@inditextech/weave-types";
import { LogOut } from "lucide-react";
import { MENU_ITEM, MENU_SURFACE } from "./room.menu-style";

const getInitials = (name: string) => {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};

const PRESENCE: Record<string, { label: string; dot: string }> = {
  [WEAVE_STORE_CONNECTION_STATUS.CONNECTED]: {
    label: "Connected to the room",
    dot: "bg-emerald-500",
  },
  [WEAVE_STORE_CONNECTION_STATUS.CONNECTING]: {
    label: "Connecting to the room…",
    dot: "bg-amber-400 motion-safe:animate-pulse",
  },
  [WEAVE_STORE_CONNECTION_STATUS.SWITCHING_ROOM]: {
    label: "Switching room…",
    dot: "bg-amber-400 motion-safe:animate-pulse",
  },
  [WEAVE_STORE_CONNECTION_STATUS.ERROR]: {
    label: "Connection problem",
    dot: "bg-red-500",
  },
  [WEAVE_STORE_CONNECTION_STATUS.DISCONNECTED]: {
    label: "Disconnected",
    dot: "bg-[#757575]",
  },
};

type UserAvatarProps = {
  name: string;
  image?: string | null;
  className?: string;
};

function UserAvatar({ name, image, className }: Readonly<UserAvatarProps>) {
  return (
    <AvatarUI
      className={cn(
        "bg-muted font-light !text-xs leading-[18px] border-[0.5px] border-[#c9c9c9]",
        className,
      )}
    >
      <AvatarImage src={image ?? ""} alt="" referrerPolicy="no-referrer" />
      <AvatarFallback className="bg-transparent">
        {getInitials(name)}
      </AvatarFallback>
    </AvatarUI>
  );
}

/**
 * The account of the person in the room: an avatar with the state of the
 * connection on it, and a menu with who they are and how to sign out.
 */
export function RoomUser({
  side = "bottom",
  align = "end",
}: Readonly<{ side?: "top" | "bottom"; align?: "start" | "center" | "end" }>) {
  const ask = useSignOut((state) => state.ask);

  const instance = useWeave((state) => state.instance);
  const connectionStatus = useWeave((state) => state.connection.status);
  const presence =
    PRESENCE[connectionStatus] ??
    PRESENCE[WEAVE_STORE_CONNECTION_STATUS.DISCONNECTED];

  const room = useCollaborationRoom((state) => state.room);
  const roomInfo = useCollaborationRoom((state) => state.roomInfo.data);

  const { session } = useGetSession();

  if (!session?.user) {
    return null;
  }

  const { name, email, image } = session.user;
  const role = roomInfo?.roomUser?.role;

  return (
    <ToolbarMenu
      label="Account"
      side={side}
      align={align}
      className="h-[32px] w-[32px] min-w-0 rounded-full focus-visible:outline-offset-2 data-[state=open]:bg-transparent"
      contentClassName={cn(MENU_SURFACE, "min-w-[240px] max-w-[320px]")}
      text={
        <span className="relative block">
          <UserAvatar name={name} image={image} className="size-[32px]" />
          <span
            aria-hidden="true"
            className={cn(
              "absolute -bottom-[1px] -right-[1px] block size-[11px] rounded-full border-2 border-white transition-colors duration-300",
              presence.dot,
            )}
          />
        </span>
      }
    >
      <DropdownMenuLabel className="flex items-center gap-3 px-2 py-1 font-normal">
        <UserAvatar name={name} image={image} className="size-[40px]" />
        <span className="flex min-w-0 flex-col leading-tight">
          <span className="truncate text-xs font-normal text-white">
            {name}
          </span>
          <span className="truncate text-[11px] font-normal text-white/50">
            {email}
          </span>
        </span>
      </DropdownMenuLabel>
      <div className="flex items-center gap-2 px-2 pb-1 pt-1 text-[11px] font-normal text-white/50">
        {role && (
          <Badge
            variant="outline"
            className="rounded-none border-white/25 px-1.5 py-0 text-[11px] font-normal text-white/70"
          >
            {role}
          </Badge>
        )}
        <span className="flex min-w-0 items-center gap-1.5">
          <span
            aria-hidden="true"
            className={cn(
              "block size-[8px] shrink-0 rounded-full",
              presence.dot,
            )}
          />
          <span className="truncate">{presence.label}</span>
        </span>
      </div>
      <DropdownMenuSeparator />
      <DropdownMenuItem
        className={MENU_ITEM}
        onSelect={() =>
          ask(async () => {
            sessionStorage.removeItem(`weave.js_${room}`);
            await instance?.getStore().disconnect();
          })
        }
      >
        <LogOut strokeWidth={1.25} /> Sign out
      </DropdownMenuItem>
    </ToolbarMenu>
  );
}

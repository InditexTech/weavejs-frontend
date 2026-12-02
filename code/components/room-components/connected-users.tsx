// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import {
  Avatar as AvatarUI,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar";
import { useWeave } from "@inditextech/weave-react";
import { getUserShort, stringToColor } from "../utils/users";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu";
import { ChevronDown } from "lucide-react";
import { WEAVE_STORE_CONNECTION_STATUS } from "@inditextech/weave-types";
import { useGetSession } from "./hooks/use-get-session";
import { useCollaborationRoom } from "@/store/store";

/** How many avatars are shown before the rest are counted. */
const SHOW_USERS_LIMIT = 4;

type PresenceUser = {
  id: string;
  clientId?: string;
  name?: string;
  email?: string;
  image?: string;
};

/** The avatar of a person in the room, ringed with the colour of their pointer. */
function Presence({
  user,
  size,
  className,
}: Readonly<{ user: PresenceUser; size: number; className?: string }>) {
  return (
    <AvatarUI
      aria-label={user.name}
      title={user.name}
      className={className}
      style={{
        width: size,
        height: size,
        boxShadow: `0 0 0 2px ${stringToColor(user.name ?? "")}`,
      }}
    >
      <AvatarImage
        src={user.image}
        alt={user.name}
        referrerPolicy="no-referrer"
      />
      <AvatarFallback className="bg-muted uppercase !text-[10px] font-light">
        {getUserShort(user.name ?? "")}
      </AvatarFallback>
    </AvatarUI>
  );
}

/**
 * Who is in the room, as Figma shows it: their avatars side by side, each with
 * the colour of their pointer, you among them, and the ones that do not fit
 * counted. A click lists them all.
 */
export const ConnectedUsers = () => {
  const weaveConnectionStatus = useWeave((state) => state.connection.status);
  const isRoomSwitching = useWeave((state) => state.room.switching);
  const connectedUsers = useWeave((state) => state.users);

  const clientId = useCollaborationRoom((state) => state.clientId);

  const { session } = useGetSession();
  const userId = React.useMemo(() => {
    if (!session?.user) {
      return `unknown-${clientId}`;
    }

    return `${session.user.id}-${clientId}`;
  }, [clientId, session]);

  const [menuOpen, setMenuOpen] = React.useState(false);

  // The others as they came, and you the last of them
  const { others, me } = React.useMemo(() => {
    const all = Object.values(connectedUsers) as PresenceUser[];
    return {
      others: all.filter((user) => user.id !== userId),
      me: all.find((user) => user.id === userId),
    };
  }, [userId, connectedUsers]);
  const everyone = React.useMemo(
    () => (me ? [...others, me] : others),
    [others, me],
  );

  if (
    isRoomSwitching ||
    weaveConnectionStatus !== WEAVE_STORE_CONNECTION_STATUS.CONNECTED ||
    everyone.length === 0
  ) {
    return null;
  }

  // You are always shown, at the end; the others are what is counted when they do not fit
  const room = me ? SHOW_USERS_LIMIT - 1 : SHOW_USERS_LIMIT;
  const shown = others.slice(0, room);
  const rest = others.length - shown.length;

  return (
    <DropdownMenu open={menuOpen} onOpenChange={setMenuOpen}>
      <DropdownMenuTrigger
        aria-label={`${everyone.length} in the room`}
        className="flex items-center gap-1 pl-[6px] cursor-pointer rounded-full focus-visible:outline-offset-2"
      >
        <span className="flex items-center">
          {shown.map((user) => (
            <Presence
              key={`${user.clientId ?? ""}.${user.email ?? user.id}`}
              user={user}
              size={24}
              className="-ml-[6px] border-[2px] border-white"
            />
          ))}
          {rest > 0 && (
            <span
              aria-hidden="true"
              className="-ml-[6px] flex size-[24px] items-center justify-center rounded-full border-[2px] border-white bg-[#2d2d2d] font-inter text-[10px] text-white"
            >
              +{rest}
            </span>
          )}
          {me && (
            <Presence
              user={me}
              size={24}
              className="-ml-[6px] border-[2px] border-white"
            />
          )}
        </span>
        <ChevronDown aria-hidden="true" size={14} strokeWidth={1} />
      </DropdownMenuTrigger>
      <DropdownMenuContent
        side="bottom"
        align="end"
        sideOffset={8}
        className="min-w-[240px] rounded-none p-0 shadow-none drop-shadow"
      >
        <DropdownMenuLabel className="px-3 py-2 font-inter text-xs font-light text-zinc-600">
          In this room · {everyone.length}
        </DropdownMenuLabel>
        <DropdownMenuSeparator className="my-0" />
        <DropdownMenuGroup>
          {everyone.map((user) => (
            <DropdownMenuItem
              key={user.id}
              className="cursor-default gap-3 px-3 py-2 hover:rounded-none"
              onSelect={(event) => event.preventDefault()}
            >
              <Presence user={user} size={28} />
              <span className="flex min-w-0 flex-col leading-tight">
                <span className="truncate text-sm">
                  {user.name}
                  {user.id === userId && (
                    <span className="text-[#757575]"> (you)</span>
                  )}
                </span>
                <span className="truncate font-mono text-xs text-[#757575]">
                  {user.email}
                </span>
              </span>
            </DropdownMenuItem>
          ))}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

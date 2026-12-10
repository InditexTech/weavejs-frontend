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
import { getUserShort } from "../utils/users";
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

/** The avatar of a person in the room. */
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
      style={{ width: size, height: size }}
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
 * you among them, and the ones that do not fit
 * counted. A click lists them all.
 */
export const ConnectedUsers = () => {
  const weaveConnectionStatus = useWeave((state) => state.connection.status);
  const isRoomSwitching = useWeave((state) => state.room.switching);
  const liveUsers = useWeave((state) => state.users);

  const clientId = useCollaborationRoom((state) => state.clientId);

  const { session } = useGetSession();
  const userId = React.useMemo(() => {
    if (!session?.user) {
      return `unknown-${clientId}`;
    }

    return `${session.user.id}-${clientId}`;
  }, [clientId, session]);

  const [menuOpen, setMenuOpen] = React.useState(false);

  // while the connection is down the ones that were there are kept, greyed out with the bar
  const lastUsers = React.useRef(liveUsers);
  const connected =
    weaveConnectionStatus === WEAVE_STORE_CONNECTION_STATUS.CONNECTED;
  if (connected && Object.keys(liveUsers).length > 0) {
    lastUsers.current = liveUsers;
  }
  const connectedUsers = connected ? liveUsers : lastUsers.current;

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

  if (everyone.length === 0) {
    return null;
  }

  // You are always shown, at the end; the others are what is counted when they do not fit
  const room = me ? SHOW_USERS_LIMIT - 1 : SHOW_USERS_LIMIT;
  const shown = others.slice(0, room);
  const rest = others.length - shown.length;

  return (
    <DropdownMenu open={menuOpen} onOpenChange={setMenuOpen}>
      <DropdownMenuTrigger
        disabled={isRoomSwitching}
        aria-label={`${everyone.length} in the room`}
        className="group flex h-[28px] items-center gap-1 pl-[12px] pr-[6px] cursor-pointer transition-colors duration-100 motion-reduce:transition-none hover:bg-[#f2f2f2] aria-expanded:bg-[#e5e5e5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0d99ff] disabled:pointer-events-none disabled:opacity-50"
      >
        <span className="flex items-center">
          {shown.map((user) => (
            <Presence
              key={`${user.clientId ?? ""}.${user.email ?? user.id}`}
              user={user}
              size={24}
              className="-ml-[6px] border-[2px] border-white transition-colors duration-100 group-hover:border-[#f2f2f2] group-aria-expanded:border-[#e5e5e5]"
            />
          ))}
          {rest > 0 && (
            <span
              aria-hidden="true"
              className="-ml-[6px] flex size-[24px] items-center justify-center rounded-full border-[2px] border-white bg-[#2d2d2d] font-inter text-[10px] text-white transition-colors duration-100 group-hover:border-[#f2f2f2] group-aria-expanded:border-[#e5e5e5]"
            >
              +{rest}
            </span>
          )}
          {me && (
            <Presence
              user={me}
              size={24}
              className="-ml-[6px] border-[2px] border-white transition-colors duration-100 group-hover:border-[#f2f2f2] group-aria-expanded:border-[#e5e5e5]"
            />
          )}
        </span>
        <ChevronDown aria-hidden="true" size={14} strokeWidth={1} />
      </DropdownMenuTrigger>
      <DropdownMenuContent
        side="bottom"
        align="start"
        sideOffset={4}
        className="min-w-[200px] max-w-[260px] max-h-[40vh] overflow-y-auto"
      >
        <DropdownMenuLabel className="font-inter text-xs py-1">
          In this room · {everyone.length}
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          {everyone.map((user) => (
            <DropdownMenuItem
              key={user.id}
              className="cursor-default gap-2 py-1"
              onSelect={(event) => event.preventDefault()}
            >
              <Presence user={user} size={22} />
              <span className="flex min-w-0 flex-col leading-tight">
                <span className="truncate text-xs">
                  {user.name}
                  {user.id === userId && (
                    <span className="text-white/60"> (you)</span>
                  )}
                </span>
                <span className="truncate font-mono text-[10px] text-white/60">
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

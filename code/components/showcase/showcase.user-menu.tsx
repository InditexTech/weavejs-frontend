// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { SidebarTip } from "./sidebar-tip";
import React from "react";
import { ChevronsUpDown, Copy, LogOut, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { MENU_ITEM, MENU_SURFACE } from "@/components/room/room.menu-style";
import { useSidebar } from "@/store/sidebar";
import { useSignOut } from "@/store/sign-out";
import { useDeleteAccount } from "@/store/delete-account";

export type ShowcaseUser = {
  id: string;
  name: string;
  email: string;
  image?: string | null;
};

const getUserHue = (id: string) => {
  let hash = 0;
  for (const char of id) {
    hash = (hash * 31 + char.charCodeAt(0)) % 360;
  }
  return hash;
};

const getInitials = (name?: string | null) => {
  const parts = name?.trim().split(/\s+/).filter(Boolean) ?? [];
  if (parts.length === 0) return "?";
  const first = parts[0][0];
  const last = parts.length > 1 ? parts[parts.length - 1][0] : "";
  return `${first}${last}`;
};

export const copyUserId = async (userId: string) => {
  try {
    await navigator.clipboard.writeText(userId);
    toast.success("User ID copied");
  } catch {
    toast.error("Couldn't copy the user ID");
  }
};

const UserSummary = ({
  user,
  compact = false,
  small = false,
  withAvatar = true,
}: Readonly<{
  user: ShowcaseUser;
  compact?: boolean;
  small?: boolean;
  withAvatar?: boolean;
}>) => {
  const hue = getUserHue(user.id);

  return (
    <>
      {withAvatar && (
        <Avatar
          className={cn(
            "shrink-0 rounded-full border-[0.5px] border-[#c9c9c9]",
            small ? "size-7" : "size-8",
          )}
          style={{ backgroundColor: `hsl(${hue} 70% 92%)` }}
        >
          <AvatarImage
            src={user.image ?? ""}
            alt=""
            referrerPolicy="no-referrer"
          />
          <AvatarFallback
            className={cn(
              "rounded-full bg-transparent font-normal uppercase",
              small ? "text-[11px]" : "text-xs",
            )}
            style={{ color: `hsl(${hue} 45% 30%)` }}
          >
            {getInitials(user.name)}
          </AvatarFallback>
        </Avatar>
      )}
      <div
        className={cn(
          "min-w-0 flex-1 text-left leading-tight",
          small ? "text-[13px]" : "text-sm",
          compact ? "hidden" : "grid",
        )}
      >
        <span className="truncate font-normal">{user.name}</span>
        <span
          className={cn(
            "truncate text-muted-foreground",
            small ? "text-[11px]" : "text-xs",
          )}
          title={user.email}
        >
          {user.email}
        </span>
      </div>
    </>
  );
};

type ShowcaseUserMenuProps = {
  user: ShowcaseUser;
  showCopyUserId?: boolean;
  /** Only the avatar, whatever the state of the sidebar. */
  compact?: boolean;
  menuSide?: "right" | "bottom";
  /** The menu shows only the user name: no email, no actions. */
  nameOnly?: boolean;
};

export const ShowcaseUserMenu = ({
  user,
  showCopyUserId = false,
  compact: forceCompact = false,
  menuSide = "right",
  nameOnly = false,
}: Readonly<ShowcaseUserMenuProps>) => {
  const sidebarCollapsed = useSidebar((s) => s.collapsed);
  const collapsed = forceCompact || sidebarCollapsed;
  const ask = useSignOut((state) => state.ask);
  const askDelete = useDeleteAccount((state) => state.ask);
  const triggerRef = React.useRef<HTMLButtonElement>(null);

  return (
    <DropdownMenu>
      <SidebarTip label={user.name} enabled={collapsed}>
        <DropdownMenuTrigger asChild>
          <button
            ref={triggerRef}
            type="button"
            aria-label={`Account menu, ${user.name}`}
            className={cn(
              "flex cursor-pointer items-center gap-2 text-left outline-none transition-colors duration-150 hover:bg-neutral-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-black data-[state=open]:bg-neutral-100",
              // The hover takes the shape of what it holds: a circle around the
              // lone avatar, a row like the others when there is a name.
              collapsed
                ? "mx-auto size-[40px] justify-center rounded-full hover:bg-neutral-300 hover:ring-2 hover:ring-neutral-300 data-[state=open]:bg-neutral-300"
                : "w-full justify-start p-2",
            )}
          >
            <UserSummary user={user} compact={collapsed} />
            {!collapsed && (
              <ChevronsUpDown className="ml-auto size-4 shrink-0 text-muted-foreground" />
            )}
          </button>
        </DropdownMenuTrigger>
      </SidebarTip>
      <DropdownMenuContent
        // 6px clear of the trigger, as every menu, and ends level with the avatar.
        side={menuSide}
        align="end"
        sideOffset={4}
        className={cn(MENU_SURFACE, "min-w-[224px]")}
      >
        <DropdownMenuLabel className="font-normal">
          <div className="grid min-w-0 text-left leading-tight">
            <span className="truncate text-xs font-normal text-white">
              {user.name}
            </span>
            {!nameOnly && (
              <span
                className="truncate text-[11px] font-normal text-white/50"
                title={user.email}
              >
                {user.email}
              </span>
            )}
          </div>
        </DropdownMenuLabel>
        {!nameOnly && <DropdownMenuSeparator />}
        {!nameOnly && showCopyUserId && (
          <DropdownMenuItem
            className={MENU_ITEM}
            onSelect={() => {
              void copyUserId(user.id);
            }}
          >
            <Copy strokeWidth={1.25} />
            Copy user ID
          </DropdownMenuItem>
        )}
        {!nameOnly && (
          <DropdownMenuItem
            className={MENU_ITEM}
            variant="destructive"
            onSelect={() => {
              askDelete(triggerRef.current);
            }}
          >
            <Trash2 strokeWidth={1.25} />
            Delete account &amp; data
          </DropdownMenuItem>
        )}
        {!nameOnly && <DropdownMenuSeparator />}
        {!nameOnly && (
          <DropdownMenuItem
            className={MENU_ITEM}
            onSelect={() => {
              ask();
            }}
          >
            <LogOut strokeWidth={1.25} />
            Sign out
          </DropdownMenuItem>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

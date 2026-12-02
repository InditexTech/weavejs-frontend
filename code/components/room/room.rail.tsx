// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { Files, LibraryBig, MessageSquare, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import { useCollaborationRoom } from "@/store/store";
import { useIAChat } from "@/store/ia-chat";
import { LEFT_TABS, leftTabOf, type LeftTab } from "@/lib/left-tabs";
import { RoomMenu } from "./room.menu";

const TABS: { tab: LeftTab; label: string; icon: React.ReactNode }[] = [
  { tab: "file", label: "File", icon: <Files strokeWidth={1} /> },
  { tab: "assets", label: "Assets", icon: <LibraryBig strokeWidth={1} /> },
  {
    tab: "comments",
    label: "Comments",
    icon: <MessageSquare strokeWidth={1} />,
  },
  { tab: "agent", label: "Agent", icon: <Sparkles strokeWidth={1} /> },
];

/** The strip of tabs at the far left: the menu of the room and what the panel next to it shows. */
export const RoomRail = () => {
  const sidebarActive = useCollaborationRoom((state) => state.sidebar.active);
  const setSidebarActive = useCollaborationRoom(
    (state) => state.setSidebarActive,
  );
  const threadsEnabled = useCollaborationRoom(
    (state) => state.features.threads,
  );
  const aiChatEnabled = useIAChat((state) => state.enabled);

  const current = leftTabOf(sidebarActive);

  const choose = (tab: LeftTab) => {
    if (tab === current) return;
    setSidebarActive(LEFT_TABS[tab].open(sidebarActive));
  };

  return (
    <nav
      aria-label="Room"
      className="w-full h-full flex flex-col items-center gap-1 py-[8px]"
    >
      <RoomMenu />
      <div className="mt-[4px] w-full flex flex-col items-center gap-1">
        {TABS.filter(
          ({ tab }) =>
            (tab !== "agent" || aiChatEnabled) &&
            (tab !== "comments" || threadsEnabled),
        ).map(({ tab, label, icon }) => (
          <button
            key={tab}
            type="button"
            aria-label={label}
            aria-pressed={current === tab}
            onClick={() => choose(tab)}
            className={cn(
              "w-[48px] py-[6px] flex flex-col items-center gap-[2px] font-inter text-[10px] cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-black [&_svg]:size-[20px]",
              {
                ["bg-[#2d2d2d] text-white"]: current === tab,
                ["hover:bg-[#f4f4f4]"]: current !== tab,
              },
            )}
          >
            {icon}
            {label}
          </button>
        ))}
      </div>
    </nav>
  );
};

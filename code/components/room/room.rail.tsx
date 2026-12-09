// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import {
  Images,
  LayoutTemplate,
  MessageSquare,
  Layers,
  Sparkles,
  Video,
} from "lucide-react";
import { ColorTokensIcon } from "@/components/icons/color-tokens-icon";
import { FramesIcon } from "@/components/icons/frames-icon";
import { GuidesIcon } from "@/components/icons/guides-icon";
import { formatForDisplay } from "@tanstack/react-hotkeys";
import { cn } from "@/lib/utils";
import { useCollaborationRoom } from "@/store/store";
import { useWeave } from "@inditextech/weave-react";
import { WEAVE_STORE_CONNECTION_STATUS } from "@inditextech/weave-types";
import { useIAChat } from "@/store/ia-chat";
import {
  LEFT_TABS,
  LEFT_TAB_ORDER,
  leftTabOf,
  type LeftTab,
} from "@/lib/left-tabs";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { RoomMenu } from "./room.menu";
import { RoomRailStatus } from "./room.rail-status";

const TABS: Record<LeftTab, { label: string; icon: React.ReactNode }> = {
  room: { label: "Layers & Pages", icon: <Layers /> },
  images: { label: "Images", icon: <Images /> },
  videos: { label: "Videos", icon: <Video /> },
  frames: { label: "Frames", icon: <FramesIcon /> },
  guides: { label: "Guides", icon: <GuidesIcon /> },
  templates: { label: "Templates", icon: <LayoutTemplate /> },
  colors: { label: "Color Tokens", icon: <ColorTokensIcon /> },
  comments: { label: "Comments", icon: <MessageSquare /> },
  agent: { label: "Agent", icon: <Sparkles /> },
};

// the same space on each side of a line, the logo's included
const Separator = ({ first = false }: Readonly<{ first?: boolean }>) => (
  <div
    role="separator"
    className={cn("mb-[12px] h-[1px] w-[28px] shrink-0 bg-[#e5e5e5]", {
      ["mt-[12px]"]: !first,
    })}
  />
);

/** The tabs that go together, with a thin line between one group and the next. */
const GROUPS: LeftTab[][] = [
  ["room", "images", "videos"],
  ["frames", "guides", "templates", "colors"],
  ["comments", "agent"],
];

/**
 * The strip of tabs at the far left: the menu of the room on top, what the panel
 * next to it shows, and what is going on in the room at the foot. Every button is
 * the same size, with the same margin at its sides, and the tabs are icons: their
 * names and their shortcuts are in the tooltips.
 */
export const RoomRail = () => {
  const sidebarActive = useCollaborationRoom((state) => state.sidebar.active);
  const setSidebarActive = useCollaborationRoom(
    (state) => state.setSidebarActive,
  );
  const threadsEnabled = useCollaborationRoom(
    (state) => state.features.threads,
  );
  const aiChatEnabled = useIAChat((state) => state.enabled);

  const isRoomSwitching = useWeave((state) => state.room.switching);
  const leaving = useCollaborationRoom((state) => state.leavingRoom);
  const connected =
    (useWeave((state) => state.connection.status) ===
      WEAVE_STORE_CONNECTION_STATUS.CONNECTED &&
      !isRoomSwitching) ||
    leaving;

  // while disconnected the tab stays where it was, dimmed, with nothing to choose
  const current = leftTabOf(sidebarActive);

  const choose = (tab: LeftTab) => {
    if (!connected || tab === current) return;
    setSidebarActive(LEFT_TABS[tab].open(sidebarActive));
  };

  const available = (tab: LeftTab) =>
    (tab !== "agent" || aiChatEnabled) &&
    (tab !== "comments" || threadsEnabled);

  const groups = GROUPS.map((group) => group.filter(available)).filter(
    (group) => group.length > 0,
  );

  return (
    <TooltipProvider delayDuration={300} skipDelayDuration={150}>
      <nav
        aria-label="Navigation"
        className="w-full h-full flex flex-col items-center px-[8px]"
      >
        <div className="shrink-0 h-[44px] flex items-center justify-center">
          <RoomMenu />
        </div>
        <div className="w-full min-h-0 flex flex-col items-center overflow-x-hidden overflow-y-auto">
          {groups.map((group, groupIndex) => (
            <React.Fragment key={group[0]}>
              {/* a line between the menu and the first tab, and between each group and the next */}
              <Separator first={groupIndex === 0} />
              <div className="w-full flex flex-col items-center gap-[4px]">
                {group.map((tab) => {
                  const { label, icon } = TABS[tab];
                  const active = current === tab;
                  const number = LEFT_TAB_ORDER.indexOf(tab) + 1;
                  return (
                    <Tooltip key={tab}>
                      <TooltipTrigger asChild>
                        <button
                          type="button"
                          aria-label={label}
                          aria-pressed={active}
                          disabled={!connected}
                          onClick={() => choose(tab)}
                          className={cn(
                            "relative size-[40px] shrink-0 rounded-none flex items-center justify-center cursor-pointer outline-none disabled:cursor-not-allowed",
                            "transition-[background-color,color,transform] duration-100 motion-reduce:transition-none active:scale-[0.96]",
                            "focus-visible:ring-2 focus-visible:ring-[#0d99ff] focus-visible:ring-offset-1 [&_svg]:size-[20px] [&_svg]:stroke-[1.25]",
                            {
                              ["bg-[#2d2d2d] text-white hover:bg-black"]:
                                active && connected,
                              ["bg-[#e5e5e5] text-[#8f8f8f]"]:
                                active && !connected,
                              ["text-[#595959] hover:bg-[#f2f2f2] hover:text-black"]:
                                !active && connected,
                              ["text-[#b3b3b3]"]: !active && !connected,
                            },
                          )}
                        >
                          {icon}
                        </button>
                      </TooltipTrigger>
                      <TooltipContent side="right" sideOffset={10}>
                        {label}
                        <span className="ml-2 opacity-70">
                          {formatForDisplay(`Alt+${number}`)}
                        </span>
                      </TooltipContent>
                    </Tooltip>
                  );
                })}
              </div>
            </React.Fragment>
          ))}
        </div>
        <div className="flex-1" />
        <div className="shrink-0 flex justify-center">
          <RoomRailStatus />
        </div>
      </nav>
    </TooltipProvider>
  );
};

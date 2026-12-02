// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import {
  Frame,
  Images,
  LayoutTemplate,
  MessageSquare,
  PanelsTopLeft,
  Palette,
  Ruler,
  Sparkles,
} from "lucide-react";
import { formatForDisplay } from "@tanstack/react-hotkeys";
import { cn } from "@/lib/utils";
import { useCollaborationRoom } from "@/store/store";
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
  room: { label: "Room", icon: <PanelsTopLeft /> },
  assets: { label: "Assets", icon: <Images /> },
  frames: { label: "Frames", icon: <Frame /> },
  guides: { label: "Guides", icon: <Ruler /> },
  templates: { label: "Templates", icon: <LayoutTemplate /> },
  colors: { label: "Colors", icon: <Palette /> },
  comments: { label: "Comments", icon: <MessageSquare /> },
  agent: { label: "Agent", icon: <Sparkles /> },
};

/**
 * The strip of tabs at the far left: the menu of the room on top, what the panel
 * next to it shows, and what is going on in the room at the foot.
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

  const current = leftTabOf(sidebarActive);

  const choose = (tab: LeftTab) => {
    if (tab === current) return;
    setSidebarActive(LEFT_TABS[tab].open(sidebarActive));
  };

  return (
    <TooltipProvider delayDuration={400} skipDelayDuration={150}>
      <nav aria-label="Navigation" className="w-full h-full flex flex-col">
        <div className="shrink-0 h-[44px] flex items-center justify-center border-b-[0.5px] border-[#c9c9c9]">
          <RoomMenu />
        </div>
        <div className="mt-[8px] flex flex-col items-center gap-[2px] overflow-y-auto">
          {LEFT_TAB_ORDER.filter(
            (tab) =>
              (tab !== "agent" || aiChatEnabled) &&
              (tab !== "comments" || threadsEnabled),
          ).map((tab, index) => {
            const { label, icon } = TABS[tab];
            const active = current === tab;
            return (
              <Tooltip key={tab}>
                <TooltipTrigger asChild>
                  <button
                    type="button"
                    aria-label={label}
                    aria-pressed={active}
                    onClick={() => choose(tab)}
                    className={cn(
                      "relative w-[52px] h-[48px] shrink-0 rounded-[6px] flex flex-col items-center justify-center gap-[3px] font-inter text-[11px] leading-none cursor-pointer outline-none",
                      "transition-[background-color,color,transform] duration-100 motion-reduce:transition-none active:scale-[0.97]",
                      "focus-visible:ring-2 focus-visible:ring-[#0d99ff] focus-visible:ring-offset-1 [&_svg]:size-[20px] [&_svg]:stroke-[1.25]",
                      {
                        ["bg-[#2d2d2d] text-white hover:bg-black"]: active,
                        ["text-[#595959] hover:bg-[#f2f2f2] hover:text-black"]:
                          !active,
                      },
                    )}
                  >
                    {active && (
                      <span
                        aria-hidden="true"
                        className="absolute -left-[2px] top-[12px] bottom-[12px] w-[2px] rounded-r bg-[#2d2d2d]"
                      />
                    )}
                    {icon}
                    {label}
                  </button>
                </TooltipTrigger>
                <TooltipContent side="right" sideOffset={8}>
                  {label}
                  <span className="ml-2 opacity-70">
                    {formatForDisplay(`Alt+${index + 1}`)}
                  </span>
                </TooltipContent>
              </Tooltip>
            );
          })}
        </div>
        <div className="flex-1" />
        <div className="shrink-0 flex justify-center">
          <RoomRailStatus />
        </div>
      </nav>
    </TooltipProvider>
  );
};
